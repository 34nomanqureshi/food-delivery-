from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.customers.services import create_customer_account
from apps.restaurants.services import register_restaurant_partner
from apps.orders.models import Order


class CustomerChatbotTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.c1 = create_customer_account({
            'full_name': 'Neha', 'email': 'neha@ex.com', 'phone': '9600000001', 'password': 'StrongPassword1!'
        })
        self.c2 = create_customer_account({
            'full_name': 'Other', 'email': 'otherc@ex.com', 'phone': '9600000002', 'password': 'StrongPassword1!'
        })
        _, rest = register_restaurant_partner({
            'owner_name': 'Chef', 'restaurant_name': 'Biryani House', 'email': 'bh@ex.com',
            'phone': '9600000003', 'city': 'Bengaluru', 'address': 'Indiranagar', 'fssai_license': 'F88',
            'password': 'StrongPassword1!',
        })
        Order.objects.create(
            order_number='CD-CHAT-1',
            customer=self.c1.customer_profile,
            restaurant=rest,
            subtotal=Decimal('300.00'),
            total_amount=Decimal('315.00'),
            status='PREPARING',
            delivery_otp='123456',
        )

    def test_chatbot_returns_company_address_and_helpline(self):
        res = self.client.post('/api/v1/public/chatbot/', {'message': 'Give me your company address and helpline number'}, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        reply = res.data['data']['reply']
        self.assertIn('+91 80 4567 8900', reply)
        self.assertIn('Indiranagar, Bengaluru', reply)
        self.assertIn('support@cravedash.in', reply)

    def test_chatbot_looks_up_authenticated_customer_order_only(self):
        # Unauthenticated cannot see any customer order
        anon = self.client.post('/api/v1/public/chatbot/', {'message': 'Where is my order?'}, format='json')
        self.assertEqual(anon.status_code, 200)
        self.assertNotIn('CD-CHAT-1', anon.data['data']['reply'])

        # Customer 2 cannot see Customer 1's order
        self.client.force_authenticate(user=self.c2)
        other = self.client.post('/api/v1/public/chatbot/', {'message': 'Where is my order?'}, format='json')
        self.assertNotIn('CD-CHAT-1', other.data['data']['reply'])

        # Customer 1 sees own live order status & OTP
        self.client.force_authenticate(user=self.c1)
        own = self.client.post('/api/v1/public/chatbot/', {'message': 'Where is my order?'}, format='json')
        self.assertIn('CD-CHAT-1', own.data['data']['reply'])
        self.assertIn('PREPARING', own.data['data']['reply'])
        self.assertIn('123456', own.data['data']['reply'])

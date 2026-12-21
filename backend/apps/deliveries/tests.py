from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.customers.services import create_customer_account
from apps.restaurants.services import register_restaurant_partner
from apps.restaurants.models import Restaurant
from apps.deliveries.services import register_delivery_partner, respond_to_assignment
from apps.deliveries.models import DeliveryPartnerProfile, DeliveryAssignment
from apps.orders.models import Order


class DeliveryAssignmentAndOTPTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.customer_user = create_customer_account({
            'full_name': 'Vikram',
            'email': 'vikram@example.com',
            'phone': '9999988888',
            'password': 'StrongPassword1!',
        })
        _, self.restaurant = register_restaurant_partner({
            'owner_name': 'Owner',
            'restaurant_name': 'Dosa Republic',
            'email': 'dosa@example.com',
            'phone': '9999977777',
            'city': 'Bengaluru',
            'address': 'Jayanagar',
            'fssai_license': 'FSSAI777',
            'password': 'StrongPassword1!',
        })
        self.restaurant.approval_status = Restaurant.ApprovalStatus.APPROVED
        self.restaurant.save()

        self.p1_user, self.p1 = register_delivery_partner({
            'full_name': 'Rider One',
            'email': 'rider1@example.com',
            'phone': '8888811111',
            'city': 'Bengaluru',
            'vehicle_type': 'bike',
            'vehicle_number': 'KA01A1111',
            'driving_license': 'DL111',
            'password': 'StrongPassword1!',
        })
        self.p1.verification_status = DeliveryPartnerProfile.VerificationStatus.APPROVED
        self.p1.is_online = True
        self.p1.save()

        self.p2_user, self.p2 = register_delivery_partner({
            'full_name': 'Rider Two',
            'email': 'rider2@example.com',
            'phone': '8888822222',
            'city': 'Bengaluru',
            'vehicle_type': 'bike',
            'vehicle_number': 'KA01B2222',
            'driving_license': 'DL222',
            'password': 'StrongPassword1!',
        })
        self.p2.verification_status = DeliveryPartnerProfile.VerificationStatus.APPROVED
        self.p2.is_online = True
        self.p2.save()

        self.order = Order.objects.create(
            order_number='CD-DEL-1',
            customer=self.customer_user.customer_profile,
            restaurant=self.restaurant,
            delivery_address_snapshot={'city': 'Bengaluru'},
            subtotal=Decimal('200.00'),
            tax=Decimal('10.00'),
            delivery_fee=Decimal('29.00'),
            discount=Decimal('0.00'),
            total_amount=Decimal('239.00'),
            status=Order.Status.READY_FOR_PICKUP,
            delivery_otp='482910',
        )

    def test_atomic_assignment_and_otp_completion(self):
        a1 = DeliveryAssignment.objects.create(order=self.order, delivery_partner=self.p1, status='OFFERED')
        a2 = DeliveryAssignment.objects.create(order=self.order, delivery_partner=self.p2, status='OFFERED')

        accepted, err = respond_to_assignment(self.p1, a1.id, 'accept')
        self.assertIsNone(err)
        self.assertEqual(accepted.status, 'ACCEPTED')

        # Second rider trying to accept cancelled/competing offer must fail
        _, err2 = respond_to_assignment(self.p2, a2.id, 'accept')
        self.assertIsNotNone(err2)

        # Rider 1 progresses through pickup -> out for delivery -> wrong OTP -> valid OTP
        self.client.force_authenticate(user=self.p1_user)
        self.assertEqual(self.client.post(f'/api/v1/delivery/assignments/{a1.id}/pickup/').status_code, 200)
        self.assertEqual(self.client.post(f'/api/v1/delivery/assignments/{a1.id}/out-for-delivery/').status_code, 200)

        bad_otp = self.client.post(f'/api/v1/delivery/assignments/{a1.id}/complete/', {'otp': '000000'}, format='json')
        self.assertEqual(bad_otp.status_code, status.HTTP_400_BAD_REQUEST)

        good_otp = self.client.post(f'/api/v1/delivery/assignments/{a1.id}/complete/', {'otp': '482910'}, format='json')
        self.assertEqual(good_otp.status_code, status.HTTP_200_OK)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, Order.Status.DELIVERED)

        # Customer can now submit a review, and duplicate review is blocked
        self.client.force_authenticate(user=self.customer_user)
        rev_ok = self.client.post('/api/v1/reviews/', {'order_id': self.order.id, 'rating': 5, 'comment': 'Hot and crisp!'}, format='json')
        self.assertEqual(rev_ok.status_code, status.HTTP_201_CREATED)
        rev_dup = self.client.post('/api/v1/reviews/', {'order_id': self.order.id, 'rating': 4, 'comment': 'Duplicate'}, format='json')
        self.assertEqual(rev_dup.status_code, status.HTTP_400_BAD_REQUEST)

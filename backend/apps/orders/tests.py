from datetime import date, timedelta
from decimal import Decimal
import hmac
import hashlib
from django.test import TestCase, override_settings
from rest_framework.test import APIClient
from rest_framework import status
from apps.accounts.services import register_admin_user
from apps.customers.services import create_customer_account
from apps.customers.models import CustomerAddress
from apps.restaurants.services import register_restaurant_partner
from apps.restaurants.models import Restaurant
from apps.foods.models import FoodCategory, FoodItem
from apps.coupons.models import Coupon
from apps.orders.models import Order
from apps.payments.models import Payment
from apps.payments.services import verify_razorpay_payment


class CartOrderPaymentFlowTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.customer_user = create_customer_account({
            'full_name': 'Riya Sen',
            'email': 'riya@example.com',
            'phone': '9876543211',
            'password': 'StrongPassword1!',
        })
        self.address = CustomerAddress.objects.create(
            customer=self.customer_user.customer_profile,
            label='home',
            address_line_1='42 Church Street',
            city='Bengaluru',
            state='Karnataka',
            pincode='560001',
            is_default=True,
        )
        _, self.restaurant = register_restaurant_partner({
            'owner_name': 'Owner',
            'restaurant_name': 'Crust & Ember',
            'email': 'owner@crust.in',
            'phone': '9876511111',
            'city': 'Bengaluru',
            'address': 'Church Street',
            'fssai_license': 'FSSAI999',
            'password': 'StrongPassword1!',
        })
        self.restaurant.approval_status = Restaurant.ApprovalStatus.APPROVED
        self.restaurant.save()

        cat = FoodCategory.objects.create(name='Pizza')
        self.food = FoodItem.objects.create(
            restaurant=self.restaurant,
            category=cat,
            name='Margherita',
            price=Decimal('300.00'),
            discounted_price=Decimal('250.00'),
            food_type='veg',
            is_available=True,
        )
        self.coupon = Coupon.objects.create(
            code='SAVE50',
            discount_type='flat',
            discount_value=Decimal('50.00'),
            min_order_amount=Decimal('200.00'),
            valid_until=date.today() + timedelta(days=30),
        )

    def test_cart_checkout_recalculates_backend_totals_and_transitions(self):
        self.client.force_authenticate(user=self.customer_user)

        add_res = self.client.post('/api/v1/cart/items/', {'food_id': self.food.id, 'quantity': 2}, format='json')
        self.assertEqual(add_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(add_res.data['data']['subtotal'], 500.0)

        coupon_res = self.client.post('/api/v1/cart/apply-coupon/', {'code': 'SAVE50'}, format='json')
        self.assertEqual(coupon_res.status_code, status.HTTP_200_OK)
        self.assertEqual(coupon_res.data['data']['discount'], 50.0)

        checkout_res = self.client.post(
            '/api/v1/orders/checkout/',
            {
                'restaurant_id': self.restaurant.id,
                'address_id': self.address.id,
                'payment_method': 'COD',
                'coupon_code': 'SAVE50',
                'items': [{'food_id': self.food.id, 'quantity': 2}],
            },
            format='json',
        )
        self.assertEqual(checkout_res.status_code, status.HTTP_201_CREATED)
        order_id = checkout_res.data['data']['id']
        order = Order.objects.get(id=order_id)
        # 2 * 250 = 500 subtotal, 5% tax = 25, >= 499 free delivery, -50 coupon = 475
        self.assertEqual(order.total_amount, Decimal('475.00'))

        # Restaurant owner accepts and prepares
        self.client.force_authenticate(user=self.restaurant.owner.user)
        # Invalid direct jump PENDING -> READY_FOR_PICKUP must be rejected
        bad_jump = self.client.post(f'/api/v1/restaurants/owner/orders/{order_id}/ready/')
        self.assertEqual(bad_jump.status_code, status.HTTP_400_BAD_REQUEST)

        acc = self.client.post(f'/api/v1/restaurants/owner/orders/{order_id}/accept/')
        self.assertEqual(acc.status_code, status.HTTP_200_OK)
        prep = self.client.post(f'/api/v1/restaurants/owner/orders/{order_id}/prepare/')
        self.assertEqual(prep.status_code, status.HTTP_200_OK)
        ready = self.client.post(f'/api/v1/restaurants/owner/orders/{order_id}/ready/')
        self.assertEqual(ready.status_code, status.HTTP_200_OK)

        # Customer cannot cancel once preparing/ready
        self.client.force_authenticate(user=self.customer_user)
        cancel_res = self.client.post(f'/api/v1/orders/{order_id}/cancel/')
        self.assertEqual(cancel_res.status_code, status.HTTP_400_BAD_REQUEST)

    @override_settings(RAZORPAY_KEY_ID='rzp_test_key', RAZORPAY_KEY_SECRET='rzp_test_secret')
    def test_razorpay_signature_verification(self):
        order = Order.objects.create(
            order_number='CD-RZP-1',
            customer=self.customer_user.customer_profile,
            restaurant=self.restaurant,
            delivery_address_snapshot={'city': 'Bengaluru'},
            subtotal=Decimal('250.00'),
            tax=Decimal('12.50'),
            delivery_fee=Decimal('29.00'),
            discount=Decimal('0.00'),
            total_amount=Decimal('291.50'),
            payment_method='RAZORPAY',
        )
        Payment.objects.create(
            order=order,
            payment_method='RAZORPAY',
            amount=order.total_amount,
            razorpay_order_id='order_test_123',
            status='PROCESSING',
        )

        # Tampered signature must fail
        bad_payment, err = verify_razorpay_payment(order, 'order_test_123', 'pay_test_456', 'forged_sig')
        self.assertIsNone(bad_payment)
        self.assertIsNotNone(err)

        # Valid HMAC SHA256 signature must succeed
        valid_sig = hmac.new(
            b'rzp_test_secret',
            b'order_test_123|pay_test_456',
            hashlib.sha256,
        ).hexdigest()
        good_payment, err2 = verify_razorpay_payment(order, 'order_test_123', 'pay_test_456', valid_sig)
        self.assertIsNone(err2)
        self.assertEqual(good_payment.status, 'SUCCESS')

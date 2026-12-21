from datetime import date, timedelta
from decimal import Decimal
import hmac
import hashlib
import json
import pytest
from django.test import override_settings
from rest_framework.test import APIClient
from apps.accounts.services import register_admin_user
from apps.customers.services import create_customer_account
from apps.customers.models import CustomerAddress
from apps.restaurants.services import register_restaurant_partner
from apps.restaurants.models import Restaurant
from apps.foods.models import FoodCategory, FoodItem
from apps.coupons.models import Coupon
from apps.deliveries.services import register_delivery_partner
from apps.deliveries.models import DeliveryPartnerProfile, DeliveryAssignment
from apps.orders.models import Order
from apps.payments.models import Payment, PaymentTransaction, Refund
from apps.payments.services import process_razorpay_webhook
from apps.settlements.models import CommissionRecord, RestaurantSettlement


@pytest.mark.django_db
class TestEndToEndScenarios:
    def _setup_entities(self):
        admin = register_admin_user('qa_admin@cravedash.in', 'StrongPass123!', 'QA Admin')
        customer_user = create_customer_account({
            'full_name': 'QA Customer', 'email': 'qa_cust@ex.com', 'phone': '9800000001', 'password': 'StrongPassword1!'
        })
        address = CustomerAddress.objects.create(
            customer=customer_user.customer_profile, label='home', address_line_1='10 MG Road',
            city='Bengaluru', state='Karnataka', pincode='560001', is_default=True
        )
        rest_user, restaurant = register_restaurant_partner({
            'owner_name': 'QA Chef', 'restaurant_name': 'QA Bistro', 'email': 'qa_rest@ex.com',
            'phone': '9800000002', 'city': 'Bengaluru', 'address': 'MG Road', 'fssai_license': 'FSSAI01',
            'password': 'StrongPassword1!'
        })
        restaurant.approval_status = Restaurant.ApprovalStatus.APPROVED
        restaurant.save()

        cat = FoodCategory.objects.create(name='Combos')
        food = FoodItem.objects.create(
            restaurant=restaurant, category=cat, name='Power Bowl', price=Decimal('300.00'),
            discounted_price=Decimal('250.00'), food_type='veg', is_available=True
        )
        coupon = Coupon.objects.create(
            code='QA50', discount_type='flat', discount_value=Decimal('50.00'),
            min_order_amount=Decimal('200.00'), valid_until=date.today() + timedelta(days=10)
        )
        d1_user, d1 = register_delivery_partner({
            'full_name': 'Rider A', 'email': 'qa_d1@ex.com', 'phone': '9800000003', 'city': 'Bengaluru',
            'vehicle_type': 'bike', 'vehicle_number': 'KA01AA1111', 'driving_license': 'DL-A', 'password': 'StrongPassword1!'
        })
        d1.verification_status = DeliveryPartnerProfile.VerificationStatus.APPROVED
        d1.is_online = True
        d1.save()

        d2_user, d2 = register_delivery_partner({
            'full_name': 'Rider B', 'email': 'qa_d2@ex.com', 'phone': '9800000004', 'city': 'Bengaluru',
            'vehicle_type': 'ev', 'vehicle_number': 'KA01BB2222', 'driving_license': 'DL-B', 'password': 'StrongPassword1!'
        })
        d2.verification_status = DeliveryPartnerProfile.VerificationStatus.APPROVED
        d2.is_online = True
        d2.save()
        return admin, customer_user, address, rest_user, restaurant, food, coupon, d1_user, d1, d2_user, d2

    def test_scenario_1_and_4_delivery_rejection_reassignment_and_full_completion(self):
        admin, cust_u, addr, rest_u, rest, food, _, d1_u, d1, d2_u, d2 = self._setup_entities()
        client = APIClient()

        # Customer checkout with idempotency_key (Scenario 6: retry must NOT create duplicate order)
        client.force_authenticate(user=cust_u)
        checkout_payload = {
            'restaurant_id': rest.id,
            'address_id': addr.id,
            'payment_method': 'COD',
            'coupon_code': 'QA50',
            'idempotency_key': 'idem-key-001',
            'items': [{'food_id': food.id, 'quantity': 2}],
        }
        r1 = client.post('/api/v1/orders/checkout/', checkout_payload, format='json')
        r2 = client.post('/api/v1/orders/checkout/', checkout_payload, format='json')
        assert r1.status_code == 201
        assert r2.status_code == 201
        assert r1.data['data']['id'] == r2.data['data']['id']
        order_id = r1.data['data']['id']

        # Restaurant accepts -> prepares -> marks ready (triggers auto-dispatch)
        client.force_authenticate(user=rest_u)
        assert client.post(f'/api/v1/restaurants/owner/orders/{order_id}/accept/').status_code == 200
        assert client.post(f'/api/v1/restaurants/owner/orders/{order_id}/prepare/').status_code == 200
        assert client.post(f'/api/v1/restaurants/owner/orders/{order_id}/ready/').status_code == 200

        first_offer = DeliveryAssignment.objects.get(order_id=order_id, status='OFFERED')
        first_rider_user = first_offer.delivery_partner.user
        other_rider_user = d2_u if first_rider_user == d1_u else d1_u

        # Scenario 4: First partner rejects -> backend automatically offers to second partner
        client.force_authenticate(user=first_rider_user)
        rej = client.post(f'/api/v1/delivery/assignments/{first_offer.id}/reject/', {'reason': 'Too far'}, format='json')
        assert rej.status_code == 200

        second_offer = DeliveryAssignment.objects.get(order_id=order_id, status='OFFERED')
        assert second_offer.delivery_partner.user == other_rider_user

        # Second partner accepts, picks up, delivers, verifies OTP
        client.force_authenticate(user=other_rider_user)
        assert client.post(f'/api/v1/delivery/assignments/{second_offer.id}/accept/').status_code == 200
        assert client.post(f'/api/v1/delivery/assignments/{second_offer.id}/pickup/').status_code == 200
        assert client.post(f'/api/v1/delivery/assignments/{second_offer.id}/out-for-delivery/').status_code == 200

        otp = Order.objects.get(id=order_id).delivery_otp
        comp = client.post(f'/api/v1/delivery/assignments/{second_offer.id}/complete/', {'otp': otp}, format='json')
        assert comp.status_code == 200
        assert Order.objects.get(id=order_id).status == 'DELIVERED'

        # Verify financial settlement & commission records created
        assert CommissionRecord.objects.filter(order_id=order_id).exists()
        assert RestaurantSettlement.objects.filter(restaurant=rest).exists()

        # Customer submits review
        client.force_authenticate(user=cust_u)
        rev = client.post('/api/v1/reviews/', {'order_id': order_id, 'rating': 5, 'comment': 'Awesome!'}, format='json')
        assert rev.status_code == 201

        # Admin dashboard reflects order & revenue
        client.force_authenticate(user=admin)
        dash = client.get('/api/v1/admin/dashboard/')
        assert dash.status_code == 200
        assert dash.data['data']['total_orders'] >= 1
        assert dash.data['data']['total_revenue'] >= 475.0

    def test_scenario_2_and_5_restaurant_rejection_and_customer_cancellation(self):
        _, cust_u, addr, rest_u, rest, food, _, _, _, _, _ = self._setup_entities()
        client = APIClient()
        client.force_authenticate(user=cust_u)
        res = client.post('/api/v1/orders/checkout/', {
            'restaurant_id': rest.id, 'address_id': addr.id, 'payment_method': 'COD',
            'items': [{'food_id': food.id, 'quantity': 1}],
        }, format='json')
        oid = res.data['data']['id']

        # Restaurant rejects
        client.force_authenticate(user=rest_u)
        rej = client.post(f'/api/v1/restaurants/owner/orders/{oid}/reject/', {'reason': 'Kitchen closed'}, format='json')
        assert rej.status_code == 200
        assert Order.objects.get(id=oid).status == 'REJECTED'
        # Restaurant cannot prepare a rejected order
        assert client.post(f'/api/v1/restaurants/owner/orders/{oid}/prepare/').status_code == 400

        # New order cancelled by customer while PENDING
        client.force_authenticate(user=cust_u)
        res2 = client.post('/api/v1/orders/checkout/', {
            'restaurant_id': rest.id, 'address_id': addr.id, 'payment_method': 'COD',
            'items': [{'food_id': food.id, 'quantity': 1}],
        }, format='json')
        oid2 = res2.data['data']['id']
        assert client.post(f'/api/v1/orders/{oid2}/cancel/', {'reason': 'Changed mind'}, format='json').status_code == 200
        assert Order.objects.get(id=oid2).status == 'CANCELLED'

    @override_settings(RAZORPAY_WEBHOOK_SECRET='whsec_test_secret')
    def test_scenario_3_payment_webhook_security_and_idempotency(self):
        _, cust_u, _, _, rest, _, _, _, _, _, _ = self._setup_entities()
        order = Order.objects.create(
            order_number='CD-WH-1', customer=cust_u.customer_profile, restaurant=rest,
            subtotal=Decimal('250.00'), total_amount=Decimal('291.50'), payment_method='RAZORPAY'
        )
        Payment.objects.create(
            order=order, payment_method='RAZORPAY', amount=order.total_amount,
            razorpay_order_id='order_wh_1', status='PROCESSING'
        )

        body = json.dumps({
            'event': 'payment.captured',
            'payload': {'payment': {'entity': {'id': 'pay_wh_1', 'order_id': 'order_wh_1'}}},
        }).encode('utf-8')

        # Invalid signature rejected
        ok_bad, _ = process_razorpay_webhook(body, 'invalid_hmac')
        assert not ok_bad

        # Valid signature succeeds and duplicate callback is idempotent
        sig = hmac.new(b'whsec_test_secret', body, hashlib.sha256).hexdigest()
        ok1, _ = process_razorpay_webhook(body, sig)
        ok2, _ = process_razorpay_webhook(body, sig)
        assert ok1 and ok2
        assert PaymentTransaction.objects.filter(gateway_reference='webhook:payment.captured:pay_wh_1').count() == 1
        order.refresh_from_db()
        assert order.payment_status == 'SUCCESS'

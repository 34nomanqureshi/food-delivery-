from decimal import Decimal
import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.exceptions import ValidationError
from rest_framework.test import APIClient
from rest_framework import status
from common.validators import validate_image_file
from apps.customers.services import create_customer_account
from apps.customers.models import CustomerAddress
from apps.restaurants.services import register_restaurant_partner
from apps.restaurants.models import Restaurant
from apps.foods.models import FoodCategory, FoodItem
from apps.deliveries.services import register_delivery_partner
from apps.deliveries.models import DeliveryPartnerProfile, DeliveryAssignment
from apps.orders.models import Order


@pytest.mark.django_db
class TestSecurityAndIDOR:
    def test_duplicate_email_and_phone_registration_rejected(self):
        client = APIClient()
        payload = {
            'full_name': 'User One',
            'email': 'dup@example.com',
            'phone': '9123456789',
            'password': 'StrongPassword1!',
            'confirm_password': 'StrongPassword1!',
        }
        assert client.post('/api/v1/auth/register/customer/', payload, format='json').status_code == 201

        # Duplicate email
        res_dup_email = client.post(
            '/api/v1/auth/register/customer/',
            {**payload, 'phone': '9123456780'},
            format='json',
        )
        assert res_dup_email.status_code == 400

        # Duplicate phone
        res_dup_phone = client.post(
            '/api/v1/auth/register/customer/',
            {**payload, 'email': 'other@example.com'},
            format='json',
        )
        assert res_dup_phone.status_code == 400

    def test_login_never_exposes_password_and_invalid_login_fails(self):
        create_customer_account({
            'full_name': 'Safe User',
            'email': 'safe@example.com',
            'phone': '9111122222',
            'password': 'StrongPassword1!',
        })
        client = APIClient()
        bad = client.post('/api/v1/auth/login/', {'email': 'safe@example.com', 'password': 'WrongPassword'}, format='json')
        assert bad.status_code == 401

        ok = client.post('/api/v1/auth/login/', {'email': 'safe@example.com', 'password': 'StrongPassword1!'}, format='json')
        assert ok.status_code == 200
        assert 'password' not in ok.data['data']['user']

    def test_idor_cross_customer_and_cross_restaurant_isolation(self):
        c1 = create_customer_account({'full_name': 'C1', 'email': 'c1@ex.com', 'phone': '9000000001', 'password': 'StrongPassword1!'})
        c2 = create_customer_account({'full_name': 'C2', 'email': 'c2@ex.com', 'phone': '9000000002', 'password': 'StrongPassword1!'})

        addr_c1 = CustomerAddress.objects.create(
            customer=c1.customer_profile, label='home', address_line_1='Addr 1', city='Bengaluru', state='KA', pincode='560001'
        )

        _, r1 = register_restaurant_partner({
            'owner_name': 'R1', 'restaurant_name': 'Rest 1', 'email': 'r1@ex.com', 'phone': '9000000003',
            'city': 'Bengaluru', 'address': 'A1', 'fssai_license': 'F1', 'password': 'StrongPassword1!',
        })
        _, r2 = register_restaurant_partner({
            'owner_name': 'R2', 'restaurant_name': 'Rest 2', 'email': 'r2@ex.com', 'phone': '9000000004',
            'city': 'Bengaluru', 'address': 'A2', 'fssai_license': 'F2', 'password': 'StrongPassword1!',
        })
        r1.approval_status = Restaurant.ApprovalStatus.APPROVED
        r1.save()

        cat = FoodCategory.objects.create(name='Meals')
        food_r1 = FoodItem.objects.create(restaurant=r1, category=cat, name='Thali', price=Decimal('200.00'))

        order_c1 = Order.objects.create(
            order_number='CD-IDOR-1',
            customer=c1.customer_profile,
            restaurant=r1,
            delivery_address_snapshot={'city': 'Bengaluru'},
            subtotal=Decimal('200.00'),
            total_amount=Decimal('210.00'),
        )

        client = APIClient()
        # Customer 2 cannot read Customer 1's order or delete Customer 1's address
        client.force_authenticate(user=c2)
        assert client.get(f'/api/v1/orders/{order_c1.id}/').status_code == 404
        assert client.delete(f'/api/v1/customers/addresses/{addr_c1.id}/').status_code == 404

        # Restaurant 2 cannot modify Restaurant 1's food or accept Restaurant 1's order
        client.force_authenticate(user=r2.owner.user)
        assert client.patch(f'/api/v1/restaurants/owner/foods/{food_r1.id}/', {'price': 10}, format='json').status_code in (403, 404)
        assert client.post(f'/api/v1/restaurants/owner/orders/{order_c1.id}/accept/').status_code in (403, 404)

    def test_idor_delivery_partner_isolation_and_unapproved_food_hidden(self):
        c1 = create_customer_account({'full_name': 'C3', 'email': 'c3@ex.com', 'phone': '9000000005', 'password': 'StrongPassword1!'})
        _, r_unapproved = register_restaurant_partner({
            'owner_name': 'R3', 'restaurant_name': 'Unapproved Kitchen', 'email': 'r3@ex.com', 'phone': '9000000006',
            'city': 'Bengaluru', 'address': 'A3', 'fssai_license': 'F3', 'password': 'StrongPassword1!',
        })
        hidden_food = FoodItem.objects.create(restaurant=r_unapproved, name='Secret Dish', price=Decimal('150.00'))

        client = APIClient()
        assert client.get(f'/api/v1/foods/{hidden_food.id}/').status_code == 404

        # SQL injection string in search must safely return 200 empty list without error
        sqli = client.get("/api/v1/restaurants/?search=' OR 1=1 --")
        assert sqli.status_code == 200

        # Delivery partner B cannot access partner A's assignment
        _, p1 = register_delivery_partner({
            'full_name': 'P1', 'email': 'p1@ex.com', 'phone': '9000000007', 'city': 'Bengaluru',
            'vehicle_type': 'bike', 'vehicle_number': 'KA01', 'driving_license': 'DL1', 'password': 'StrongPassword1!',
        })
        u2, p2 = register_delivery_partner({
            'full_name': 'P2', 'email': 'p2@ex.com', 'phone': '9000000008', 'city': 'Bengaluru',
            'vehicle_type': 'bike', 'vehicle_number': 'KA02', 'driving_license': 'DL2', 'password': 'StrongPassword1!',
        })
        p2.verification_status = DeliveryPartnerProfile.VerificationStatus.APPROVED
        p2.save()

        order = Order.objects.create(
            order_number='CD-IDOR-2', customer=c1.customer_profile, restaurant=r_unapproved,
            subtotal=Decimal('100.00'), total_amount=Decimal('105.00'),
        )
        assign_p1 = DeliveryAssignment.objects.create(order=order, delivery_partner=p1, status='ACCEPTED')

        client.force_authenticate(user=u2)
        assert client.get(f'/api/v1/delivery/assignments/{assign_p1.id}/').status_code == 404
        assert client.post(f'/api/v1/delivery/assignments/{assign_p1.id}/pickup/').status_code == 404

    def test_file_upload_validator_blocks_unsafe_extensions(self):
        bad_file = SimpleUploadedFile('malware.exe', b'MZ...', content_type='application/octet-stream')
        with pytest.raises(ValidationError):
            validate_image_file(bad_file)

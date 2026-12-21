from datetime import date, timedelta
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.accounts.models import User
from apps.accounts.services import register_admin_user
from apps.restaurants.models import Restaurant


class AuthAndPermissionsTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = register_admin_user('admin@cravedash.in', 'StrongPass123!', 'Super Admin')

    def test_customer_register_login_and_rbac(self):
        res = self.client.post(
            '/api/v1/auth/register/customer/',
            {
                'full_name': 'Aarav Sharma',
                'email': 'aarav@example.com',
                'phone': '9876543210',
                'password': 'StrongPassword1!',
                'confirm_password': 'StrongPassword1!',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res.data['success'])

        login_res = self.client.post(
            '/api/v1/auth/login/',
            {'email': 'aarav@example.com', 'password': 'StrongPassword1!', 'role': 'customer'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        access = login_res.data['data']['access']
        self.assertEqual(login_res.data['data']['user']['role'], User.Role.CUSTOMER)

        # Customer must NOT access admin endpoints
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        admin_res = self.client.get('/api/v1/admin/dashboard/')
        self.assertEqual(admin_res.status_code, status.HTTP_403_FORBIDDEN)

        # Customer CAN manage own addresses
        addr_res = self.client.post(
            '/api/v1/customers/addresses/',
            {
                'label': 'home',
                'address_line_1': '12th Main, Indiranagar',
                'city': 'Bengaluru',
                'state': 'Karnataka',
                'pincode': '560038',
            },
            format='json',
        )
        self.assertEqual(addr_res.status_code, status.HTTP_201_CREATED)

    def test_restaurant_registration_and_admin_approval(self):
        reg = self.client.post(
            '/api/v1/auth/register/restaurant/',
            {
                'owner_name': 'Chef Kabir',
                'restaurant_name': 'Spice Route',
                'email': 'kabir@spiceroute.in',
                'phone': '9876500001',
                'city': 'Bengaluru',
                'address': '100 Feet Road, Indiranagar',
                'fssai_license': 'FSSAI123456',
                'password': 'StrongPassword1!',
                'confirm_password': 'StrongPassword1!',
            },
            format='json',
        )
        self.assertEqual(reg.status_code, status.HTTP_201_CREATED)
        rest_id = reg.data['data']['restaurant_id']
        self.assertEqual(Restaurant.objects.get(id=rest_id).approval_status, 'PENDING')

        self.client.force_authenticate(user=self.admin)
        approve = self.client.post(f'/api/v1/admin/restaurants/{rest_id}/approve/')
        self.assertEqual(approve.status_code, status.HTTP_200_OK)
        self.assertEqual(Restaurant.objects.get(id=rest_id).approval_status, 'APPROVED')

from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.accounts.services import register_admin_user
from apps.customers.services import create_customer_account


class AdminAnalyticsAndDocsTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = register_admin_user('super@cravedash.in', 'AdminPass123!', 'Admin')
        self.customer = create_customer_account({
            'full_name': 'Normal User',
            'email': 'normal@example.com',
            'phone': '9000011111',
            'password': 'StrongPassword1!',
        })

    def test_admin_analytics_and_coupon_creation(self):
        self.client.force_authenticate(user=self.customer)
        self.assertEqual(self.client.get('/api/v1/admin/dashboard/').status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.admin)
        dash = self.client.get('/api/v1/admin/dashboard/')
        self.assertEqual(dash.status_code, status.HTTP_200_OK)
        self.assertIn('total_customers', dash.data['data'])

        coupon_res = self.client.post(
            '/api/v1/admin/coupons/',
            {
                'code': 'WELCOME20',
                'discount_type': 'percentage',
                'discount_value': 20,
                'min_order_amount': 199,
                'max_discount': 100,
                'valid_until': '2027-12-31',
            },
            format='json',
        )
        self.assertEqual(coupon_res.status_code, status.HTTP_201_CREATED)

    def test_openapi_schema_and_swagger_ui(self):
        schema_res = self.client.get('/api/schema/')
        self.assertEqual(schema_res.status_code, status.HTTP_200_OK)
        docs_res = self.client.get('/api/docs/')
        self.assertEqual(docs_res.status_code, status.HTTP_200_OK)

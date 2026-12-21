from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status
from common.responses import success_response, error_response
from .models import Coupon
from .serializers import CouponSerializer
from .services import validate_coupon_for_customer


class ActiveCouponListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        today = timezone.localdate()
        coupons = Coupon.objects.filter(is_active=True, valid_until__gte=today)
        return success_response(data=CouponSerializer(coupons, many=True).data)


class ValidateCouponView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        code = request.data.get('code', '')
        subtotal = request.data.get('subtotal', 0)
        customer_profile = getattr(request.user, 'customer_profile', None)
        coupon, discount, err = validate_coupon_for_customer(code, customer_profile, subtotal)
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        data = CouponSerializer(coupon).data
        data['calculated_discount'] = float(discount)
        return success_response(data=data, message='Coupon is valid.')

from rest_framework import serializers
from .models import Coupon


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = [
            'id',
            'code',
            'discount_type',
            'discount_value',
            'min_order_amount',
            'max_discount',
            'start_date',
            'valid_until',
            'usage_limit',
            'per_customer_limit',
            'times_used',
            'is_active',
        ]
        read_only_fields = ['id', 'times_used']

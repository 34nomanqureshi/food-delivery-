from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.user.full_name', read_only=True)
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True, default='')
    order_id = serializers.IntegerField(required=False, allow_null=True)

    class Meta:
        model = Review
        fields = [
            'id',
            'order_id',
            'customer_name',
            'restaurant_name',
            'target_type',
            'rating',
            'comment',
            'is_visible',
            'created_at',
        ]
        read_only_fields = ['id', 'customer_name', 'restaurant_name', 'is_visible', 'created_at']

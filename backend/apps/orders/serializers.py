from rest_framework import serializers
from .models import Order, OrderItem, OrderStatusHistory


class OrderItemSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='food_name', read_only=True)
    price = serializers.DecimalField(source='unit_price', max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'food_item_id', 'name', 'food_name', 'price', 'unit_price', 'quantity', 'line_total']


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusHistory
        fields = ['id', 'from_status', 'to_status', 'notes', 'created_at']


class CheckoutSerializer(serializers.Serializer):
    restaurant_id = serializers.IntegerField()
    address_id = serializers.IntegerField()
    payment_method = serializers.ChoiceField(choices=Order.PaymentMethod.choices, default=Order.PaymentMethod.RAZORPAY)
    coupon_code = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    idempotency_key = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    items = serializers.ListField(child=serializers.DictField(), required=False)


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)
    customer_name = serializers.CharField(source='customer.user.full_name', read_only=True)
    delivery_address = serializers.JSONField(source='delivery_address_snapshot', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'restaurant_id',
            'restaurant_name',
            'customer_id',
            'customer_name',
            'delivery_address',
            'subtotal',
            'tax',
            'delivery_fee',
            'discount',
            'total_amount',
            'payment_method',
            'payment_status',
            'status',
            'delivery_otp',
            'items',
            'created_at',
        ]

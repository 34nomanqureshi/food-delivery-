from rest_framework import serializers
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    food_id = serializers.IntegerField(source='food_item.id', read_only=True)
    name = serializers.CharField(source='food_item.name', read_only=True)
    unit_price = serializers.DecimalField(source='food_item.effective_price', max_digits=10, decimal_places=2, read_only=True)
    food_type = serializers.CharField(source='food_item.food_type', read_only=True)
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'food_id', 'name', 'unit_price', 'food_type', 'quantity', 'line_total']

    def get_line_total(self, obj):
        return float(obj.food_item.effective_price * obj.quantity)


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True, default='')
    coupon_code = serializers.CharField(source='coupon.code', read_only=True, default='')

    class Meta:
        model = Cart
        fields = ['id', 'restaurant_id', 'restaurant_name', 'coupon_code', 'items']

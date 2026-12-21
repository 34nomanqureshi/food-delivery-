from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework import status
from common.permissions import IsCustomer
from common.responses import success_response, error_response
from apps.foods.models import FoodItem
from apps.coupons.services import validate_coupon_for_customer
from .models import CartItem
from .serializers import CartSerializer
from .services import get_or_create_cart, add_item_to_cart, calculate_cart_totals


def _cart_payload(cart):
    data = CartSerializer(cart).data
    data.update(calculate_cart_totals(cart))
    return data


class CartDetailView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request):
        cart = get_or_create_cart(request.user.customer_profile)
        return success_response(data=_cart_payload(cart))


class CartAddItemView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request):
        food_id = request.data.get('food_id')
        quantity = int(request.data.get('quantity', 1))
        clear_existing = bool(request.data.get('clear_existing', False))
        food = get_object_or_404(FoodItem, id=food_id)
        cart, err = add_item_to_cart(request.user.customer_profile, food, quantity, clear_existing=clear_existing)
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        return success_response(data=_cart_payload(cart), message='Item added to cart.', status_code=status.HTTP_201_CREATED)


class CartItemUpdateView(APIView):
    permission_classes = [IsCustomer]

    def patch(self, request, pk):
        cart = get_or_create_cart(request.user.customer_profile)
        item = get_object_or_404(CartItem, id=pk, cart=cart)
        quantity = int(request.data.get('quantity', 1))
        if quantity <= 0:
            item.delete()
        else:
            item.quantity = quantity
            item.save(update_fields=['quantity', 'updated_at'])
        if not cart.items.exists():
            cart.restaurant = None
            cart.coupon = None
            cart.save(update_fields=['restaurant', 'coupon', 'updated_at'])
        return success_response(data=_cart_payload(cart), message='Cart updated.')

    def delete(self, request, pk):
        cart = get_or_create_cart(request.user.customer_profile)
        item = get_object_or_404(CartItem, id=pk, cart=cart)
        item.delete()
        if not cart.items.exists():
            cart.restaurant = None
            cart.coupon = None
            cart.save(update_fields=['restaurant', 'coupon', 'updated_at'])
        return success_response(data=_cart_payload(cart), message='Item removed from cart.')


class CartClearView(APIView):
    permission_classes = [IsCustomer]

    def delete(self, request):
        cart = get_or_create_cart(request.user.customer_profile)
        cart.items.all().delete()
        cart.restaurant = None
        cart.coupon = None
        cart.save(update_fields=['restaurant', 'coupon', 'updated_at'])
        return success_response(data=_cart_payload(cart), message='Cart cleared.')


class CartApplyCouponView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request):
        cart = get_or_create_cart(request.user.customer_profile)
        code = request.data.get('code', '')
        totals = calculate_cart_totals(cart)
        coupon, _, err = validate_coupon_for_customer(code, request.user.customer_profile, totals['subtotal'])
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        cart.coupon = coupon
        cart.save(update_fields=['coupon', 'updated_at'])
        return success_response(data=_cart_payload(cart), message='Coupon applied.')

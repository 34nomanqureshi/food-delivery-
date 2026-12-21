from decimal import Decimal
from django.db import transaction
from apps.coupons.services import validate_coupon_for_customer
from .models import Cart, CartItem


def get_or_create_cart(customer_profile):
    cart, _ = Cart.objects.get_or_create(customer=customer_profile)
    return cart


@transaction.atomic
def add_item_to_cart(customer_profile, food_item, quantity=1, clear_existing=False):
    if quantity <= 0:
        return None, 'Quantity must be at least 1.'
    if not food_item.is_available:
        return None, 'This food item is currently unavailable.'
    restaurant = food_item.restaurant
    if restaurant.approval_status != 'APPROVED' or not restaurant.is_active or not restaurant.is_open:
        return None, 'This restaurant is currently not accepting orders.'

    cart = get_or_create_cart(customer_profile)
    if cart.restaurant_id and cart.restaurant_id != restaurant.id:
        if not clear_existing:
            return None, 'Your cart contains items from another restaurant. Clear cart or confirm replacement.'
        cart.items.all().delete()
        cart.coupon = None

    cart.restaurant = restaurant
    cart.save(update_fields=['restaurant', 'coupon', 'updated_at'])

    item, created = CartItem.objects.get_or_create(cart=cart, food_item=food_item, defaults={'quantity': quantity})
    if not created:
        item.quantity += quantity
        item.save(update_fields=['quantity', 'updated_at'])
    return cart, None


def calculate_cart_totals(cart):
    items = cart.items.select_related('food_item').all()
    subtotal = Decimal('0.00')
    for ci in items:
        subtotal += ci.food_item.effective_price * ci.quantity

    discount = Decimal('0.00')
    if cart.coupon and subtotal > 0:
        coupon, disc, err = validate_coupon_for_customer(cart.coupon.code, cart.customer, subtotal)
        if coupon and not err:
            discount = disc
        else:
            cart.coupon = None
            cart.save(update_fields=['coupon', 'updated_at'])

    tax = (subtotal * Decimal('0.05')).quantize(Decimal('0.01'))
    delivery_fee = Decimal('0.00')
    if cart.restaurant and subtotal > 0:
        delivery_fee = Decimal('0.00') if subtotal >= Decimal('499.00') else cart.restaurant.delivery_fee

    total = max(Decimal('0.00'), subtotal + tax + delivery_fee - discount)
    return {
        'subtotal': float(subtotal),
        'tax': float(tax),
        'delivery_fee': float(delivery_fee),
        'discount': float(discount),
        'total': float(total),
    }

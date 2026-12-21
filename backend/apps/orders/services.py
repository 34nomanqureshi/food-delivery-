from decimal import Decimal
from django.db import transaction
from django.db.models import F
from common.utilities import generate_order_number, generate_otp
from apps.customers.models import CustomerAddress
from apps.restaurants.models import Restaurant
from apps.foods.models import FoodItem
from apps.coupons.models import Coupon, CouponRedemption
from apps.coupons.services import validate_coupon_for_customer
from apps.carts.models import Cart
from apps.notifications.services import notify_user, broadcast_order_event
from .models import Order, OrderItem, OrderStatusHistory, OrderCancellation


ALLOWED_TRANSITIONS = {
    Order.Status.PENDING: {Order.Status.CONFIRMED, Order.Status.REJECTED, Order.Status.CANCELLED},
    Order.Status.CONFIRMED: {Order.Status.PREPARING, Order.Status.CANCELLED},
    Order.Status.PREPARING: {Order.Status.READY_FOR_PICKUP},
    Order.Status.READY_FOR_PICKUP: {Order.Status.DELIVERY_ASSIGNED, Order.Status.CANCELLED},
    Order.Status.DELIVERY_ASSIGNED: {Order.Status.PICKED_UP, Order.Status.READY_FOR_PICKUP},
    Order.Status.PICKED_UP: {Order.Status.OUT_FOR_DELIVERY},
    Order.Status.OUT_FOR_DELIVERY: {Order.Status.DELIVERED},
    Order.Status.DELIVERED: set(),
    Order.Status.CANCELLED: set(),
    Order.Status.REJECTED: set(),
}


@transaction.atomic
def create_order_from_checkout(customer_profile, validated_data):
    idempotency_key = validated_data.get('idempotency_key')
    if idempotency_key:
        existing = Order.objects.filter(idempotency_key=idempotency_key, customer=customer_profile).first()
        if existing:
            return existing, None

    address = CustomerAddress.objects.filter(
        id=validated_data['address_id'], customer=customer_profile
    ).first()
    if not address:
        return None, 'Selected delivery address was not found.'

    restaurant = Restaurant.objects.filter(
        id=validated_data['restaurant_id'], approval_status='APPROVED', is_active=True, is_open=True
    ).first()
    if not restaurant:
        return None, 'Restaurant is unavailable or not accepting orders.'

    raw_items = validated_data.get('items') or []
    if not raw_items:
        cart = Cart.objects.filter(customer=customer_profile).first()
        if cart and cart.items.exists():
            raw_items = [{'food_id': ci.food_item_id, 'quantity': ci.quantity} for ci in cart.items.all()]
    if not raw_items:
        return None, 'No food items provided for checkout.'

    order_items_payload = []
    subtotal = Decimal('0.00')
    for entry in raw_items:
        qty = int(entry.get('quantity', 0))
        if qty <= 0:
            return None, 'Item quantity must be at least 1.'
        food = FoodItem.objects.filter(id=entry['food_id'], restaurant=restaurant, is_available=True).first()
        if not food:
            return None, f'Food item #{entry.get("food_id")} is unavailable from this restaurant.'
        unit_price = food.effective_price
        line_total = unit_price * qty
        subtotal += line_total
        order_items_payload.append((food, unit_price, qty, line_total))

    if subtotal < restaurant.minimum_order_amount:
        return None, f'Minimum order amount for {restaurant.name} is ₹{restaurant.minimum_order_amount}.'

    coupon = None
    discount = Decimal('0.00')
    coupon_code = validated_data.get('coupon_code')
    if coupon_code:
        coupon, discount, err = validate_coupon_for_customer(coupon_code, customer_profile, subtotal)
        if err:
            return None, err

    tax = (subtotal * Decimal('0.05')).quantize(Decimal('0.01'))
    delivery_fee = Decimal('0.00') if subtotal >= Decimal('499.00') else restaurant.delivery_fee
    total_amount = max(Decimal('0.00'), subtotal + tax + delivery_fee - discount)

    order = Order.objects.create(
        order_number=generate_order_number(),
        customer=customer_profile,
        restaurant=restaurant,
        delivery_address_snapshot={
            'label': address.label,
            'address_line_1': address.address_line_1,
            'landmark': address.landmark,
            'city': address.city,
            'state': address.state,
            'pincode': address.pincode,
            'latitude': str(address.latitude) if address.latitude else None,
            'longitude': str(address.longitude) if address.longitude else None,
        },
        subtotal=subtotal,
        tax=tax,
        delivery_fee=delivery_fee,
        discount=discount,
        total_amount=total_amount,
        coupon=coupon,
        payment_method=validated_data.get('payment_method', Order.PaymentMethod.RAZORPAY),
        delivery_otp=generate_otp(6),
        idempotency_key=idempotency_key or None,
    )

    OrderItem.objects.bulk_create(
        [
            OrderItem(
                order=order,
                food_item=food,
                food_name=food.name,
                unit_price=unit_price,
                quantity=qty,
                line_total=line_total,
            )
            for food, unit_price, qty, line_total in order_items_payload
        ]
    )

    if coupon:
        CouponRedemption.objects.create(
            coupon=coupon, customer=customer_profile, order=order, discount_applied=discount
        )
        Coupon.objects.filter(id=coupon.id).update(times_used=F('times_used') + 1)

    OrderStatusHistory.objects.create(
        order=order,
        from_status='',
        to_status=Order.Status.PENDING,
        changed_by=customer_profile.user,
        notes='Order created at checkout',
    )

    Cart.objects.filter(customer=customer_profile).update(restaurant=None, coupon=None)
    cart = Cart.objects.filter(customer=customer_profile).first()
    if cart:
        cart.items.all().delete()

    notify_user(
        restaurant.owner.user,
        'New Order Received',
        f'Order #{order.order_number} worth ₹{order.total_amount} has been placed.',
    )
    broadcast_order_event(order, 'ORDER_CREATED')
    return order, None


@transaction.atomic
def transition_order_status(order, new_status, actor=None, notes=''):
    locked_order = Order.objects.select_for_update().get(id=order.id)
    allowed = ALLOWED_TRANSITIONS.get(locked_order.status, set())
    if new_status not in allowed:
        return None, f'Cannot transition order from {locked_order.status} to {new_status}.'

    prev_status = locked_order.status
    locked_order.status = new_status
    locked_order.save(update_fields=['status', 'updated_at'])

    OrderStatusHistory.objects.create(
        order=locked_order,
        from_status=prev_status,
        to_status=new_status,
        changed_by=actor,
        notes=notes,
    )

    if new_status == Order.Status.CANCELLED:
        OrderCancellation.objects.get_or_create(
            order=locked_order,
            defaults={
                'cancelled_by': actor,
                'reason': notes,
                'refund_required': locked_order.payment_status == Order.PaymentStatus.SUCCESS,
            },
        )

    if new_status == Order.Status.READY_FOR_PICKUP:
        from apps.deliveries.services import auto_dispatch_delivery_for_order
        auto_dispatch_delivery_for_order(locked_order)

    notify_user(
        locked_order.customer.user,
        f'Order #{locked_order.order_number} Update',
        f'Your order status is now {new_status}.',
    )
    broadcast_order_event(locked_order, f'ORDER_{new_status}')
    return locked_order, None

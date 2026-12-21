from decimal import Decimal
from django.utils import timezone
from .models import Coupon, CouponRedemption


def validate_coupon_for_customer(code, customer_profile, subtotal):
    if not code:
        return None, Decimal('0.00'), 'Coupon code is required.'

    coupon = Coupon.objects.filter(code__iexact=code.strip(), is_active=True).first()
    if not coupon:
        return None, Decimal('0.00'), 'Invalid or inactive coupon code.'

    today = timezone.localdate()
    if coupon.start_date and today < coupon.start_date:
        return None, Decimal('0.00'), 'Coupon is not active yet.'
    if coupon.valid_until and today > coupon.valid_until:
        return None, Decimal('0.00'), 'Coupon has expired.'
    if coupon.times_used >= coupon.usage_limit:
        return None, Decimal('0.00'), 'Coupon usage limit reached.'

    subtotal_dec = Decimal(str(subtotal))
    if subtotal_dec < coupon.min_order_amount:
        return None, Decimal('0.00'), f'Minimum order amount is ₹{coupon.min_order_amount}.'

    if customer_profile is not None:
        used_by_customer = CouponRedemption.objects.filter(coupon=coupon, customer=customer_profile).count()
        if used_by_customer >= coupon.per_customer_limit:
            return None, Decimal('0.00'), 'You have reached the usage limit for this coupon.'

    if coupon.discount_type == Coupon.DiscountType.PERCENTAGE:
        discount = (subtotal_dec * coupon.discount_value / Decimal('100.00')).quantize(Decimal('0.01'))
        if coupon.max_discount is not None:
            discount = min(discount, coupon.max_discount)
    else:
        discount = min(coupon.discount_value, subtotal_dec)

    return coupon, discount, None

from decimal import Decimal
from django.db import transaction
from django.utils import timezone
from .models import CommissionRecord, RestaurantSettlement, DeliverySettlement


@transaction.atomic
def record_order_financials(order, assignment=None):
    rate = order.restaurant.commission_percentage
    commission_amount = (order.subtotal * rate / Decimal('100.00')).quantize(Decimal('0.01'))
    restaurant_net = max(Decimal('0.00'), order.subtotal - commission_amount)

    CommissionRecord.objects.get_or_create(
        order=order,
        defaults={
            'restaurant': order.restaurant,
            'gross_amount': order.subtotal,
            'commission_rate': rate,
            'commission_amount': commission_amount,
            'restaurant_net_amount': restaurant_net,
        },
    )

    period_label = timezone.localdate().strftime('%Y-%m')
    rs, created = RestaurantSettlement.objects.get_or_create(
        restaurant=order.restaurant,
        period=period_label,
        status=RestaurantSettlement.Status.PENDING,
        defaults={'amount': restaurant_net},
    )
    if not created:
        rs.amount += restaurant_net
        rs.save(update_fields=['amount', 'updated_at'])

    if assignment and assignment.delivery_partner:
        partner_earning = assignment.delivery_fee_earning + assignment.incentive_amount
        ds, ds_created = DeliverySettlement.objects.get_or_create(
            delivery_partner=assignment.delivery_partner,
            status=DeliverySettlement.Status.PENDING,
            defaults={'amount': partner_earning},
        )
        if not ds_created:
            ds.amount += partner_earning
            ds.save(update_fields=['amount', 'updated_at'])

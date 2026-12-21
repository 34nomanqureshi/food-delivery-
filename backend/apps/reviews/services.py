from django.db import transaction
from django.db.models import Avg, Count
from apps.orders.models import Order
from .models import Review


@transaction.atomic
def submit_customer_review(customer_profile, validated_data):
    order_id = validated_data.get('order_id')
    target_type = validated_data.get('target_type', Review.TargetType.RESTAURANT)

    order = None
    if order_id:
        order = Order.objects.filter(
            id=order_id, customer=customer_profile, status=Order.Status.DELIVERED
        ).first()
    else:
        order = Order.objects.filter(
            customer=customer_profile, status=Order.Status.DELIVERED
        ).order_by('-created_at').first()

    if not order:
        return None, 'You can only submit a review after completing a delivered order.'

    if Review.objects.filter(customer=customer_profile, order=order, target_type=target_type).exists():
        return None, 'You have already reviewed this order.'

    review = Review.objects.create(
        customer=customer_profile,
        order=order,
        restaurant=order.restaurant,
        delivery_partner=order.delivery_partner,
        target_type=target_type,
        rating=validated_data['rating'],
        comment=validated_data['comment'],
    )

    if target_type == Review.TargetType.RESTAURANT:
        agg = Review.objects.filter(
            restaurant=order.restaurant, target_type=Review.TargetType.RESTAURANT, is_visible=True
        ).aggregate(avg=Avg('rating'), cnt=Count('id'))
        order.restaurant.rating = round(agg['avg'] or 4.5, 2)
        order.restaurant.total_reviews = agg['cnt'] or 0
        order.restaurant.save(update_fields=['rating', 'total_reviews', 'updated_at'])

    return review, None

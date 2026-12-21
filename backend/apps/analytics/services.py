from decimal import Decimal
from django.db.models import Sum, Count
from django.db.models.functions import TruncMonth
from django.utils import timezone
from apps.accounts.models import User
from apps.restaurants.models import Restaurant
from apps.deliveries.models import DeliveryPartnerProfile
from apps.orders.models import Order
from apps.settlements.models import CommissionRecord


def get_admin_dashboard_metrics():
    today = timezone.localdate()
    delivered_orders = Order.objects.filter(status=Order.Status.DELIVERED)
    total_revenue = delivered_orders.aggregate(total=Sum('total_amount'))['total'] or Decimal('0.00')
    today_revenue = (
        delivered_orders.filter(created_at__date=today).aggregate(total=Sum('total_amount'))['total'] or Decimal('0.00')
    )
    platform_commission = (
        CommissionRecord.objects.aggregate(total=Sum('commission_amount'))['total'] or Decimal('0.00')
    )

    monthly_qs = (
        delivered_orders.annotate(month=TruncMonth('created_at'))
        .values('month')
        .annotate(revenue=Sum('total_amount'))
        .order_by('month')
    )
    monthly_revenue = [
        {'month': row['month'].strftime('%b %Y') if row['month'] else 'N/A', 'revenue': float(row['revenue'] or 0)}
        for row in monthly_qs
    ]

    status_dist = [
        {'name': row['status'], 'value': row['count']}
        for row in Order.objects.values('status').annotate(count=Count('id'))
    ]

    top_restaurants = [
        {'name': r.name, 'orders': r.order_count}
        for r in Restaurant.objects.annotate(order_count=Count('orders')).order_by('-order_count')[:5]
    ]

    return {
        'total_customers': User.objects.filter(role=User.Role.CUSTOMER).count(),
        'total_restaurants': Restaurant.objects.count(),
        'total_delivery_partners': DeliveryPartnerProfile.objects.count(),
        'total_orders': Order.objects.count(),
        'total_revenue': float(total_revenue),
        'today_revenue': float(today_revenue),
        'platform_commission': float(platform_commission),
        'pending_restaurant_approvals': Restaurant.objects.filter(approval_status='PENDING').count(),
        'pending_delivery_approvals': DeliveryPartnerProfile.objects.filter(verification_status='PENDING').count(),
        'monthly_revenue': monthly_revenue,
        'daily_orders': [],
        'order_status_distribution': status_dist,
        'restaurant_performance': top_restaurants,
    }

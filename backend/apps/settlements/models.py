from django.db import models
from common.models import TimeStampedModel


class CommissionRecord(TimeStampedModel):
    order = models.OneToOneField('orders.Order', on_delete=models.CASCADE, related_name='commission_record')
    restaurant = models.ForeignKey('restaurants.Restaurant', on_delete=models.CASCADE, related_name='commission_records')
    gross_amount = models.DecimalField(max_digits=10, decimal_places=2)
    commission_rate = models.DecimalField(max_digits=5, decimal_places=2)
    commission_amount = models.DecimalField(max_digits=10, decimal_places=2)
    restaurant_net_amount = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        db_table = 'commission_records'


class RestaurantSettlement(TimeStampedModel):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        COMPLETED = 'completed', 'Completed'

    restaurant = models.ForeignKey('restaurants.Restaurant', on_delete=models.CASCADE, related_name='settlements')
    period = models.CharField(max_length=60)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    settled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'restaurant_settlements'
        ordering = ['-created_at']


class DeliverySettlement(TimeStampedModel):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        COMPLETED = 'completed', 'Completed'

    delivery_partner = models.ForeignKey(
        'deliveries.DeliveryPartnerProfile', on_delete=models.CASCADE, related_name='settlements'
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    settled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'delivery_settlements'
        ordering = ['-created_at']

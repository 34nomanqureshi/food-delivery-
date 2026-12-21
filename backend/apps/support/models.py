from django.db import models
from common.models import TimeStampedModel


class SupportTicket(TimeStampedModel):
    class Status(models.TextChoices):
        OPEN = 'OPEN', 'Open'
        IN_PROGRESS = 'IN_PROGRESS', 'In Progress'
        RESOLVED = 'RESOLVED', 'Resolved'

    user = models.ForeignKey('accounts.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='support_tickets')
    name = models.CharField(max_length=150, blank=True)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)
    admin_reply = models.TextField(blank=True)

    class Meta:
        db_table = 'support_tickets'
        ordering = ['-created_at']


class PromotionalOffer(TimeStampedModel):
    title = models.CharField(max_length=160)
    description = models.TextField(blank=True)
    banner_image = models.ImageField(upload_to='banners/', null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'offers'


class SystemSettings(TimeStampedModel):
    default_commission_pct = models.DecimalField(max_digits=5, decimal_places=2, default=15.00)
    base_delivery_fee = models.DecimalField(max_digits=8, decimal_places=2, default=29.00)
    gst_pct = models.DecimalField(max_digits=5, decimal_places=2, default=5.00)
    maintenance_mode = models.BooleanField(default=False)

    class Meta:
        db_table = 'system_settings'

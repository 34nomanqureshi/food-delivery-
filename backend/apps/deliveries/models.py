from django.db import models
from common.models import TimeStampedModel


class DeliveryPartnerProfile(TimeStampedModel):
    class VehicleType(models.TextChoices):
        BIKE = 'bike', 'Bike'
        SCOOTER = 'scooter', 'Scooter'
        EV = 'ev', 'Electric Two-Wheeler'
        BICYCLE = 'bicycle', 'Bicycle'

    class VerificationStatus(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        APPROVED = 'APPROVED', 'Approved'
        REJECTED = 'REJECTED', 'Rejected'

    user = models.OneToOneField('accounts.User', on_delete=models.CASCADE, related_name='delivery_profile')
    city = models.CharField(max_length=100, db_index=True)
    vehicle_type = models.CharField(max_length=20, choices=VehicleType.choices, default=VehicleType.BIKE)
    vehicle_number = models.CharField(max_length=32)
    driving_license = models.CharField(max_length=64)
    document_file = models.FileField(upload_to='delivery/documents/', null=True, blank=True)
    verification_status = models.CharField(
        max_length=20, choices=VerificationStatus.choices, default=VerificationStatus.PENDING, db_index=True
    )
    is_active = models.BooleanField(default=True, db_index=True)
    is_online = models.BooleanField(default=False, db_index=True)
    current_latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    current_longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    total_deliveries = models.PositiveIntegerField(default=0)
    total_earnings = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    class Meta:
        db_table = 'delivery_partner_profiles'
        indexes = [models.Index(fields=['city', 'verification_status', 'is_online'])]

    def __str__(self):
        return f'DeliveryPartner({self.user.email})'


class DeliveryAssignment(TimeStampedModel):
    class Status(models.TextChoices):
        OFFERED = 'OFFERED', 'Offered'
        ACCEPTED = 'ACCEPTED', 'Accepted'
        REJECTED = 'REJECTED', 'Rejected'
        PICKED_UP = 'PICKED_UP', 'Picked Up'
        OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY', 'Out for Delivery'
        COMPLETED = 'COMPLETED', 'Completed'
        CANCELLED = 'CANCELLED', 'Cancelled'

    order = models.ForeignKey('orders.Order', on_delete=models.CASCADE, related_name='delivery_assignments')
    delivery_partner = models.ForeignKey(
        DeliveryPartnerProfile, on_delete=models.CASCADE, related_name='assignments'
    )
    status = models.CharField(max_length=24, choices=Status.choices, default=Status.OFFERED, db_index=True)
    delivery_fee_earning = models.DecimalField(max_digits=8, decimal_places=2, default=45.00)
    incentive_amount = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    rejection_reason = models.TextField(blank=True)

    class Meta:
        db_table = 'delivery_assignments'
        ordering = ['-created_at']


class DeliveryLocation(TimeStampedModel):
    delivery_partner = models.ForeignKey(DeliveryPartnerProfile, on_delete=models.CASCADE, related_name='location_logs')
    order = models.ForeignKey('orders.Order', on_delete=models.SET_NULL, null=True, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)

    class Meta:
        db_table = 'delivery_locations'
        ordering = ['-created_at']


class DeliveryStatusHistory(TimeStampedModel):
    assignment = models.ForeignKey(DeliveryAssignment, on_delete=models.CASCADE, related_name='history')
    status = models.CharField(max_length=24)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = 'delivery_status_history'

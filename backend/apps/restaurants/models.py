from django.db import models
from django.utils.text import slugify
from common.models import TimeStampedModel, SoftDeleteModel
from common.validators import validate_image_file


class Cuisine(TimeStampedModel):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=100, unique=True, blank=True)

    class Meta:
        db_table = 'cuisines'
        ordering = ['name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class RestaurantProfile(TimeStampedModel):
    user = models.OneToOneField('accounts.User', on_delete=models.CASCADE, related_name='restaurant_profile')

    class Meta:
        db_table = 'restaurant_profiles'


class Restaurant(SoftDeleteModel):
    class ApprovalStatus(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        APPROVED = 'APPROVED', 'Approved'
        REJECTED = 'REJECTED', 'Rejected'

    owner = models.OneToOneField(RestaurantProfile, on_delete=models.CASCADE, related_name='restaurant')
    name = models.CharField(max_length=160, db_index=True)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    description = models.TextField(blank=True)
    phone = models.CharField(max_length=20)
    email = models.EmailField()
    address = models.CharField(max_length=255)
    city = models.CharField(max_length=100, db_index=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    logo = models.ImageField(upload_to='restaurants/logos/', null=True, blank=True, validators=[validate_image_file])
    cover_image = models.ImageField(upload_to='restaurants/covers/', null=True, blank=True, validators=[validate_image_file])
    opening_hours = models.CharField(max_length=100, default='10:00 AM – 11:00 PM')
    delivery_time_mins = models.PositiveIntegerField(default=30)
    delivery_fee = models.DecimalField(max_digits=8, decimal_places=2, default=29.00)
    minimum_order_amount = models.DecimalField(max_digits=8, decimal_places=2, default=99.00)
    commission_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=15.00)
    fssai_license = models.CharField(max_length=50, blank=True)
    approval_status = models.CharField(max_length=20, choices=ApprovalStatus.choices, default=ApprovalStatus.PENDING, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    is_open = models.BooleanField(default=True)
    auto_accept_orders = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False, db_index=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=4.50)
    total_reviews = models.PositiveIntegerField(default=0)
    cuisines = models.ManyToManyField(Cuisine, related_name='restaurants', blank=True)

    class Meta:
        db_table = 'restaurants'
        indexes = [
            models.Index(fields=['city', 'approval_status', 'is_active']),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name) or 'restaurant'
            slug = base
            idx = 1
            while Restaurant.all_objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f'{base}-{idx}'
                idx += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class RestaurantDocument(TimeStampedModel):
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='documents')
    doc_type = models.CharField(max_length=60)
    document_file = models.FileField(upload_to='restaurants/documents/')
    is_verified = models.BooleanField(default=False)

    class Meta:
        db_table = 'restaurant_documents'


class RestaurantTiming(TimeStampedModel):
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='timings')
    day_of_week = models.PositiveSmallIntegerField()
    open_time = models.TimeField()
    close_time = models.TimeField()
    is_closed = models.BooleanField(default=False)

    class Meta:
        db_table = 'restaurant_timings'
        unique_together = ('restaurant', 'day_of_week')

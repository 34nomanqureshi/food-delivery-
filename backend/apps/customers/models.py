from django.db import models
from common.models import TimeStampedModel, SoftDeleteModel


class CustomerProfile(TimeStampedModel):
    user = models.OneToOneField('accounts.User', on_delete=models.CASCADE, related_name='customer_profile')
    wallet_balance = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    preferred_city = models.CharField(max_length=100, default='Bengaluru')

    class Meta:
        db_table = 'customer_profiles'

    def __str__(self):
        return f'CustomerProfile({self.user.email})'


class CustomerAddress(SoftDeleteModel):
    class Label(models.TextChoices):
        HOME = 'home', 'Home'
        OFFICE = 'office', 'Office'
        OTHER = 'other', 'Other'

    customer = models.ForeignKey(CustomerProfile, on_delete=models.CASCADE, related_name='addresses')
    label = models.CharField(max_length=20, choices=Label.choices, default=Label.HOME)
    address_line_1 = models.CharField(max_length=255)
    landmark = models.CharField(max_length=150, blank=True)
    city = models.CharField(max_length=100, db_index=True)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    is_default = models.BooleanField(default=False)

    class Meta:
        db_table = 'customer_addresses'
        indexes = [models.Index(fields=['customer', 'is_default'])]


class CustomerFavorite(TimeStampedModel):
    customer = models.ForeignKey(CustomerProfile, on_delete=models.CASCADE, related_name='favorites')
    food_item = models.ForeignKey('foods.FoodItem', on_delete=models.CASCADE, related_name='favorited_by')

    class Meta:
        db_table = 'customer_favorites'
        unique_together = ('customer', 'food_item')

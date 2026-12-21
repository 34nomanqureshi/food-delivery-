from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from common.models import TimeStampedModel


class Review(TimeStampedModel):
    class TargetType(models.TextChoices):
        RESTAURANT = 'RESTAURANT', 'Restaurant'
        FOOD = 'FOOD', 'Food'
        DELIVERY = 'DELIVERY', 'Delivery'

    customer = models.ForeignKey('customers.CustomerProfile', on_delete=models.CASCADE, related_name='reviews')
    order = models.ForeignKey('orders.Order', on_delete=models.CASCADE, null=True, blank=True, related_name='reviews')
    restaurant = models.ForeignKey('restaurants.Restaurant', on_delete=models.CASCADE, null=True, blank=True, related_name='reviews')
    food_item = models.ForeignKey('foods.FoodItem', on_delete=models.CASCADE, null=True, blank=True, related_name='reviews')
    delivery_partner = models.ForeignKey(
        'deliveries.DeliveryPartnerProfile', on_delete=models.CASCADE, null=True, blank=True, related_name='reviews'
    )
    target_type = models.CharField(max_length=20, choices=TargetType.choices, default=TargetType.RESTAURANT)
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField()
    is_visible = models.BooleanField(default=True)

    class Meta:
        db_table = 'reviews'
        ordering = ['-created_at']
        unique_together = ('customer', 'order', 'target_type')

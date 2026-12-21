from django.db import models
from common.models import TimeStampedModel


class Cart(TimeStampedModel):
    customer = models.OneToOneField('customers.CustomerProfile', on_delete=models.CASCADE, related_name='cart')
    restaurant = models.ForeignKey('restaurants.Restaurant', on_delete=models.SET_NULL, null=True, blank=True)
    coupon = models.ForeignKey('coupons.Coupon', on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        db_table = 'carts'


class CartItem(TimeStampedModel):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    food_item = models.ForeignKey('foods.FoodItem', on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    class Meta:
        db_table = 'cart_items'
        unique_together = ('cart', 'food_item')

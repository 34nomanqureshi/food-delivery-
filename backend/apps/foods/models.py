from django.db import models
from django.utils.text import slugify
from common.models import TimeStampedModel, SoftDeleteModel
from common.validators import validate_image_file


class FoodCategory(TimeStampedModel):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    image = models.ImageField(upload_to='categories/', null=True, blank=True, validators=[validate_image_file])
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'food_categories'
        ordering = ['name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class FoodItem(SoftDeleteModel):
    class FoodType(models.TextChoices):
        VEG = 'veg', 'Vegetarian'
        NON_VEG = 'non_veg', 'Non-Vegetarian'
        EGG = 'egg', 'Egg'

    restaurant = models.ForeignKey('restaurants.Restaurant', on_delete=models.CASCADE, related_name='foods')
    category = models.ForeignKey(FoodCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='items')
    name = models.CharField(max_length=160, db_index=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    discounted_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    food_type = models.CharField(max_length=20, choices=FoodType.choices, default=FoodType.VEG, db_index=True)
    image = models.ImageField(upload_to='foods/', null=True, blank=True, validators=[validate_image_file])
    preparation_time_mins = models.PositiveIntegerField(default=20)
    is_available = models.BooleanField(default=True, db_index=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=4.50)

    class Meta:
        db_table = 'food_items'
        indexes = [
            models.Index(fields=['restaurant', 'is_available']),
            models.Index(fields=['food_type', 'is_available']),
        ]

    @property
    def effective_price(self):
        if self.discounted_price is not None and self.discounted_price < self.price:
            return self.discounted_price
        return self.price

    def __str__(self):
        return f'{self.name} ({self.restaurant.name})'


class FoodImage(TimeStampedModel):
    food_item = models.ForeignKey(FoodItem, on_delete=models.CASCADE, related_name='gallery')
    image = models.ImageField(upload_to='foods/gallery/', validators=[validate_image_file])

    class Meta:
        db_table = 'food_images'


class FoodItemVariant(TimeStampedModel):
    food_item = models.ForeignKey(FoodItem, on_delete=models.CASCADE, related_name='variants')
    name = models.CharField(max_length=80)
    price_delta = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)

    class Meta:
        db_table = 'food_item_variants'


class FoodAddon(TimeStampedModel):
    food_item = models.ForeignKey(FoodItem, on_delete=models.CASCADE, related_name='addons')
    name = models.CharField(max_length=80)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    is_available = models.BooleanField(default=True)

    class Meta:
        db_table = 'food_addons'

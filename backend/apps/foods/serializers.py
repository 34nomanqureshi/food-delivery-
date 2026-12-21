from rest_framework import serializers
from .models import FoodCategory, FoodItem, FoodItemVariant, FoodAddon


class FoodCategorySerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = FoodCategory
        fields = ['id', 'name', 'slug', 'image', 'is_active']
        read_only_fields = ['id', 'slug']

    def get_image(self, obj):
        return obj.image.url if obj.image else ''


class FoodItemVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodItemVariant
        fields = ['id', 'name', 'price_delta']


class FoodAddonSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodAddon
        fields = ['id', 'name', 'price', 'is_available']


class FoodItemSerializer(serializers.ModelSerializer):
    restaurant_id = serializers.IntegerField(source='restaurant.id', read_only=True)
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)
    category = serializers.CharField(required=False, allow_blank=True)
    variants = FoodItemVariantSerializer(many=True, read_only=True)
    addons = FoodAddonSerializer(many=True, read_only=True)

    class Meta:
        model = FoodItem
        fields = [
            'id',
            'restaurant_id',
            'restaurant_name',
            'category',
            'name',
            'description',
            'price',
            'discounted_price',
            'food_type',
            'image',
            'preparation_time_mins',
            'is_available',
            'rating',
            'variants',
            'addons',
            'created_at',
        ]
        read_only_fields = ['id', 'restaurant_id', 'restaurant_name', 'rating', 'created_at']

    def validate(self, attrs):
        price = attrs.get('price', getattr(self.instance, 'price', None))
        discounted = attrs.get('discounted_price', getattr(self.instance, 'discounted_price', None))
        if price is not None and price <= 0:
            raise serializers.ValidationError({'price': 'Price must be greater than zero.'})
        if discounted is not None and price is not None and discounted > price:
            raise serializers.ValidationError({'discounted_price': 'Discounted price cannot exceed regular price.'})
        return attrs

    def to_representation(self, instance):
        rep = super().to_representation(instance)
        rep['category'] = instance.category.name if instance.category else ''
        rep['image'] = instance.image.url if instance.image else ''
        return rep

    def _resolve_category(self, category_value):
        if not category_value:
            return None
        if str(category_value).isdigit():
            return FoodCategory.objects.filter(id=int(category_value)).first()
        cat, _ = FoodCategory.objects.get_or_create(name=str(category_value).strip())
        return cat

    def create(self, validated_data):
        cat_val = validated_data.pop('category', None)
        validated_data['category'] = self._resolve_category(cat_val)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if 'category' in validated_data:
            cat_val = validated_data.pop('category')
            validated_data['category'] = self._resolve_category(cat_val)
        return super().update(instance, validated_data)

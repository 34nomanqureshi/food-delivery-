from django.db import transaction
from apps.accounts.models import User
from .models import RestaurantProfile, Restaurant


@transaction.atomic
def register_restaurant_partner(validated_data):
    user = User.objects.create_user(
        email=validated_data['email'],
        password=validated_data['password'],
        full_name=validated_data['owner_name'],
        phone=validated_data.get('phone', ''),
        role=User.Role.RESTAURANT,
    )
    profile = RestaurantProfile.objects.create(user=user)
    restaurant = Restaurant.objects.create(
        owner=profile,
        name=validated_data['restaurant_name'],
        phone=validated_data.get('phone', ''),
        email=validated_data['email'],
        address=validated_data['address'],
        city=validated_data['city'],
        fssai_license=validated_data.get('fssai_license', ''),
        approval_status=Restaurant.ApprovalStatus.PENDING,
    )
    return user, restaurant

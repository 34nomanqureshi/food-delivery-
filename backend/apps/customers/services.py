from django.db import transaction
from apps.accounts.models import User
from .models import CustomerProfile, CustomerAddress, CustomerFavorite


@transaction.atomic
def create_customer_account(validated_data):
    user = User.objects.create_user(
        email=validated_data['email'],
        password=validated_data['password'],
        full_name=validated_data['full_name'],
        phone=validated_data.get('phone', ''),
        role=User.Role.CUSTOMER,
    )
    CustomerProfile.objects.create(user=user)
    return user


@transaction.atomic
def set_default_address(customer_profile, address_id):
    CustomerAddress.objects.filter(customer=customer_profile, is_default=True).update(is_default=False)
    addr = CustomerAddress.objects.get(id=address_id, customer=customer_profile)
    addr.is_default = True
    addr.save(update_fields=['is_default', 'updated_at'])
    return addr


@transaction.atomic
def toggle_favorite_food(customer_profile, food_item):
    fav, created = CustomerFavorite.objects.get_or_create(customer=customer_profile, food_item=food_item)
    if not created:
        fav.delete()
        return False
    return True

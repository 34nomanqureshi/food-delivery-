from rest_framework import serializers
from django.core.exceptions import ValidationError as DjangoValidationError
from common.validators import validate_pincode_value
from apps.accounts.serializers import UserSerializer
from .models import CustomerProfile, CustomerAddress


class CustomerProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    full_name = serializers.CharField(source='user.full_name', required=False)
    phone = serializers.CharField(source='user.phone', required=False)

    class Meta:
        model = CustomerProfile
        fields = ['id', 'user', 'full_name', 'phone', 'wallet_balance', 'preferred_city', 'created_at']
        read_only_fields = ['id', 'wallet_balance', 'created_at']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        if user_data:
            for attr, val in user_data.items():
                setattr(instance.user, attr, val)
            instance.user.save()
        return super().update(instance, validated_data)


class CustomerAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerAddress
        fields = [
            'id',
            'label',
            'address_line_1',
            'landmark',
            'city',
            'state',
            'pincode',
            'latitude',
            'longitude',
            'is_default',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def validate_pincode(self, value):
        try:
            return validate_pincode_value(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages[0])

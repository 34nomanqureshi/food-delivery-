from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from apps.accounts.models import User
from apps.accounts.serializers import validate_unique_registration_phone
from .models import DeliveryPartnerProfile, DeliveryAssignment


class DeliveryRegistrationSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)
    city = serializers.CharField(max_length=100)
    vehicle_type = serializers.ChoiceField(choices=DeliveryPartnerProfile.VehicleType.choices, default='bike')
    vehicle_number = serializers.CharField(max_length=32)
    driving_license = serializers.CharField(max_length=64)
    password = serializers.CharField(write_only=True, validators=[validate_password])
    confirm_password = serializers.CharField(write_only=True, required=False)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value.lower()

    def validate_phone(self, value):
        return validate_unique_registration_phone(value)

    def validate(self, attrs):
        cp = attrs.get('confirm_password')
        if cp is not None and cp != attrs['password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        return attrs


class DeliveryPartnerProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source='user.full_name', required=False)
    phone = serializers.CharField(source='user.phone', required=False)
    email = serializers.EmailField(source='user.email', read_only=True)
    status = serializers.CharField(source='verification_status', read_only=True)
    is_verified = serializers.SerializerMethodField()

    class Meta:
        model = DeliveryPartnerProfile
        fields = [
            'id',
            'full_name',
            'email',
            'phone',
            'city',
            'vehicle_type',
            'vehicle_number',
            'driving_license',
            'verification_status',
            'status',
            'is_verified',
            'is_active',
            'is_online',
            'current_latitude',
            'current_longitude',
            'total_deliveries',
            'total_earnings',
        ]
        read_only_fields = ['id', 'verification_status', 'total_deliveries', 'total_earnings']

    def get_is_verified(self, obj):
        return obj.verification_status == DeliveryPartnerProfile.VerificationStatus.APPROVED

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        if user_data:
            for k, v in user_data.items():
                setattr(instance.user, k, v)
            instance.user.save()
        return super().update(instance, validated_data)


class DeliveryAssignmentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    restaurant_name = serializers.CharField(source='order.restaurant.name', read_only=True)
    pickup_address = serializers.CharField(source='order.restaurant.address', read_only=True)
    delivery_address = serializers.JSONField(source='order.delivery_address_snapshot', read_only=True)
    customer_name = serializers.CharField(source='order.customer.user.full_name', read_only=True)
    customer_phone = serializers.CharField(source='order.customer.user.phone', read_only=True)
    total_amount = serializers.DecimalField(source='order.total_amount', max_digits=10, decimal_places=2, read_only=True)
    delivery_earning = serializers.DecimalField(source='delivery_fee_earning', max_digits=8, decimal_places=2, read_only=True)

    class Meta:
        model = DeliveryAssignment
        fields = [
            'id',
            'order_id',
            'order_number',
            'restaurant_name',
            'pickup_address',
            'delivery_address',
            'customer_name',
            'customer_phone',
            'total_amount',
            'delivery_earning',
            'incentive_amount',
            'status',
            'created_at',
        ]

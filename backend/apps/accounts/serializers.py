from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from common.validators import normalize_and_validate_phone
from .models import User


def validate_unique_registration_phone(value):
    try:
        cleaned = normalize_and_validate_phone(value)
    except DjangoValidationError as exc:
        raise serializers.ValidationError(exc.messages[0])
    if User.objects.filter(phone=cleaned).exists():
        raise serializers.ValidationError('An account with this mobile number already exists.')
    return cleaned


class UserSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='full_name', read_only=True)

    class Meta:
        model = User
        fields = [
            'id',
            'name',
            'full_name',
            'email',
            'phone',
            'role',
            'profile_image',
            'is_email_verified',
            'is_phone_verified',
            'is_active',
            'created_at',
        ]
        read_only_fields = ['id', 'email', 'role', 'is_email_verified', 'is_phone_verified', 'is_active', 'created_at']


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    role = serializers.CharField(required=False, allow_blank=True)


class CustomerRegistrationSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)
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


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=10)
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    confirm_password = serializers.CharField(write_only=True, required=False)

    def validate(self, attrs):
        cp = attrs.get('confirm_password')
        if cp is not None and cp != attrs['new_password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, validators=[validate_password])


class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=10)
    purpose = serializers.ChoiceField(choices=['EMAIL_VERIFY', 'PHONE_VERIFY'], default='EMAIL_VERIFY')

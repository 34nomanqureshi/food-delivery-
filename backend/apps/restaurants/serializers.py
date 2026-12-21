from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from apps.accounts.models import User
from apps.accounts.serializers import validate_unique_registration_phone
from .models import Restaurant, Cuisine, RestaurantDocument


class CuisineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cuisine
        fields = ['id', 'name', 'slug']
        read_only_fields = ['id', 'slug']


class RestaurantRegistrationSerializer(serializers.Serializer):
    owner_name = serializers.CharField(max_length=150)
    restaurant_name = serializers.CharField(max_length=160)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)
    city = serializers.CharField(max_length=100)
    address = serializers.CharField(max_length=255)
    fssai_license = serializers.CharField(max_length=50)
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


class RestaurantListSerializer(serializers.ModelSerializer):
    cuisines = serializers.SlugRelatedField(many=True, read_only=True, slug_field='name')
    image = serializers.SerializerMethodField()
    status = serializers.CharField(source='approval_status', read_only=True)
    is_approved = serializers.SerializerMethodField()

    class Meta:
        model = Restaurant
        fields = [
            'id',
            'slug',
            'name',
            'city',
            'address',
            'cuisines',
            'rating',
            'total_reviews',
            'delivery_time_mins',
            'delivery_fee',
            'minimum_order_amount',
            'is_open',
            'is_active',
            'is_featured',
            'opening_hours',
            'fssai_license',
            'commission_percentage',
            'approval_status',
            'status',
            'is_approved',
            'image',
            'logo',
            'cover_image',
        ]

    def get_image(self, obj):
        if obj.cover_image:
            return obj.cover_image.url
        if obj.logo:
            return obj.logo.url
        return ''

    def get_is_approved(self, obj):
        return obj.approval_status == Restaurant.ApprovalStatus.APPROVED


class RestaurantOwnerUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = [
            'name',
            'description',
            'phone',
            'address',
            'city',
            'latitude',
            'longitude',
            'logo',
            'cover_image',
            'opening_hours',
            'delivery_time_mins',
            'delivery_fee',
            'minimum_order_amount',
            'is_open',
            'auto_accept_orders',
        ]


class RestaurantDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = RestaurantDocument
        fields = ['id', 'doc_type', 'document_file', 'is_verified', 'created_at']
        read_only_fields = ['id', 'is_verified', 'created_at']

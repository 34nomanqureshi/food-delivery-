from rest_framework import serializers
from .models import SupportTicket, PromotionalOffer, SystemSettings


class SupportTicketSerializer(serializers.ModelSerializer):
    user_email = serializers.SerializerMethodField()

    class Meta:
        model = SupportTicket
        fields = ['id', 'name', 'email', 'user_email', 'subject', 'message', 'status', 'admin_reply', 'created_at']
        read_only_fields = ['id', 'status', 'admin_reply', 'created_at']

    def get_user_email(self, obj):
        return obj.user.email if obj.user else obj.email


class PromotionalOfferSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromotionalOffer
        fields = ['id', 'title', 'description', 'banner_image', 'is_active', 'created_at']


class SystemSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SystemSettings
        fields = ['id', 'default_commission_pct', 'base_delivery_fee', 'gst_pct', 'maintenance_mode']


class ChatbotRequestSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=1000, allow_blank=True)

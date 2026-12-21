from rest_framework import serializers
from .models import Payment, PaymentTransaction, Refund


class PaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Payment
        fields = ['id', 'order_id', 'order_number', 'payment_method', 'amount', 'currency', 'razorpay_order_id', 'status', 'created_at']


class PaymentTransactionSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='payment.order.order_number', read_only=True)
    method = serializers.CharField(source='payment.payment_method', read_only=True)

    class Meta:
        model = PaymentTransaction
        fields = ['id', 'gateway_reference', 'order_number', 'method', 'gateway_event', 'amount', 'status', 'created_at']

    def to_representation(self, instance):
        rep = super().to_representation(instance)
        rep['transaction_id'] = instance.gateway_reference or f'TXN-{instance.id}'
        return rep


class RefundSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Refund
        fields = ['id', 'order_id', 'order_number', 'amount', 'reason', 'status', 'gateway_refund_id', 'created_at']

from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework import status
from common.permissions import IsCustomer
from common.responses import success_response, error_response
from apps.orders.models import Order
from .models import Payment, PaymentTransaction
from .serializers import PaymentSerializer, PaymentTransactionSerializer, RefundSerializer
from .services import (
    initiate_razorpay_order,
    verify_razorpay_payment,
    process_razorpay_webhook,
    confirm_cod_payment,
    request_refund,
)


class InitiateRazorpayView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request):
        order = get_object_or_404(Order, id=request.data.get('order_id'), customer=request.user.customer_profile)
        payload, err = initiate_razorpay_order(order)
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        return success_response(data=payload, message='Razorpay order created.')


class VerifyRazorpayView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request):
        order = get_object_or_404(Order, id=request.data.get('order_id'), customer=request.user.customer_profile)
        payment, err = verify_razorpay_payment(
            order,
            request.data.get('razorpay_order_id'),
            request.data.get('razorpay_payment_id'),
            request.data.get('razorpay_signature'),
        )
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        return success_response(data=PaymentSerializer(payment).data, message='Payment verified.')


@method_decorator(csrf_exempt, name='dispatch')
class RazorpayWebhookView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        signature = request.META.get('HTTP_X_RAZORPAY_SIGNATURE', '')
        ok, err = process_razorpay_webhook(request.body, signature)
        if not ok:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        return success_response(message='Webhook processed.')


class ConfirmCODView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request):
        order = get_object_or_404(Order, id=request.data.get('order_id'), customer=request.user.customer_profile)
        payment = confirm_cod_payment(order)
        return success_response(data=PaymentSerializer(payment).data, message='Cash on Delivery confirmed.')


class PaymentStatusView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request, order_id):
        order = get_object_or_404(Order, id=order_id, customer=request.user.customer_profile)
        payment = Payment.objects.filter(order=order).first()
        if not payment:
            return success_response(data={'order_id': order.id, 'status': order.payment_status})
        return success_response(data=PaymentSerializer(payment).data)


class CustomerTransactionListView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request):
        txns = PaymentTransaction.objects.filter(payment__order__customer=request.user.customer_profile)
        return success_response(data=PaymentTransactionSerializer(txns, many=True).data)


class RequestRefundView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request):
        order = get_object_or_404(Order, id=request.data.get('order_id'), customer=request.user.customer_profile)
        refund, err = request_refund(order, reason=request.data.get('reason', ''))
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        return success_response(data=RefundSerializer(refund).data, message='Refund requested.', status_code=status.HTTP_201_CREATED)

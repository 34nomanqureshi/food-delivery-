from django.urls import path
from .views import (
    InitiateRazorpayView,
    VerifyRazorpayView,
    RazorpayWebhookView,
    ConfirmCODView,
    PaymentStatusView,
    CustomerTransactionListView,
    RequestRefundView,
)

urlpatterns = [
    path('razorpay/initiate/', InitiateRazorpayView.as_view(), name='payment-razorpay-initiate'),
    path('create-order/', InitiateRazorpayView.as_view(), name='payment-create-order-alias'),
    path('razorpay/verify/', VerifyRazorpayView.as_view(), name='payment-razorpay-verify'),
    path('verify/', VerifyRazorpayView.as_view(), name='payment-verify-alias'),
    path('webhook/', RazorpayWebhookView.as_view(), name='payment-webhook'),
    path('cod/confirm/', ConfirmCODView.as_view(), name='payment-cod-confirm'),
    path('status/<int:order_id>/', PaymentStatusView.as_view(), name='payment-status'),
    path('transactions/', CustomerTransactionListView.as_view(), name='payment-transactions'),
    path('refund/', RequestRefundView.as_view(), name='payment-refund'),
]

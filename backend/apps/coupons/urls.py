from django.urls import path
from .views import ActiveCouponListView, ValidateCouponView

urlpatterns = [
    path('active/', ActiveCouponListView.as_view(), name='coupon-active'),
    path('validate/', ValidateCouponView.as_view(), name='coupon-validate'),
]

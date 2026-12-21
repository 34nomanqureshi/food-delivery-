from django.urls import path
from .views import (
    CartDetailView,
    CartAddItemView,
    CartItemUpdateView,
    CartClearView,
    CartApplyCouponView,
)

urlpatterns = [
    path('', CartDetailView.as_view(), name='cart-detail'),
    path('items/', CartAddItemView.as_view(), name='cart-add-item'),
    path('items/<int:pk>/', CartItemUpdateView.as_view(), name='cart-item-detail'),
    path('clear/', CartClearView.as_view(), name='cart-clear'),
    path('apply-coupon/', CartApplyCouponView.as_view(), name='cart-apply-coupon'),
]

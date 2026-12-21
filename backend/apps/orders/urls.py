from django.urls import path
from .views import (
    CheckoutOrderView,
    CustomerOrderListView,
    CustomerOrderDetailView,
    CustomerOrderCancelView,
    CustomerOrderTrackView,
    CustomerReorderView,
)

urlpatterns = [
    path('checkout/', CheckoutOrderView.as_view(), name='order-checkout'),
    path('', CustomerOrderListView.as_view(), name='order-list'),
    path('<int:pk>/', CustomerOrderDetailView.as_view(), name='order-detail'),
    path('<int:pk>/cancel/', CustomerOrderCancelView.as_view(), name='order-cancel'),
    path('<int:pk>/track/', CustomerOrderTrackView.as_view(), name='order-track'),
    path('<int:pk>/reorder/', CustomerReorderView.as_view(), name='order-reorder'),
]

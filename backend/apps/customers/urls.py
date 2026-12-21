from django.urls import path
from .views import (
    CustomerDashboardView,
    CustomerProfileView,
    CustomerAddressListCreateView,
    CustomerAddressDetailView,
    CustomerSetDefaultAddressView,
    CustomerFavoriteListView,
    CustomerFavoriteToggleView,
    CustomerOrderHistoryView,
)

urlpatterns = [
    path('dashboard/', CustomerDashboardView.as_view(), name='customer-dashboard'),
    path('profile/', CustomerProfileView.as_view(), name='customer-profile'),
    path('addresses/', CustomerAddressListCreateView.as_view(), name='customer-addresses'),
    path('addresses/<int:pk>/', CustomerAddressDetailView.as_view(), name='customer-address-detail'),
    path('addresses/<int:pk>/set-default/', CustomerSetDefaultAddressView.as_view(), name='customer-address-default'),
    path('favorites/', CustomerFavoriteListView.as_view(), name='customer-favorites'),
    path('favorites/toggle/', CustomerFavoriteToggleView.as_view(), name='customer-favorites-toggle'),
    path('orders/', CustomerOrderHistoryView.as_view(), name='customer-orders'),
]

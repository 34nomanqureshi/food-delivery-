from django.urls import path
from .views import (
    PublicRestaurantListView,
    PublicRestaurantDetailView,
    RestaurantOwnerDashboardView,
    RestaurantOwnerProfileView,
    RestaurantOwnerOrderListView,
    RestaurantOrderActionView,
    RestaurantOwnerFoodListCreateView,
    RestaurantOwnerFoodDetailView,
    RestaurantOwnerEarningsView,
    RestaurantDocumentUploadView,
)

urlpatterns = [
    # Owner endpoints (defined before <slug_or_id> catch-all)
    path('owner/dashboard/', RestaurantOwnerDashboardView.as_view(), name='restaurant-owner-dashboard'),
    path('owner/profile/', RestaurantOwnerProfileView.as_view(), name='restaurant-owner-profile'),
    path('profile/', RestaurantOwnerProfileView.as_view(), name='restaurant-profile-alias'),
    path('owner/orders/', RestaurantOwnerOrderListView.as_view(), name='restaurant-owner-orders'),
    path('orders/', RestaurantOwnerOrderListView.as_view(), name='restaurant-orders-alias'),
    path('owner/orders/<int:pk>/<str:action>/', RestaurantOrderActionView.as_view(), name='restaurant-order-action'),
    path('owner/foods/', RestaurantOwnerFoodListCreateView.as_view(), name='restaurant-owner-foods'),
    path('menu/', RestaurantOwnerFoodListCreateView.as_view(), name='restaurant-menu-alias'),
    path('owner/foods/<int:pk>/', RestaurantOwnerFoodDetailView.as_view(), name='restaurant-owner-food-detail'),
    path('owner/earnings/', RestaurantOwnerEarningsView.as_view(), name='restaurant-owner-earnings'),
    path('earnings/', RestaurantOwnerEarningsView.as_view(), name='restaurant-earnings-alias'),
    path('owner/reports/', RestaurantOwnerDashboardView.as_view(), name='restaurant-owner-reports'),
    path('owner/documents/', RestaurantDocumentUploadView.as_view(), name='restaurant-documents'),

    # Public browsing
    path('', PublicRestaurantListView.as_view(), name='restaurant-list'),
    path('<str:slug_or_id>/', PublicRestaurantDetailView.as_view(), name='restaurant-detail'),
]

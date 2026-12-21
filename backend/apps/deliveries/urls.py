from django.urls import path
from .views import (
    DeliveryDashboardView,
    DeliveryAvailabilityView,
    DeliveryLocationUpdateView,
    DeliveryAvailableRequestsView,
    DeliveryAssignedListView,
    DeliveryAssignmentDetailView,
    DeliveryAssignmentRespondView,
    DeliveryStepActionView,
    DeliveryHistoryView,
    DeliveryEarningsView,
    DeliveryProfileView,
)

urlpatterns = [
    path('dashboard/', DeliveryDashboardView.as_view(), name='delivery-dashboard'),
    path('availability/', DeliveryAvailabilityView.as_view(), name='delivery-availability'),
    path('location/', DeliveryLocationUpdateView.as_view(), name='delivery-location'),
    path('available/', DeliveryAvailableRequestsView.as_view(), name='delivery-available'),
    path('requests/', DeliveryAvailableRequestsView.as_view(), name='delivery-requests-alias'),
    path('assigned/', DeliveryAssignedListView.as_view(), name='delivery-assigned'),
    path('assignments/', DeliveryAssignedListView.as_view(), name='delivery-assignments-alias'),
    path('assignments/<int:pk>/', DeliveryAssignmentDetailView.as_view(), name='delivery-assignment-detail'),
    path('assignments/<int:pk>/pickup/', DeliveryStepActionView.as_view(step='pickup'), name='delivery-pickup'),
    path(
        'assignments/<int:pk>/out-for-delivery/',
        DeliveryStepActionView.as_view(step='out_for_delivery'),
        name='delivery-out',
    ),
    path('assignments/<int:pk>/complete/', DeliveryStepActionView.as_view(step='complete'), name='delivery-complete'),
    path('assignments/<int:pk>/<str:action>/', DeliveryAssignmentRespondView.as_view(), name='delivery-respond'),
    path('history/', DeliveryHistoryView.as_view(), name='delivery-history'),
    path('earnings/', DeliveryEarningsView.as_view(), name='delivery-earnings'),
    path('profile/', DeliveryProfileView.as_view(), name='delivery-profile'),
]

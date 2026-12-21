from django.urls import path
from .views import CustomerReviewListCreateView, MyReviewListView, RestaurantReviewListView

urlpatterns = [
    path('', CustomerReviewListCreateView.as_view(), name='review-create'),
    path('my/', MyReviewListView.as_view(), name='review-my'),
    path('restaurants/<str:restaurant_id>/', RestaurantReviewListView.as_view(), name='review-restaurant'),
]

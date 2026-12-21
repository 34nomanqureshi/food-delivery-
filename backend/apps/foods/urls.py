from django.urls import path
from .views import (
    FoodCategoryListCreateView,
    FoodCategoryDetailView,
    PublicFoodListView,
    PublicFoodDetailView,
)

urlpatterns = [
    path('categories/', FoodCategoryListCreateView.as_view(), name='food-categories'),
    path('categories/<int:pk>/', FoodCategoryDetailView.as_view(), name='food-category-detail'),
    path('search/', PublicFoodListView.as_view(), name='food-search'),
    path('', PublicFoodListView.as_view(), name='food-list'),
    path('<int:pk>/', PublicFoodDetailView.as_view(), name='food-detail'),
]

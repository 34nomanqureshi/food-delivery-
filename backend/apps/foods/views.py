from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from common.permissions import IsRestaurant, IsAdminRole
from common.responses import success_response
from .models import FoodCategory, FoodItem
from .serializers import FoodCategorySerializer, FoodItemSerializer


class FoodCategoryListCreateView(generics.ListCreateAPIView):
    queryset = FoodCategory.objects.filter(is_active=True)
    serializer_class = FoodCategorySerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [(IsRestaurant | IsAdminRole)()]

    def list(self, request, *args, **kwargs):
        return success_response(data=self.get_serializer(self.get_queryset(), many=True).data)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cat = serializer.save()
        return success_response(data=FoodCategorySerializer(cat).data, message='Category created.', status_code=status.HTTP_201_CREATED)


class FoodCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = FoodCategory.objects.all()
    serializer_class = FoodCategorySerializer
    permission_classes = [IsRestaurant | IsAdminRole]

    def destroy(self, request, *args, **kwargs):
        self.get_object().delete()
        return success_response(message='Category deleted.')


class PublicFoodListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = FoodItemSerializer

    def get_queryset(self):
        qs = FoodItem.objects.filter(
            is_available=True,
            restaurant__approval_status='APPROVED',
            restaurant__is_active=True,
        ).select_related('restaurant', 'category')
        search = self.request.query_params.get('search')
        category = self.request.query_params.get('category')
        food_type = self.request.query_params.get('food_type')
        restaurant_id = self.request.query_params.get('restaurant')
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(description__icontains=search) | Q(category__name__icontains=search))
        if category:
            qs = qs.filter(category__name__icontains=category)
        if food_type:
            qs = qs.filter(food_type=food_type)
        if restaurant_id:
            qs = qs.filter(restaurant_id=restaurant_id)
        return qs

    def list(self, request, *args, **kwargs):
        return success_response(data=self.get_serializer(self.get_queryset(), many=True).data)


class PublicFoodDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        food = get_object_or_404(FoodItem.objects.select_related('restaurant', 'category'), id=pk)
        is_owner = (
            request.user.is_authenticated
            and request.user.role == 'RESTAURANT'
            and getattr(getattr(request.user, 'restaurant_profile', None), 'restaurant', None) == food.restaurant
        )
        is_admin = request.user.is_authenticated and (request.user.role == 'ADMIN' or request.user.is_superuser)
        if not (is_owner or is_admin):
            if food.restaurant.approval_status != 'APPROVED' or not food.restaurant.is_active:
                return get_object_or_404(FoodItem, id=-1)
        return success_response(data=FoodItemSerializer(food).data)

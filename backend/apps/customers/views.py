from rest_framework.views import APIView
from rest_framework import generics, status
from django.shortcuts import get_object_or_404
from common.permissions import IsCustomer
from common.responses import success_response, error_response
from apps.restaurants.models import Restaurant
from apps.restaurants.serializers import RestaurantListSerializer
from apps.foods.models import FoodItem, FoodCategory
from apps.foods.serializers import FoodItemSerializer, FoodCategorySerializer
from apps.coupons.models import Coupon
from apps.coupons.serializers import CouponSerializer
from apps.orders.models import Order
from apps.orders.serializers import OrderSerializer
from .models import CustomerAddress, CustomerFavorite
from .serializers import CustomerProfileSerializer, CustomerAddressSerializer
from .services import set_default_address, toggle_favorite_food


class CustomerDashboardView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request):
        restaurants = Restaurant.objects.filter(approval_status='APPROVED', is_active=True)[:6]
        categories = FoodCategory.objects.filter(is_active=True)[:8]
        dishes = FoodItem.objects.filter(is_available=True, restaurant__approval_status='APPROVED')[:8]
        offers = Coupon.objects.filter(is_active=True)[:4]
        return success_response(
            data={
                'featured_restaurants': RestaurantListSerializer(restaurants, many=True).data,
                'categories': FoodCategorySerializer(categories, many=True).data,
                'recommended_dishes': FoodItemSerializer(dishes, many=True).data,
                'offers': CouponSerializer(offers, many=True).data,
            }
        )


class CustomerProfileView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request):
        return success_response(data=CustomerProfileSerializer(request.user.customer_profile).data)

    def patch(self, request):
        serializer = CustomerProfileSerializer(request.user.customer_profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=serializer.data, message='Customer profile updated.')


class CustomerAddressListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsCustomer]
    serializer_class = CustomerAddressSerializer

    def get_queryset(self):
        return CustomerAddress.objects.filter(customer=self.request.user.customer_profile).order_by('-is_default', '-created_at')

    def list(self, request, *args, **kwargs):
        serializer = self.get_serializer(self.get_queryset(), many=True)
        return success_response(data=serializer.data)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        profile = request.user.customer_profile
        is_first = not CustomerAddress.objects.filter(customer=profile).exists()
        addr = serializer.save(customer=profile, is_default=is_first or serializer.validated_data.get('is_default', False))
        if addr.is_default:
            set_default_address(profile, addr.id)
        return success_response(data=CustomerAddressSerializer(addr).data, message='Address added.', status_code=status.HTTP_201_CREATED)


class CustomerAddressDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsCustomer]
    serializer_class = CustomerAddressSerializer

    def get_queryset(self):
        return CustomerAddress.objects.filter(customer=self.request.user.customer_profile)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', True)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=serializer.data, message='Address updated.')

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.soft_delete()
        return success_response(message='Address deleted.')


class CustomerSetDefaultAddressView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request, pk):
        addr = set_default_address(request.user.customer_profile, pk)
        return success_response(data=CustomerAddressSerializer(addr).data, message='Default address updated.')


class CustomerFavoriteListView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request):
        favs = CustomerFavorite.objects.filter(customer=request.user.customer_profile).select_related('food_item')
        foods = [f.food_item for f in favs]
        return success_response(data=FoodItemSerializer(foods, many=True).data)


class CustomerFavoriteToggleView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request):
        food_id = request.data.get('food_id')
        if not food_id:
            return error_response(message='food_id is required.')
        food = get_object_or_404(FoodItem, id=food_id)
        added = toggle_favorite_food(request.user.customer_profile, food)
        return success_response(data={'is_favorite': added}, message='Favorites updated.')


class CustomerOrderHistoryView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request):
        orders = Order.objects.filter(customer=request.user.customer_profile).order_by('-created_at')
        return success_response(data=OrderSerializer(orders, many=True).data)

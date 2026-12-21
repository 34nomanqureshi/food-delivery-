from decimal import Decimal
from django.db.models import Sum, Q
from django.utils import timezone
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from common.permissions import IsRestaurant, IsApprovedRestaurant
from common.responses import success_response, error_response
from apps.foods.models import FoodItem
from apps.foods.serializers import FoodItemSerializer
from apps.orders.models import Order
from apps.orders.serializers import OrderSerializer
from apps.orders.services import transition_order_status
from apps.settlements.models import RestaurantSettlement
from .models import Restaurant
from .serializers import (
    RestaurantListSerializer,
    RestaurantOwnerUpdateSerializer,
    RestaurantDocumentSerializer,
)


class PublicRestaurantListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = RestaurantListSerializer

    def get_queryset(self):
        qs = (
            Restaurant.objects.filter(approval_status='APPROVED', is_active=True)
            .select_related('owner')
            .prefetch_related('cuisines')
        )
        city = self.request.query_params.get('city')
        search = self.request.query_params.get('search')
        category = self.request.query_params.get('category')
        if city:
            qs = qs.filter(city__icontains=city)
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(cuisines__name__icontains=search)).distinct()
        if category:
            qs = qs.filter(foods__category__name__icontains=category).distinct()
        return qs

    def list(self, request, *args, **kwargs):
        return success_response(data=self.get_serializer(self.get_queryset(), many=True).data)


class PublicRestaurantDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, slug_or_id):
        if str(slug_or_id).isdigit():
            restaurant = get_object_or_404(Restaurant, id=int(slug_or_id), approval_status='APPROVED', is_active=True)
        else:
            restaurant = get_object_or_404(Restaurant, slug=slug_or_id, approval_status='APPROVED', is_active=True)
        data = RestaurantListSerializer(restaurant).data
        menu_items = FoodItem.objects.filter(restaurant=restaurant, is_deleted=False)
        data['menu'] = FoodItemSerializer(menu_items, many=True).data
        return success_response(data=data)


class RestaurantOwnerDashboardView(APIView):
    permission_classes = [IsRestaurant]

    def get(self, request):
        restaurant = request.user.restaurant_profile.restaurant
        orders = Order.objects.filter(restaurant=restaurant)
        today = timezone.localdate()
        total_sales = orders.filter(status='DELIVERED').aggregate(total=Sum('total_amount'))['total'] or Decimal('0.00')
        return success_response(
            data={
                'total_orders': orders.count(),
                'today_orders': orders.filter(created_at__date=today).count(),
                'pending_orders': orders.filter(status__in=['PENDING', 'CONFIRMED', 'PREPARING']).count(),
                'completed_orders': orders.filter(status='DELIVERED').count(),
                'cancelled_orders': orders.filter(status__in=['CANCELLED', 'REJECTED']).count(),
                'total_sales': float(total_sales),
                'monthly_revenue': [],
                'recent_orders': OrderSerializer(orders.order_by('-created_at')[:5], many=True).data,
            }
        )


class RestaurantOwnerProfileView(APIView):
    permission_classes = [IsRestaurant]

    def get(self, request):
        restaurant = request.user.restaurant_profile.restaurant
        return success_response(data=RestaurantListSerializer(restaurant).data)

    def patch(self, request):
        restaurant = request.user.restaurant_profile.restaurant
        serializer = RestaurantOwnerUpdateSerializer(restaurant, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=RestaurantListSerializer(restaurant).data, message='Restaurant profile updated.')


class RestaurantOwnerOrderListView(APIView):
    permission_classes = [IsRestaurant]

    def get(self, request):
        restaurant = request.user.restaurant_profile.restaurant
        orders = Order.objects.filter(restaurant=restaurant).order_by('-created_at')
        return success_response(data=OrderSerializer(orders, many=True).data)


class RestaurantOrderActionView(APIView):
    permission_classes = [IsApprovedRestaurant]

    ACTION_MAP = {
        'accept': Order.Status.CONFIRMED,
        'reject': Order.Status.REJECTED,
        'prepare': Order.Status.PREPARING,
        'ready': Order.Status.READY_FOR_PICKUP,
    }

    def post(self, request, pk, action):
        target_status = self.ACTION_MAP.get(action)
        if not target_status:
            return error_response(message='Invalid order action.', status_code=status.HTTP_400_BAD_REQUEST)
        restaurant = request.user.restaurant_profile.restaurant
        order = get_object_or_404(Order, id=pk, restaurant=restaurant)
        updated, err = transition_order_status(
            order,
            target_status,
            actor=request.user,
            notes=request.data.get('reason', ''),
        )
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        return success_response(data=OrderSerializer(updated).data, message=f'Order updated to {target_status}.')


class RestaurantOwnerFoodListCreateView(APIView):
    permission_classes = [IsRestaurant]

    def get(self, request):
        restaurant = request.user.restaurant_profile.restaurant
        foods = FoodItem.objects.filter(restaurant=restaurant)
        return success_response(data=FoodItemSerializer(foods, many=True).data)

    def post(self, request):
        restaurant = request.user.restaurant_profile.restaurant
        serializer = FoodItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        food = serializer.save(restaurant=restaurant)
        return success_response(data=FoodItemSerializer(food).data, message='Food item created.', status_code=status.HTTP_201_CREATED)


class RestaurantOwnerFoodDetailView(APIView):
    permission_classes = [IsRestaurant]

    def patch(self, request, pk):
        restaurant = request.user.restaurant_profile.restaurant
        food = get_object_or_404(FoodItem, id=pk, restaurant=restaurant)
        serializer = FoodItemSerializer(food, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=serializer.data, message='Food item updated.')

    def delete(self, request, pk):
        restaurant = request.user.restaurant_profile.restaurant
        food = get_object_or_404(FoodItem, id=pk, restaurant=restaurant)
        food.soft_delete()
        return success_response(message='Food item deleted.')


class RestaurantOwnerEarningsView(APIView):
    permission_classes = [IsRestaurant]

    def get(self, request):
        restaurant = request.user.restaurant_profile.restaurant
        delivered = Order.objects.filter(restaurant=restaurant, status='DELIVERED')
        total_sales = delivered.aggregate(total=Sum('subtotal'))['total'] or Decimal('0.00')
        commission = (total_sales * restaurant.commission_percentage / Decimal('100.00')).quantize(Decimal('0.01'))
        net_earnings = total_sales - commission
        settlements = RestaurantSettlement.objects.filter(restaurant=restaurant).values('id', 'period', 'amount', 'settled_at', 'status')
        return success_response(
            data={
                'total_sales': float(total_sales),
                'commission': float(commission),
                'net_earnings': float(net_earnings),
                'settlements': list(settlements),
            }
        )


class RestaurantDocumentUploadView(APIView):
    permission_classes = [IsRestaurant]

    def post(self, request):
        restaurant = request.user.restaurant_profile.restaurant
        serializer = RestaurantDocumentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        doc = serializer.save(restaurant=restaurant)
        return success_response(data=RestaurantDocumentSerializer(doc).data, message='Document uploaded.', status_code=status.HTTP_201_CREATED)

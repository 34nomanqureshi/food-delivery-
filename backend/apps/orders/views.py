from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework import status
from common.permissions import IsCustomer
from common.responses import success_response, error_response
from apps.carts.services import add_item_to_cart
from .models import Order
from .serializers import CheckoutSerializer, OrderSerializer, OrderStatusHistorySerializer
from .services import create_order_from_checkout, transition_order_status


class CheckoutOrderView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order, err = create_order_from_checkout(request.user.customer_profile, serializer.validated_data)
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        return success_response(data=OrderSerializer(order).data, message='Order created.', status_code=status.HTTP_201_CREATED)


class CustomerOrderListView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request):
        orders = Order.objects.filter(customer=request.user.customer_profile).prefetch_related('items')
        return success_response(data=OrderSerializer(orders, many=True).data)


class CustomerOrderDetailView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request, pk):
        order = get_object_or_404(Order, id=pk, customer=request.user.customer_profile)
        return success_response(data=OrderSerializer(order).data)


class CustomerOrderCancelView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request, pk):
        order = get_object_or_404(Order, id=pk, customer=request.user.customer_profile)
        if order.status not in {Order.Status.PENDING, Order.Status.CONFIRMED}:
            return error_response(message='Order cannot be cancelled once preparation has started.')
        updated, err = transition_order_status(
            order, Order.Status.CANCELLED, actor=request.user, notes=request.data.get('reason', 'Customer requested cancellation')
        )
        if err:
            return error_response(message=err)
        return success_response(data=OrderSerializer(updated).data, message='Order cancelled.')


class CustomerOrderTrackView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request, pk):
        order = get_object_or_404(Order, id=pk, customer=request.user.customer_profile)
        partner_info = None
        if order.delivery_partner:
            partner_info = {
                'name': order.delivery_partner.user.full_name,
                'phone': order.delivery_partner.user.phone,
                'latitude': str(order.delivery_partner.current_latitude) if order.delivery_partner.current_latitude else None,
                'longitude': str(order.delivery_partner.current_longitude) if order.delivery_partner.current_longitude else None,
            }
        # Map backend status to frontend 8-stage timeline key cleanly
        stage_map = {
            'PENDING': 'ORDER_PLACED',
            'CONFIRMED': 'RESTAURANT_ACCEPTED',
            'PREPARING': 'PREPARING',
            'READY_FOR_PICKUP': 'READY_FOR_PICKUP',
            'DELIVERY_ASSIGNED': 'DELIVERY_ASSIGNED',
            'PICKED_UP': 'PICKED_UP',
            'OUT_FOR_DELIVERY': 'OUT_FOR_DELIVERY',
            'DELIVERED': 'DELIVERED',
        }
        return success_response(
            data={
                'id': order.id,
                'order_number': order.order_number,
                'status': stage_map.get(order.status, order.status),
                'backend_status': order.status,
                'delivery_otp': order.delivery_otp,
                'delivery_partner': partner_info,
                'history': OrderStatusHistorySerializer(order.status_history.all(), many=True).data,
            }
        )


class CustomerReorderView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request, pk):
        order = get_object_or_404(Order, id=pk, customer=request.user.customer_profile)
        for item in order.items.select_related('food_item').all():
            if item.food_item and item.food_item.is_available:
                add_item_to_cart(request.user.customer_profile, item.food_item, item.quantity, clear_existing=True)
        return success_response(message='Previous items added to cart.')

from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework import status
from common.permissions import IsAdminRole
from common.responses import success_response, error_response
from apps.accounts.models import User
from apps.accounts.serializers import UserSerializer
from apps.accounts.services import log_audit
from apps.restaurants.models import Restaurant, Cuisine
from apps.restaurants.serializers import RestaurantListSerializer, CuisineSerializer
from apps.deliveries.models import DeliveryPartnerProfile
from apps.deliveries.serializers import DeliveryPartnerProfileSerializer
from apps.orders.models import Order
from apps.orders.serializers import OrderSerializer
from apps.coupons.models import Coupon
from apps.coupons.serializers import CouponSerializer
from apps.payments.models import PaymentTransaction, Refund
from apps.payments.serializers import PaymentTransactionSerializer, RefundSerializer
from apps.settlements.models import RestaurantSettlement, DeliverySettlement
from apps.reviews.models import Review
from apps.reviews.serializers import ReviewSerializer
from apps.support.models import SupportTicket, PromotionalOffer, SystemSettings
from apps.support.serializers import SupportTicketSerializer, PromotionalOfferSerializer, SystemSettingsSerializer
from .services import get_admin_dashboard_metrics


class AdminDashboardView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        return success_response(data=get_admin_dashboard_metrics())


class AdminCustomerListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        qs = User.objects.filter(role=User.Role.CUSTOMER).order_by('-created_at')
        search = request.query_params.get('search')
        if search:
            qs = qs.filter(full_name__icontains=search) | qs.filter(email__icontains=search)
        return success_response(data=UserSerializer(qs, many=True).data)


class AdminCustomerToggleView(APIView):
    permission_classes = [IsAdminRole]

    def patch(self, request, pk):
        customer_user = get_object_or_404(User, id=pk, role=User.Role.CUSTOMER)
        customer_user.is_active = bool(request.data.get('is_active', not customer_user.is_active))
        customer_user.save(update_fields=['is_active', 'updated_at'])
        log_audit(request.user, 'ADMIN_TOGGLE_CUSTOMER', 'User', customer_user.id, {'is_active': customer_user.is_active})
        return success_response(data=UserSerializer(customer_user).data, message='Customer status updated.')


class AdminRestaurantListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        qs = Restaurant.objects.all().order_by('-created_at')
        status_param = request.query_params.get('status')
        if status_param:
            qs = qs.filter(approval_status__iexact=status_param)
        return success_response(data=RestaurantListSerializer(qs, many=True).data)


class AdminRestaurantApproveView(APIView):
    permission_classes = [IsAdminRole]
    approve = True

    def post(self, request, pk):
        restaurant = get_object_or_404(Restaurant, id=pk)
        restaurant.approval_status = (
            Restaurant.ApprovalStatus.APPROVED if self.approve else Restaurant.ApprovalStatus.REJECTED
        )
        restaurant.save(update_fields=['approval_status', 'updated_at'])
        log_audit(request.user, f'RESTAURANT_{restaurant.approval_status}', 'Restaurant', restaurant.id)
        return success_response(
            data=RestaurantListSerializer(restaurant).data,
            message=f'Restaurant {restaurant.approval_status.lower()}.',
        )


class AdminRestaurantUpdateView(APIView):
    permission_classes = [IsAdminRole]

    def patch(self, request, pk):
        restaurant = get_object_or_404(Restaurant, id=pk)
        if 'commission_percentage' in request.data:
            restaurant.commission_percentage = request.data['commission_percentage']
        if 'is_active' in request.data:
            restaurant.is_active = bool(request.data['is_active'])
        restaurant.save()
        return success_response(data=RestaurantListSerializer(restaurant).data, message='Restaurant updated.')


class AdminDeliveryListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        qs = DeliveryPartnerProfile.objects.select_related('user').order_by('-created_at')
        status_param = request.query_params.get('status')
        if status_param:
            qs = qs.filter(verification_status__iexact=status_param)
        return success_response(data=DeliveryPartnerProfileSerializer(qs, many=True).data)


class AdminDeliveryApproveView(APIView):
    permission_classes = [IsAdminRole]
    approve = True

    def post(self, request, pk):
        partner = get_object_or_404(DeliveryPartnerProfile, id=pk)
        partner.verification_status = (
            DeliveryPartnerProfile.VerificationStatus.APPROVED
            if self.approve
            else DeliveryPartnerProfile.VerificationStatus.REJECTED
        )
        partner.save(update_fields=['verification_status', 'updated_at'])
        log_audit(request.user, f'DELIVERY_{partner.verification_status}', 'DeliveryPartnerProfile', partner.id)
        return success_response(
            data=DeliveryPartnerProfileSerializer(partner).data,
            message=f'Delivery partner {partner.verification_status.lower()}.',
        )


class AdminOrderListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        qs = Order.objects.select_related('restaurant', 'customer__user').prefetch_related('items')
        status_param = request.query_params.get('status')
        if status_param:
            qs = qs.filter(status__iexact=status_param)
        return success_response(data=OrderSerializer(qs, many=True).data)


class AdminOrderDetailView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request, pk):
        order = get_object_or_404(Order, id=pk)
        return success_response(data=OrderSerializer(order).data)


class AdminCuisineListCreateView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        return success_response(data=CuisineSerializer(Cuisine.objects.all(), many=True).data)

    def post(self, request):
        serializer = CuisineSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cuisine = serializer.save()
        return success_response(data=CuisineSerializer(cuisine).data, status_code=status.HTTP_201_CREATED)


class AdminCuisineDeleteView(APIView):
    permission_classes = [IsAdminRole]

    def delete(self, request, pk):
        get_object_or_404(Cuisine, id=pk).delete()
        return success_response(message='Cuisine deleted.')


class AdminCouponListCreateView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        return success_response(data=CouponSerializer(Coupon.objects.all().order_by('-created_at'), many=True).data)

    def post(self, request):
        serializer = CouponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        coupon = serializer.save()
        return success_response(data=CouponSerializer(coupon).data, status_code=status.HTTP_201_CREATED)


class AdminCouponDeleteView(APIView):
    permission_classes = [IsAdminRole]

    def delete(self, request, pk):
        get_object_or_404(Coupon, id=pk).delete()
        return success_response(message='Coupon deleted.')


class AdminOfferListCreateView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        return success_response(data=PromotionalOfferSerializer(PromotionalOffer.objects.all(), many=True).data)

    def post(self, request):
        serializer = PromotionalOfferSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        offer = serializer.save()
        return success_response(data=PromotionalOfferSerializer(offer).data, status_code=status.HTTP_201_CREATED)


class AdminPaymentListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        txns = PaymentTransaction.objects.select_related('payment__order').all()
        return success_response(data=PaymentTransactionSerializer(txns, many=True).data)


class AdminRefundListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        refunds = Refund.objects.select_related('order').all()
        return success_response(data=RefundSerializer(refunds, many=True).data)


class AdminRefundActionView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk, action):
        refund = get_object_or_404(Refund, id=pk)
        if action == 'approve':
            refund.status = Refund.Status.APPROVED
            refund.payment.status = 'REFUNDED'
            refund.payment.save(update_fields=['status', 'updated_at'])
        elif action == 'reject':
            refund.status = Refund.Status.REJECTED
        else:
            return error_response(message='Invalid refund action.')
        refund.save(update_fields=['status', 'updated_at'])
        return success_response(data=RefundSerializer(refund).data, message=f'Refund {action}ed.')


class AdminSettlementListView(APIView):
    permission_classes = [IsAdminRole]
    settlement_type = 'restaurants'

    def get(self, request):
        if self.settlement_type == 'restaurants':
            rows = [
                {
                    'id': s.id,
                    'recipient_name': s.restaurant.name,
                    'amount': float(s.amount),
                    'status': s.status,
                    'settled_at': s.settled_at,
                }
                for s in RestaurantSettlement.objects.select_related('restaurant').all()
            ]
        else:
            rows = [
                {
                    'id': s.id,
                    'recipient_name': s.delivery_partner.user.full_name,
                    'amount': float(s.amount),
                    'status': s.status,
                    'settled_at': s.settled_at,
                }
                for s in DeliverySettlement.objects.select_related('delivery_partner__user').all()
            ]
        return success_response(data=rows)


class AdminSettlementSettleView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, settlement_type, pk):
        if settlement_type == 'restaurants':
            obj = get_object_or_404(RestaurantSettlement, id=pk)
        else:
            obj = get_object_or_404(DeliverySettlement, id=pk)
        obj.status = 'completed'
        obj.settled_at = timezone.now()
        obj.save(update_fields=['status', 'settled_at', 'updated_at'])
        return success_response(message='Settlement completed.')


class AdminReviewListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        reviews = Review.objects.select_related('customer__user', 'restaurant').all()
        return success_response(data=ReviewSerializer(reviews, many=True).data)


class AdminReviewModerateView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk, action):
        review = get_object_or_404(Review, id=pk)
        review.is_visible = action != 'hide'
        review.save(update_fields=['is_visible', 'updated_at'])
        return success_response(message='Review visibility updated.')


class AdminSupportTicketListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        tickets = SupportTicket.objects.select_related('user').all()
        return success_response(data=SupportTicketSerializer(tickets, many=True).data)


class AdminSupportResolveView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk):
        ticket = get_object_or_404(SupportTicket, id=pk)
        ticket.status = SupportTicket.Status.RESOLVED
        ticket.admin_reply = request.data.get('reply', 'Resolved')
        ticket.save(update_fields=['status', 'admin_reply', 'updated_at'])
        return success_response(data=SupportTicketSerializer(ticket).data, message='Ticket resolved.')


class AdminSystemSettingsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        obj, _ = SystemSettings.objects.get_or_create(id=1)
        return success_response(data=SystemSettingsSerializer(obj).data)

    def patch(self, request):
        obj, _ = SystemSettings.objects.get_or_create(id=1)
        serializer = SystemSettingsSerializer(obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=serializer.data, message='System settings updated.')

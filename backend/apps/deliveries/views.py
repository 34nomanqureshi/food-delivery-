from decimal import Decimal
from django.db.models import Sum
from django.utils import timezone
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework import status
from common.permissions import IsDeliveryPartner, IsVerifiedDeliveryPartner
from common.responses import success_response, error_response
from apps.settlements.models import DeliverySettlement
from .models import DeliveryAssignment
from .serializers import DeliveryPartnerProfileSerializer, DeliveryAssignmentSerializer
from .services import (
    ACTIVE_DELIVERY_STATUSES,
    respond_to_assignment,
    advance_delivery_step,
    update_partner_location,
)


class DeliveryDashboardView(APIView):
    permission_classes = [IsDeliveryPartner]

    def get(self, request):
        profile = request.user.delivery_profile
        today = timezone.localdate()
        completed_today = DeliveryAssignment.objects.filter(
            delivery_partner=profile, status=DeliveryAssignment.Status.COMPLETED, updated_at__date=today
        )
        today_earnings = completed_today.aggregate(total=Sum('delivery_fee_earning'))['total'] or Decimal('0.00')
        pending_count = DeliveryAssignment.objects.filter(
            delivery_partner=profile, status__in=ACTIVE_DELIVERY_STATUSES
        ).count()
        return success_response(
            data={
                'is_online': profile.is_online,
                'verification_status': profile.verification_status,
                'total_deliveries': profile.total_deliveries,
                'today_deliveries': completed_today.count(),
                'pending_deliveries': pending_count,
                'completed_deliveries': profile.total_deliveries,
                'today_earnings': float(today_earnings),
                'total_earnings': float(profile.total_earnings),
            }
        )


class DeliveryAvailabilityView(APIView):
    permission_classes = [IsVerifiedDeliveryPartner]

    def post(self, request):
        profile = request.user.delivery_profile
        profile.is_online = bool(request.data.get('is_online', not profile.is_online))
        profile.save(update_fields=['is_online', 'updated_at'])
        return success_response(data={'is_online': profile.is_online}, message='Availability updated.')


class DeliveryLocationUpdateView(APIView):
    permission_classes = [IsDeliveryPartner]

    def post(self, request):
        lat = request.data.get('latitude')
        lng = request.data.get('longitude')
        if lat is None or lng is None:
            return error_response(message='latitude and longitude are required.')
        update_partner_location(request.user.delivery_profile, lat, lng)
        return success_response(message='Location synced.')


class DeliveryAvailableRequestsView(APIView):
    permission_classes = [IsVerifiedDeliveryPartner]

    def get(self, request):
        qs = DeliveryAssignment.objects.filter(
            delivery_partner=request.user.delivery_profile, status=DeliveryAssignment.Status.OFFERED
        ).select_related('order', 'order__restaurant', 'order__customer__user')
        return success_response(data=DeliveryAssignmentSerializer(qs, many=True).data)


class DeliveryAssignedListView(APIView):
    permission_classes = [IsDeliveryPartner]

    def get(self, request):
        qs = DeliveryAssignment.objects.filter(
            delivery_partner=request.user.delivery_profile, status__in=ACTIVE_DELIVERY_STATUSES
        ).select_related('order', 'order__restaurant', 'order__customer__user')
        return success_response(data=DeliveryAssignmentSerializer(qs, many=True).data)


class DeliveryAssignmentDetailView(APIView):
    permission_classes = [IsDeliveryPartner]

    def get(self, request, pk):
        assignment = get_object_or_404(
            DeliveryAssignment, id=pk, delivery_partner=request.user.delivery_profile
        )
        return success_response(data=DeliveryAssignmentSerializer(assignment).data)


class DeliveryAssignmentRespondView(APIView):
    permission_classes = [IsVerifiedDeliveryPartner]

    def post(self, request, pk, action):
        assignment, err = respond_to_assignment(
            request.user.delivery_profile, pk, action, reason=request.data.get('reason', '')
        )
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        return success_response(data=DeliveryAssignmentSerializer(assignment).data, message=f'Assignment {action}ed.')


class DeliveryStepActionView(APIView):
    permission_classes = [IsVerifiedDeliveryPartner]
    step = ''

    def post(self, request, pk):
        get_object_or_404(DeliveryAssignment, id=pk, delivery_partner=request.user.delivery_profile)
        assignment, err = advance_delivery_step(
            request.user.delivery_profile, pk, self.step, otp=request.data.get('otp')
        )
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        return success_response(data=DeliveryAssignmentSerializer(assignment).data, message='Delivery status updated.')


class DeliveryHistoryView(APIView):
    permission_classes = [IsDeliveryPartner]

    def get(self, request):
        qs = DeliveryAssignment.objects.filter(
            delivery_partner=request.user.delivery_profile, status=DeliveryAssignment.Status.COMPLETED
        ).select_related('order', 'order__restaurant', 'order__customer__user')
        return success_response(data=DeliveryAssignmentSerializer(qs, many=True).data)


class DeliveryEarningsView(APIView):
    permission_classes = [IsDeliveryPartner]

    def get(self, request):
        profile = request.user.delivery_profile
        incentives = (
            DeliveryAssignment.objects.filter(
                delivery_partner=profile, status=DeliveryAssignment.Status.COMPLETED
            ).aggregate(total=Sum('incentive_amount'))['total']
            or Decimal('0.00')
        )
        payouts = DeliverySettlement.objects.filter(delivery_partner=profile).values('id', 'amount', 'settled_at', 'status')
        return success_response(
            data={
                'total_earnings': float(profile.total_earnings),
                'incentives': float(incentives),
                'available_payout': float(profile.total_earnings),
                'payouts': list(payouts),
            }
        )


class DeliveryProfileView(APIView):
    permission_classes = [IsDeliveryPartner]

    def get(self, request):
        return success_response(data=DeliveryPartnerProfileSerializer(request.user.delivery_profile).data)

    def patch(self, request):
        serializer = DeliveryPartnerProfileSerializer(request.user.delivery_profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=serializer.data, message='Delivery profile updated.')

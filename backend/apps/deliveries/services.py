from decimal import Decimal
from django.db import transaction
from django.db.models import F
from common.utilities import haversine_km
from apps.accounts.models import User
from apps.orders.models import Order
from apps.notifications.services import notify_user, broadcast_order_event
from .models import DeliveryPartnerProfile, DeliveryAssignment, DeliveryStatusHistory, DeliveryLocation


ACTIVE_DELIVERY_STATUSES = [
    DeliveryAssignment.Status.ACCEPTED,
    DeliveryAssignment.Status.PICKED_UP,
    DeliveryAssignment.Status.OUT_FOR_DELIVERY,
]


@transaction.atomic
def register_delivery_partner(validated_data):
    user = User.objects.create_user(
        email=validated_data['email'],
        password=validated_data['password'],
        full_name=validated_data['full_name'],
        phone=validated_data.get('phone', ''),
        role=User.Role.DELIVERY_PARTNER,
    )
    profile = DeliveryPartnerProfile.objects.create(
        user=user,
        city=validated_data['city'],
        vehicle_type=validated_data.get('vehicle_type', DeliveryPartnerProfile.VehicleType.BIKE),
        vehicle_number=validated_data['vehicle_number'],
        driving_license=validated_data['driving_license'],
        verification_status=DeliveryPartnerProfile.VerificationStatus.PENDING,
    )
    return user, profile


def find_eligible_partner_for_order(order):
    rejected_partner_ids = DeliveryAssignment.objects.filter(
        order=order, status=DeliveryAssignment.Status.REJECTED
    ).values_list('delivery_partner_id', flat=True)

    busy_partner_ids = DeliveryAssignment.objects.filter(
        status__in=ACTIVE_DELIVERY_STATUSES
    ).values_list('delivery_partner_id', flat=True)

    candidates = (
        DeliveryPartnerProfile.objects.filter(
            verification_status=DeliveryPartnerProfile.VerificationStatus.APPROVED,
            is_active=True,
            is_online=True,
            city__iexact=order.restaurant.city,
        )
        .exclude(id__in=rejected_partner_ids)
        .exclude(id__in=busy_partner_ids)
    )

    if not candidates.exists():
        return None

    r_lat = order.restaurant.latitude
    r_lng = order.restaurant.longitude
    sorted_candidates = sorted(
        candidates,
        key=lambda p: haversine_km(r_lat, r_lng, p.current_latitude, p.current_longitude),
    )
    return sorted_candidates[0]


@transaction.atomic
def auto_dispatch_delivery_for_order(order):
    if order.delivery_partner_id is not None:
        return None
    existing_offer = DeliveryAssignment.objects.filter(
        order=order, status=DeliveryAssignment.Status.OFFERED
    ).first()
    if existing_offer:
        return existing_offer

    partner = find_eligible_partner_for_order(order)
    if not partner:
        return None

    assignment = DeliveryAssignment.objects.create(
        order=order,
        delivery_partner=partner,
        status=DeliveryAssignment.Status.OFFERED,
        delivery_fee_earning=max(Decimal('40.00'), order.delivery_fee),
    )
    DeliveryStatusHistory.objects.create(
        assignment=assignment, status=DeliveryAssignment.Status.OFFERED, notes='Dispatched to nearby partner'
    )
    notify_user(
        partner.user,
        'New Delivery Request',
        f'Order #{order.order_number} from {order.restaurant.name} is ready for pickup.',
    )
    return assignment


@transaction.atomic
def respond_to_assignment(partner_profile, assignment_id, action, reason=''):
    assignment = DeliveryAssignment.objects.select_for_update().filter(
        id=assignment_id, delivery_partner=partner_profile
    ).first()
    if not assignment:
        return None, 'Delivery assignment not found.'
    if assignment.status != DeliveryAssignment.Status.OFFERED:
        return None, 'This delivery request is no longer available.'

    order = Order.objects.select_for_update().get(id=assignment.order_id)

    if action == 'reject':
        assignment.status = DeliveryAssignment.Status.REJECTED
        assignment.rejection_reason = reason
        assignment.save(update_fields=['status', 'rejection_reason', 'updated_at'])
        DeliveryStatusHistory.objects.create(
            assignment=assignment, status=DeliveryAssignment.Status.REJECTED, notes=reason or 'Rejected by partner'
        )
        auto_dispatch_delivery_for_order(order)
        return assignment, None

    if action != 'accept':
        return None, 'Invalid assignment action.'

    # Prevent multiple conflicting active deliveries for the same partner
    has_active = DeliveryAssignment.objects.filter(
        delivery_partner=partner_profile, status__in=ACTIVE_DELIVERY_STATUSES
    ).exists()
    if has_active:
        return None, 'You already have an active delivery in progress.'

    # Prevent race condition: ensure order is not already assigned
    if order.delivery_partner_id is not None:
        return None, 'Order has already been accepted by another delivery partner.'

    from apps.orders.services import transition_order_status

    assignment.status = DeliveryAssignment.Status.ACCEPTED
    assignment.save(update_fields=['status', 'updated_at'])
    DeliveryAssignment.objects.filter(
        order=order, status=DeliveryAssignment.Status.OFFERED
    ).exclude(id=assignment.id).update(status=DeliveryAssignment.Status.CANCELLED)

    order.delivery_partner = partner_profile
    order.save(update_fields=['delivery_partner', 'updated_at'])
    transition_order_status(order, Order.Status.DELIVERY_ASSIGNED, actor=partner_profile.user, notes='Partner accepted delivery')
    DeliveryStatusHistory.objects.create(assignment=assignment, status=DeliveryAssignment.Status.ACCEPTED)
    return assignment, None


@transaction.atomic
def advance_delivery_step(partner_profile, assignment_id, step, otp=None):
    assignment = DeliveryAssignment.objects.select_for_update().filter(
        id=assignment_id, delivery_partner=partner_profile
    ).first()
    if not assignment:
        return None, 'Assigned delivery not found.'

    order = Order.objects.select_for_update().get(id=assignment.order_id)
    from apps.orders.services import transition_order_status

    if step == 'pickup':
        if assignment.status != DeliveryAssignment.Status.ACCEPTED:
            return None, 'Order must be accepted before confirming pickup.'
        assignment.status = DeliveryAssignment.Status.PICKED_UP
        assignment.save(update_fields=['status', 'updated_at'])
        transition_order_status(order, Order.Status.PICKED_UP, actor=partner_profile.user, notes='Picked up from restaurant')
    elif step == 'out_for_delivery':
        if assignment.status != DeliveryAssignment.Status.PICKED_UP:
            return None, 'Confirm restaurant pickup first.'
        assignment.status = DeliveryAssignment.Status.OUT_FOR_DELIVERY
        assignment.save(update_fields=['status', 'updated_at'])
        transition_order_status(order, Order.Status.OUT_FOR_DELIVERY, actor=partner_profile.user, notes='Out for delivery')
    elif step == 'complete':
        if assignment.status not in {DeliveryAssignment.Status.PICKED_UP, DeliveryAssignment.Status.OUT_FOR_DELIVERY}:
            return None, 'Order is not out for delivery yet.'
        if not otp or str(otp).strip() != str(order.delivery_otp):
            return None, 'Invalid delivery OTP.'
        if assignment.status == DeliveryAssignment.Status.PICKED_UP:
            transition_order_status(order, Order.Status.OUT_FOR_DELIVERY, actor=partner_profile.user)
        assignment.status = DeliveryAssignment.Status.COMPLETED
        assignment.save(update_fields=['status', 'updated_at'])
        transition_order_status(order, Order.Status.DELIVERED, actor=partner_profile.user, notes='OTP verified and delivered')

        if order.payment_method == Order.PaymentMethod.COD:
            order.payment_status = Order.PaymentStatus.SUCCESS
            order.save(update_fields=['payment_status', 'updated_at'])

        earning = assignment.delivery_fee_earning + assignment.incentive_amount
        DeliveryPartnerProfile.objects.filter(id=partner_profile.id).update(
            total_deliveries=F('total_deliveries') + 1,
            total_earnings=F('total_earnings') + earning,
        )
        from apps.settlements.services import record_order_financials
        record_order_financials(order, assignment)
    else:
        return None, 'Invalid delivery step.'

    DeliveryStatusHistory.objects.create(assignment=assignment, status=assignment.status)
    return assignment, None


def update_partner_location(partner_profile, latitude, longitude):
    partner_profile.current_latitude = latitude
    partner_profile.current_longitude = longitude
    partner_profile.save(update_fields=['current_latitude', 'current_longitude', 'updated_at'])

    active = DeliveryAssignment.objects.filter(
        delivery_partner=partner_profile, status__in=ACTIVE_DELIVERY_STATUSES
    ).select_related('order').first()
    DeliveryLocation.objects.create(
        delivery_partner=partner_profile,
        order=active.order if active else None,
        latitude=latitude,
        longitude=longitude,
    )
    if active:
        broadcast_order_event(
            active.order,
            'DELIVERY_LOCATION_UPDATED',
            extra={'latitude': str(latitude), 'longitude': str(longitude)},
        )
    return partner_profile

from datetime import timedelta
from django.db import transaction
from django.utils import timezone
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from common.utilities import generate_otp
from .models import User, AdminProfile, OTPVerification, AuditLog


ROLE_INPUT_MAP = {
    'customer': User.Role.CUSTOMER,
    'CUSTOMER': User.Role.CUSTOMER,
    'restaurant': User.Role.RESTAURANT,
    'RESTAURANT': User.Role.RESTAURANT,
    'delivery': User.Role.DELIVERY_PARTNER,
    'DELIVERY_PARTNER': User.Role.DELIVERY_PARTNER,
    'admin': User.Role.ADMIN,
    'ADMIN': User.Role.ADMIN,
}


def normalize_role(role_value):
    return ROLE_INPUT_MAP.get(role_value)


def create_otp_for_user(user, purpose, ttl_minutes=15):
    OTPVerification.objects.filter(user=user, purpose=purpose, is_used=False).update(is_used=True)
    return OTPVerification.objects.create(
        user=user,
        purpose=purpose,
        code=generate_otp(6),
        expires_at=timezone.now() + timedelta(minutes=ttl_minutes),
    )


def verify_user_otp(user, purpose, code):
    otp = (
        OTPVerification.objects.filter(
            user=user,
            purpose=purpose,
            code=code,
            is_used=False,
            expires_at__gte=timezone.now(),
        )
        .order_by('-created_at')
        .first()
    )
    if not otp:
        return False
    otp.is_used = True
    otp.save(update_fields=['is_used', 'updated_at'])
    return True


def issue_jwt_for_user(user):
    refresh = RefreshToken.for_user(user)
    refresh['role'] = user.role
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


def authenticate_user(email, password, requested_role=None):
    user = authenticate(username=email, password=password)
    if not user:
        return None, 'Invalid email or password.'
    if not user.is_active:
        return None, 'Account is deactivated. Contact support.'
    if requested_role:
        normalized = normalize_role(requested_role)
        if normalized and user.role != normalized:
            return None, f'Account does not belong to {normalized} portal.'
    return user, None


def log_audit(actor, action, target_type, target_id='', metadata=None, ip_address=None):
    AuditLog.objects.create(
        actor=actor,
        action=action,
        target_type=target_type,
        target_id=str(target_id),
        metadata=metadata or {},
        ip_address=ip_address,
    )


@transaction.atomic
def register_admin_user(email, password, full_name, phone=''):
    user = User.objects.create_user(
        email=email,
        password=password,
        full_name=full_name,
        phone=phone,
        role=User.Role.ADMIN,
        is_staff=True,
    )
    AdminProfile.objects.create(user=user)
    return user

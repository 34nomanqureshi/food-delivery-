from rest_framework.permissions import BasePermission


class IsCustomer(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'CUSTOMER')


class IsRestaurant(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'RESTAURANT')


class IsApprovedRestaurant(BasePermission):
    message = 'Restaurant account must be approved and active.'

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated and request.user.role == 'RESTAURANT'):
            return False
        profile = getattr(request.user, 'restaurant_profile', None)
        restaurant = getattr(profile, 'restaurant', None)
        return bool(restaurant and restaurant.approval_status == 'APPROVED' and restaurant.is_active)


class IsDeliveryPartner(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'DELIVERY_PARTNER')


class IsVerifiedDeliveryPartner(BasePermission):
    message = 'Delivery partner account must be verified and active.'

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated and request.user.role == 'DELIVERY_PARTNER'):
            return False
        profile = getattr(request.user, 'delivery_profile', None)
        return bool(profile and profile.verification_status == 'APPROVED' and profile.is_active)


class IsAdminRole(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.role == 'ADMIN' or request.user.is_superuser)
        )

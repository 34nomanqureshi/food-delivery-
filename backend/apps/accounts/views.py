from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView
from drf_spectacular.utils import extend_schema
from common.responses import success_response, error_response
from apps.customers.services import create_customer_account
from apps.restaurants.serializers import RestaurantRegistrationSerializer
from apps.restaurants.services import register_restaurant_partner
from apps.deliveries.serializers import DeliveryRegistrationSerializer
from apps.deliveries.services import register_delivery_partner
from .models import User, OTPVerification
from .serializers import (
    UserSerializer,
    LoginSerializer,
    CustomerRegistrationSerializer,
    ForgotPasswordSerializer,
    ResetPasswordSerializer,
    ChangePasswordSerializer,
    VerifyOTPSerializer,
)
from .services import (
    authenticate_user,
    issue_jwt_for_user,
    create_otp_for_user,
    verify_user_otp,
    log_audit,
)


class CustomerRegisterView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(request=CustomerRegistrationSerializer)
    def post(self, request):
        serializer = CustomerRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = create_customer_account(serializer.validated_data)
        create_otp_for_user(user, OTPVerification.Purpose.EMAIL_VERIFY)
        return success_response(
            data={'user': UserSerializer(user).data},
            message='Customer registered successfully. Verification OTP sent.',
            status_code=status.HTTP_201_CREATED,
        )


class RestaurantRegisterView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(request=RestaurantRegistrationSerializer)
    def post(self, request):
        serializer = RestaurantRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, restaurant = register_restaurant_partner(serializer.validated_data)
        return success_response(
            data={'user': UserSerializer(user).data, 'restaurant_id': restaurant.id},
            message='Restaurant registered and submitted for admin approval.',
            status_code=status.HTTP_201_CREATED,
        )


class DeliveryRegisterView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(request=DeliveryRegistrationSerializer)
    def post(self, request):
        serializer = DeliveryRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, profile = register_delivery_partner(serializer.validated_data)
        return success_response(
            data={'user': UserSerializer(user).data, 'partner_id': profile.id},
            message='Delivery partner registered and submitted for verification.',
            status_code=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(request=LoginSerializer)
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, err = authenticate_user(
            serializer.validated_data['email'],
            serializer.validated_data['password'],
            serializer.validated_data.get('role'),
        )
        if err:
            return error_response(message=err, status_code=status.HTTP_401_UNAUTHORIZED)

        tokens = issue_jwt_for_user(user)
        log_audit(user, 'USER_LOGIN', 'User', user.id, ip_address=request.META.get('REMOTE_ADDR'))
        return success_response(
            data={
                'access': tokens['access'],
                'refresh': tokens['refresh'],
                'user': UserSerializer(user).data,
            },
            message='Login successful',
        )


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except Exception:
                pass
        return success_response(message='Logged out successfully')


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(request=ForgotPasswordSerializer)
    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(email__iexact=serializer.validated_data['email']).first()
        if user:
            create_otp_for_user(user, OTPVerification.Purpose.PASSWORD_RESET)
        return success_response(message='If an account exists, a password reset OTP has been sent.')


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(request=ResetPasswordSerializer)
    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(email__iexact=serializer.validated_data['email']).first()
        if not user or not verify_user_otp(
            user, OTPVerification.Purpose.PASSWORD_RESET, serializer.validated_data['otp']
        ):
            return error_response(message='Invalid or expired OTP.', status_code=status.HTTP_400_BAD_REQUEST)
        user.set_password(serializer.validated_data['new_password'])
        user.save(update_fields=['password', 'updated_at'])
        return success_response(message='Password reset successful.')


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=ChangePasswordSerializer)
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not request.user.check_password(serializer.validated_data['current_password']):
            return error_response(message='Current password is incorrect.')
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save(update_fields=['password', 'updated_at'])
        return success_response(message='Password updated successfully.')


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(request=VerifyOTPSerializer)
    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(email__iexact=serializer.validated_data['email']).first()
        purpose = serializer.validated_data['purpose']
        if not user or not verify_user_otp(user, purpose, serializer.validated_data['otp']):
            return error_response(message='Invalid or expired verification code.')
        if purpose == OTPVerification.Purpose.EMAIL_VERIFY:
            user.is_email_verified = True
        else:
            user.is_phone_verified = True
        user.save(update_fields=['is_email_verified', 'is_phone_verified', 'updated_at'])
        return success_response(message='Verification successful.')


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return success_response(data=UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=serializer.data, message='Profile updated.')


class CustomTokenRefreshView(TokenRefreshView):
    pass

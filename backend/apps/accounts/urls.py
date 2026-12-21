from django.urls import path
from .views import (
    CustomerRegisterView,
    RestaurantRegisterView,
    DeliveryRegisterView,
    LoginView,
    LogoutView,
    ForgotPasswordView,
    ResetPasswordView,
    ChangePasswordView,
    VerifyOTPView,
    ProfileView,
    CustomTokenRefreshView,
)

urlpatterns = [
    path('register/', CustomerRegisterView.as_view(), name='auth-register'),
    path('register/customer/', CustomerRegisterView.as_view(), name='auth-register-customer'),
    path('register/restaurant/', RestaurantRegisterView.as_view(), name='auth-register-restaurant'),
    path('register/delivery/', DeliveryRegisterView.as_view(), name='auth-register-delivery'),
    path('login/', LoginView.as_view(), name='auth-login'),
    path('token/refresh/', CustomTokenRefreshView.as_view(), name='auth-token-refresh'),
    path('logout/', LogoutView.as_view(), name='auth-logout'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='auth-forgot-password'),
    path('reset-password/', ResetPasswordView.as_view(), name='auth-reset-password'),
    path('change-password/', ChangePasswordView.as_view(), name='auth-change-password'),
    path('verify-otp/', VerifyOTPView.as_view(), name='auth-verify-otp'),
    path('profile/', ProfileView.as_view(), name='auth-profile'),
    path('me/', ProfileView.as_view(), name='auth-me'),
]

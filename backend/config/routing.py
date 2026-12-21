from django.urls import re_path
from apps.notifications.consumers import RoleNotificationConsumer, OrderTrackingConsumer

websocket_urlpatterns = [
    re_path(r'^ws/notifications/(?P<role>\w+)/$', RoleNotificationConsumer.as_asgi()),
    re_path(r'^ws/notifications/$', RoleNotificationConsumer.as_asgi()),
    re_path(r'^ws/orders/(?P<order_id>\d+)/track/$', OrderTrackingConsumer.as_asgi()),
]

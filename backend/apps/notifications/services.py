from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from .models import Notification


def notify_user(user, title, message, event_type='INFO', metadata=None):
    if not user:
        return None
    notif = Notification.objects.create(
        user=user,
        title=title,
        message=message,
        event_type=event_type,
        metadata=metadata or {},
    )
    channel_layer = get_channel_layer()
    if channel_layer:
        try:
            async_to_sync(channel_layer.group_send)(
                f'user_{user.id}',
                {
                    'type': 'send_notification',
                    'payload': {
                        'id': notif.id,
                        'title': notif.title,
                        'message': notif.message,
                        'event_type': notif.event_type,
                        'created_at': notif.created_at.isoformat(),
                    },
                },
            )
        except Exception:
            pass
    return notif


def broadcast_order_event(order, event_name, extra=None):
    channel_layer = get_channel_layer()
    if not channel_layer:
        return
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
    payload = {
        'event': event_name,
        'order_id': order.id,
        'order_number': order.order_number,
        'status': stage_map.get(order.status, order.status),
        'backend_status': order.status,
    }
    if extra:
        payload.update(extra)
    try:
        async_to_sync(channel_layer.group_send)(
            f'order_track_{order.id}',
            {'type': 'order_event', 'payload': payload},
        )
    except Exception:
        pass

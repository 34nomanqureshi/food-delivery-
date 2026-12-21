from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.db import database_sync_to_async
from apps.accounts.services import normalize_role


class RoleNotificationConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        requested_role = self.scope.get('url_route', {}).get('kwargs', {}).get('role')
        if requested_role:
            normalized = normalize_role(requested_role)
            if not normalized or normalized != user.role:
                await self.close(code=4003)
                return

        self.user_group = f'user_{user.id}'
        self.role_group = f'role_{user.role}'
        await self.channel_layer.group_add(self.user_group, self.channel_name)
        await self.channel_layer.group_add(self.role_group, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'user_group'):
            await self.channel_layer.group_discard(self.user_group, self.channel_name)
        if hasattr(self, 'role_group'):
            await self.channel_layer.group_discard(self.role_group, self.channel_name)

    async def send_notification(self, event):
        await self.send_json(event['payload'])


class OrderTrackingConsumer(AsyncJsonWebsocketConsumer):
    @database_sync_to_async
    def has_order_access(self, user, order_id):
        from apps.orders.models import Order
        order = Order.objects.filter(id=order_id).select_related(
            'customer__user', 'restaurant__owner__user', 'delivery_partner__user'
        ).first()
        if not order:
            return False
        if user.role == 'ADMIN' or user.is_superuser:
            return True
        if order.customer.user_id == user.id:
            return True
        if order.restaurant.owner.user_id == user.id:
            return True
        if order.delivery_partner and order.delivery_partner.user_id == user.id:
            return True
        return False

    async def connect(self):
        user = self.scope.get('user')
        order_id = self.scope['url_route']['kwargs']['order_id']
        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return
        allowed = await self.has_order_access(user, order_id)
        if not allowed:
            await self.close(code=4003)
            return
        self.order_group = f'order_track_{order_id}'
        await self.channel_layer.group_add(self.order_group, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'order_group'):
            await self.channel_layer.group_discard(self.order_group, self.channel_name)

    async def order_event(self, event):
        await self.send_json(event['payload'])

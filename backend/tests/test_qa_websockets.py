from decimal import Decimal
import pytest
from channels.testing import WebsocketCommunicator
from channels.db import database_sync_to_async
from config.asgi import application
from apps.accounts.services import issue_jwt_for_user
from apps.customers.services import create_customer_account
from apps.restaurants.services import register_restaurant_partner
from apps.orders.models import Order


@pytest.mark.asyncio
@pytest.mark.django_db(transaction=True)
async def test_websocket_authentication_and_role_isolation():
    c1 = await database_sync_to_async(create_customer_account)({
        'full_name': 'WS C1', 'email': 'wsc1@ex.com', 'phone': '9700000001', 'password': 'StrongPassword1!'
    })
    c2 = await database_sync_to_async(create_customer_account)({
        'full_name': 'WS C2', 'email': 'wsc2@ex.com', 'phone': '9700000002', 'password': 'StrongPassword1!'
    })
    _, rest = await database_sync_to_async(register_restaurant_partner)({
        'owner_name': 'WS R', 'restaurant_name': 'WS Kitchen', 'email': 'wsr@ex.com', 'phone': '9700000003',
        'city': 'Bengaluru', 'address': 'Addr', 'fssai_license': 'F9', 'password': 'StrongPassword1!'
    })
    order_c1 = await database_sync_to_async(Order.objects.create)(
        order_number='CD-WS-1', customer=c1.customer_profile, restaurant=rest,
        subtotal=Decimal('100.00'), total_amount=Decimal('105.00')
    )

    c1_token = (await database_sync_to_async(issue_jwt_for_user)(c1))['access']
    c2_token = (await database_sync_to_async(issue_jwt_for_user)(c2))['access']

    # 1. Unauthenticated connection must be rejected
    anon_comm = WebsocketCommunicator(application, '/ws/notifications/customer/')
    connected, _ = await anon_comm.connect()
    assert not connected

    # 2. Customer must be blocked from Admin notification group
    wrong_role_comm = WebsocketCommunicator(application, f'/ws/notifications/admin/?token={c1_token}')
    connected, _ = await wrong_role_comm.connect()
    assert not connected

    # 3. Customer 2 must be blocked from tracking Customer 1's order
    idor_track_comm = WebsocketCommunicator(application, f'/ws/orders/{order_c1.id}/track/?token={c2_token}')
    connected, _ = await idor_track_comm.connect()
    assert not connected

    # 4. Customer 1 connects cleanly to their own notification & order tracking channels
    cust_notif_comm = WebsocketCommunicator(application, f'/ws/notifications/customer/?token={c1_token}')
    ok_notif, _ = await cust_notif_comm.connect()
    assert ok_notif
    await cust_notif_comm.disconnect()

    cust_track_comm = WebsocketCommunicator(application, f'/ws/orders/{order_c1.id}/track/?token={c1_token}')
    ok_track, _ = await cust_track_comm.connect()
    assert ok_track
    await cust_track_comm.disconnect()

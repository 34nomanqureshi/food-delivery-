import hmac
import hashlib
import json
from django.conf import settings
from django.db import transaction
from apps.orders.models import Order
from .models import Payment, PaymentTransaction, Refund


def _get_razorpay_client():
    if not (settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET):
        return None
    import razorpay
    return razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))


@transaction.atomic
def initiate_razorpay_order(order):
    client = _get_razorpay_client()
    if not client:
        return None, 'Razorpay credentials are not configured on the backend.'

    payment, _ = Payment.objects.get_or_create(
        order=order,
        defaults={
            'payment_method': Order.PaymentMethod.RAZORPAY,
            'amount': order.total_amount,
            'status': Payment.Status.PENDING,
        },
    )
    if payment.status == Payment.Status.SUCCESS:
        return None, 'This order has already been paid.'

    if not payment.razorpay_order_id:
        amount_paise = int(order.total_amount * 100)
        rzp_order = client.order.create(
            {
                'amount': amount_paise,
                'currency': 'INR',
                'receipt': order.order_number,
                'payment_capture': 1,
            }
        )
        payment.razorpay_order_id = rzp_order['id']
        payment.status = Payment.Status.PROCESSING
        payment.save(update_fields=['razorpay_order_id', 'status', 'updated_at'])

        PaymentTransaction.objects.create(
            payment=payment,
            gateway_event='razorpay.order.created',
            gateway_reference=rzp_order['id'],
            amount=order.total_amount,
            status=Payment.Status.PROCESSING,
            raw_payload={'razorpay_order_id': rzp_order['id']},
        )

    return {
        'razorpay_order_id': payment.razorpay_order_id,
        'amount': int(order.total_amount * 100),
        'currency': payment.currency,
        'key_id': settings.RAZORPAY_KEY_ID,
    }, None


@transaction.atomic
def verify_razorpay_payment(order, razorpay_order_id, razorpay_payment_id, razorpay_signature):
    client = _get_razorpay_client()
    if not client:
        return None, 'Razorpay credentials are not configured on the backend.'

    payment = Payment.objects.select_for_update().filter(order=order, razorpay_order_id=razorpay_order_id).first()
    if not payment:
        return None, 'Payment order record not found.'

    if payment.status == Payment.Status.SUCCESS and payment.razorpay_payment_id == razorpay_payment_id:
        return payment, None

    try:
        client.utility.verify_payment_signature(
            {
                'razorpay_order_id': razorpay_order_id,
                'razorpay_payment_id': razorpay_payment_id,
                'razorpay_signature': razorpay_signature,
            }
        )
    except Exception:
        payment.status = Payment.Status.FAILED
        payment.save(update_fields=['status', 'updated_at'])
        order.payment_status = Order.PaymentStatus.FAILED
        order.save(update_fields=['payment_status', 'updated_at'])
        PaymentTransaction.objects.create(
            payment=payment,
            gateway_event='razorpay.signature.failed',
            gateway_reference=f'fail:{razorpay_payment_id}',
            amount=payment.amount,
            status=Payment.Status.FAILED,
        )
        return None, 'Razorpay payment signature verification failed.'

    payment.razorpay_payment_id = razorpay_payment_id
    payment.razorpay_signature = razorpay_signature
    payment.status = Payment.Status.SUCCESS
    payment.save(update_fields=['razorpay_payment_id', 'razorpay_signature', 'status', 'updated_at'])

    order.payment_status = Order.PaymentStatus.SUCCESS
    order.save(update_fields=['payment_status', 'updated_at'])

    PaymentTransaction.objects.get_or_create(
        gateway_reference=f'verify:{razorpay_payment_id}',
        defaults={
            'payment': payment,
            'gateway_event': 'razorpay.payment.verified',
            'amount': payment.amount,
            'status': Payment.Status.SUCCESS,
            'raw_payload': {'razorpay_payment_id': razorpay_payment_id},
        },
    )
    return payment, None


@transaction.atomic
def process_razorpay_webhook(raw_body, signature):
    secret = settings.RAZORPAY_WEBHOOK_SECRET
    if not secret:
        return False, 'Webhook secret not configured.'

    expected = hmac.new(secret.encode('utf-8'), raw_body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, signature or ''):
        return False, 'Invalid webhook signature.'

    payload = json.loads(raw_body.decode('utf-8'))
    event = payload.get('event', '')
    entity = payload.get('payload', {}).get('payment', {}).get('entity', {})
    rzp_order_id = entity.get('order_id')
    rzp_payment_id = entity.get('id')

    if not rzp_order_id:
        return True, None

    payment = Payment.objects.select_for_update().filter(razorpay_order_id=rzp_order_id).first()
    if not payment:
        return True, None

    ref = f'webhook:{event}:{rzp_payment_id}'
    if PaymentTransaction.objects.filter(gateway_reference=ref).exists():
        return True, None

    if event == 'payment.captured':
        payment.status = Payment.Status.SUCCESS
        payment.razorpay_payment_id = rzp_payment_id or payment.razorpay_payment_id
        payment.save(update_fields=['status', 'razorpay_payment_id', 'updated_at'])
        payment.order.payment_status = Order.PaymentStatus.SUCCESS
        payment.order.save(update_fields=['payment_status', 'updated_at'])
    elif event == 'payment.failed':
        payment.status = Payment.Status.FAILED
        payment.save(update_fields=['status', 'updated_at'])
        payment.order.payment_status = Order.PaymentStatus.FAILED
        payment.order.save(update_fields=['payment_status', 'updated_at'])

    PaymentTransaction.objects.create(
        payment=payment,
        gateway_event=f'webhook.{event}',
        gateway_reference=ref,
        amount=payment.amount,
        status=payment.status,
        raw_payload={'event': event, 'razorpay_payment_id': rzp_payment_id},
    )
    return True, None


@transaction.atomic
def confirm_cod_payment(order):
    payment, _ = Payment.objects.get_or_create(
        order=order,
        defaults={
            'payment_method': Order.PaymentMethod.COD,
            'amount': order.total_amount,
            'status': Payment.Status.PENDING,
        },
    )
    order.payment_method = Order.PaymentMethod.COD
    order.save(update_fields=['payment_method', 'updated_at'])
    return payment


@transaction.atomic
def request_refund(order, reason=''):
    payment = getattr(order, 'payment', None)
    if not payment or payment.status != Payment.Status.SUCCESS:
        return None, 'Only successful online payments can be refunded.'
    refund = Refund.objects.create(
        payment=payment,
        order=order,
        amount=payment.amount,
        reason=reason,
        status=Refund.Status.PENDING,
    )
    return refund, None

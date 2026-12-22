from apps.orders.models import Order

COMPANY_INFO = {
    'name': 'CraveDash Technologies Pvt. Ltd.',
    'address': '42, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038, India',
    'helpline': '+91 80 4567 8900',
    'email': 'support@cravedash.in',
    'hours': '24/7 Customer Support (Live Order Desk) | Corporate Office: Mon–Sat, 9:00 AM – 7:00 PM IST',
}


def _build_order_status_reply(user):
    if not user or not user.is_authenticated or getattr(user, 'role', '') != 'CUSTOMER':
        return (
            'Please sign in to your Customer account so I can look up your live order status. '
            'Once logged in, you can also track every stage in **My Orders → Track Live**.'
        )

    profile = getattr(user, 'customer_profile', None)
    if not profile:
        return 'Your customer profile is not initialized yet. Contact support if you need help.'

    latest = Order.objects.filter(customer=profile).select_related('restaurant').order_by('-created_at').first()
    if not latest:
        return (
            'You do not have any orders placed yet. Browse restaurants to place your first order, '
            f'or call our helpline at {COMPANY_INFO["helpline"]} if you need assistance.'
        )

    otp_note = f' Your delivery OTP is **{latest.delivery_otp}**.' if latest.delivery_otp else ''
    return (
        f'Your latest order **#{latest.order_number}** from **{latest.restaurant.name}** '
        f'(₹{latest.total_amount}) is currently **{latest.status}** '
        f'(Payment: {latest.payment_method} - {latest.payment_status}).{otp_note}'
    )


def generate_chatbot_reply(message, user=None):
    text = (message or '').strip().lower()
    default_chips = [
        'Company address & helpline',
        'Where is my order?',
        'Refund & cancellation policy',
        'Payment failed help',
        'Create support ticket',
    ]

    if not text:
        return {
            'reply': (
                f'Hi! Welcome to **{COMPANY_INFO["name"]}** Support. '
                'Ask me about your order, refunds, coupons, or our company address and helpline.'
            ),
            'quick_replies': default_chips,
            'suggest_ticket': False,
            'company_info': COMPANY_INFO,
        }

    # 1. Company details: address, helpline, phone, email, contact, office
    if any(k in text for k in ['address', 'helpline', 'phone', 'number', 'contact', 'email', 'office', 'company', 'headquarters', 'location']):
        return {
            'reply': (
                f'**{COMPANY_INFO["name"]}**\n'
                f'• **Head Office Address:** {COMPANY_INFO["address"]}\n'
                f'• **24/7 Helpline Number:** {COMPANY_INFO["helpline"]}\n'
                f'• **Support Email:** {COMPANY_INFO["email"]}\n'
                f'• **Support Hours:** {COMPANY_INFO["hours"]}'
            ),
            'quick_replies': ['Where is my order?', 'Refund & cancellation policy', 'Create support ticket'],
            'suggest_ticket': False,
            'company_info': COMPANY_INFO,
        }

    # 2. Order status / tracking / delay
    if any(k in text for k in ['where is my order', 'order status', 'track', 'late', 'delay', 'delivery time', 'my order', 'otp']):
        return {
            'reply': _build_order_status_reply(user),
            'quick_replies': ['Cancel order policy', 'Company address & helpline', 'Create support ticket'],
            'suggest_ticket': True,
            'company_info': COMPANY_INFO,
        }

    # 3. Cancellation & Refunds
    if any(k in text for k in ['refund', 'cancel', 'money back', 'cancellation']):
        return {
            'reply': (
                '**Cancellation & Refund Policy:**\n'
                '• Orders can be cancelled in **My Orders → Order Details** while status is `PENDING` or `CONFIRMED` (before kitchen preparation begins).\n'
                '• Approved refunds for Razorpay online payments are initiated back to your original payment method and typically reflect within **5–7 business days**.\n'
                f'• Need urgent help? Call **{COMPANY_INFO["helpline"]}** or raise a support ticket below.'
            ),
            'quick_replies': ['Where is my order?', 'Payment failed help', 'Create support ticket'],
            'suggest_ticket': True,
            'company_info': COMPANY_INFO,
        }

    # 4. Payment failures / Razorpay / COD
    if any(k in text for k in ['payment', 'razorpay', 'upi', 'card', 'debited', 'failed', 'cod', 'cash']):
        return {
            'reply': (
                '**Payment Troubleshooting:**\n'
                '• If money was debited during a failed Razorpay attempt, your bank/Razorpay auto-reverses uncaptured amounts within **3–5 business days**.\n'
                '• You can retry payment or choose **Cash on Delivery (COD)** from Checkout.\n'
                f'• Still stuck? Share your Order ID via **Create support ticket** or email **{COMPANY_INFO["email"]}**.'
            ),
            'quick_replies': ['Refund & cancellation policy', 'Company address & helpline', 'Create support ticket'],
            'suggest_ticket': True,
            'company_info': COMPANY_INFO,
        }

    # 5. Missing / wrong / damaged food items
    if any(k in text for k in ['missing', 'wrong', 'cold', 'spoiled', 'damaged', 'bad food', 'quality', 'issue', 'problem', 'complaint']):
        return {
            'reply': (
                'We are sorry you experienced an issue with your order! '
                'Please create a support ticket right here with your **Order Number** and issue details, '
                f'or call our 24/7 helpline at **{COMPANY_INFO["helpline"]}** for immediate resolution or refund review.'
            ),
            'quick_replies': ['Create support ticket', 'Refund & cancellation policy', 'Company address & helpline'],
            'suggest_ticket': True,
            'company_info': COMPANY_INFO,
        }

    # 6. Coupons / Offers
    if any(k in text for k in ['coupon', 'discount', 'promo', 'offer', 'code']):
        return {
            'reply': (
                'You can view active promo codes on the **Home** or **Customer Dashboard** banner and apply them directly in your **Shopping Cart** before checkout. '
                'Note that coupons require meeting the minimum order amount and valid expiry date.'
            ),
            'quick_replies': ['Where is my order?', 'Company address & helpline'],
            'suggest_ticket': False,
            'company_info': COMPANY_INFO,
        }

    # 7. Explicit ticket / human support escalation
    if any(k in text for k in ['ticket', 'human', 'agent', 'talk to', 'support team', 'escalate']):
        return {
            'reply': (
                'Sure! Click **Raise Support Ticket** below to send your issue directly to our Admin Support Desk, '
                f'or call **{COMPANY_INFO["helpline"]}** anytime.'
            ),
            'quick_replies': ['Company address & helpline', 'Refund & cancellation policy'],
            'suggest_ticket': True,
            'company_info': COMPANY_INFO,
        }

    # Greeting / fallback
    return {
        'reply': (
            f'Hello! I am the **CraveDash Assistant**. I can help you with:\n'
            '• **Live Order Status & OTP**\n'
            '• **Cancellations, Refunds & Payment Issues**\n'
            '• **Missing/Wrong Item Complaints**\n'
            f'• **Company Details** (Address: {COMPANY_INFO["address"]} | Helpline: {COMPANY_INFO["helpline"]})\n\n'
            'Tap a quick option below or type your question!'
        ),
        'quick_replies': default_chips,
        'suggest_ticket': True,
        'company_info': COMPANY_INFO,
    }

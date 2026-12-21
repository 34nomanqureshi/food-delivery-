import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, CreditCard, Banknote } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import { paymentService } from '../../services/paymentService';
import { orderService } from '../../services/orderService';
import { formatCurrency, extractApiError } from '../../utils/formatters';

export default function PaymentPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [order, setOrder] = useState(location.state?.order || null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!order) {
      orderService
        .getOrderDetail(orderId)
        .then((res) => setOrder(res.data))
        .catch((err) => setError(extractApiError(err, 'Unable to load order payment details.')));
    }
  }, [orderId, order]);

  const handleRazorpay = async () => {
    setProcessing(true);
    setError('');
    try {
      const initRes = await paymentService.initiateRazorpayOrder(orderId);
      const { razorpay_order_id, amount, currency, key_id } = initRes.data;

      if (!window.Razorpay) {
        setError('Razorpay SDK script is not loaded. Ensure https://checkout.razorpay.com/v1/checkout.js is reachable and backend returns a valid Razorpay order.');
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: key_id || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount,
        currency: currency || 'INR',
        name: 'CraveDash',
        description: `Order #${order?.order_number || orderId}`,
        order_id: razorpay_order_id,
        handler: async (response) => {
          try {
            await paymentService.verifyRazorpayPayment({
              order_id: orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast.success('Payment verified by server!');
            navigate(`/customer/order-confirmation/${orderId}`, { replace: true });
          } catch (verifyErr) {
            setError(extractApiError(verifyErr, 'Server payment verification failed.'));
          }
        },
      });
      rzp.open();
    } catch (err) {
      setError(extractApiError(err, 'Could not initiate payment with backend.'));
    } finally {
      setProcessing(false);
    }
  };

  const handleCodConfirm = async () => {
    setProcessing(true);
    setError('');
    try {
      await paymentService.confirmCashOnDelivery(orderId);
      toast.success('Cash on Delivery order confirmed!');
      navigate(`/customer/order-confirmation/${orderId}`, { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Could not confirm Cash on Delivery order.'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-3xl border border-zinc-200 p-8 shadow-sm space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-zinc-900 font-display">Complete Payment</h1>
          <p className="text-xs text-zinc-500">Order #{order?.order_number || orderId}</p>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {order && (
        <div className="bg-slate-50 rounded-2xl p-4 flex items-center justify-between">
          <span className="text-sm font-semibold text-zinc-600">Total Payable</span>
          <span className="text-2xl font-extrabold text-zinc-900">{formatCurrency(order.total_amount)}</span>
        </div>
      )}

      <div className="space-y-3">
        <Button onClick={handleRazorpay} loading={processing} className="w-full" size="lg">
          <CreditCard className="h-4 w-4" /> Pay Online via Razorpay
        </Button>
        <Button onClick={handleCodConfirm} variant="secondary" loading={processing} className="w-full" size="lg">
          <Banknote className="h-4 w-4" /> Confirm Cash on Delivery
        </Button>
      </div>

      <p className="text-xs text-zinc-400 text-center">
        All payments are verified server-side before order fulfillment begins.
      </p>
    </div>
  );
}

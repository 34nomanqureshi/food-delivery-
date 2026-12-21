import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { orderService } from '../../services/orderService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { formatCurrency, extractApiError } from '../../utils/formatters';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    orderService
      .getOrderDetail(orderId)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(extractApiError(err, 'Unable to load order confirmation.')))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <LoadingSpinner fullPage text="Confirming order details..." />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="max-w-xl mx-auto bg-white rounded-3xl border border-zinc-200 p-8 text-center shadow-sm space-y-5">
      <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
        <CheckCircle2 className="h-9 w-9" />
      </div>
      <h1 className="text-2xl font-extrabold text-zinc-900 font-display">Order Confirmed!</h1>
      <p className="text-sm text-zinc-600">
        Your order <span className="font-bold text-zinc-900">#{order?.order_number || orderId}</span> has been sent to{' '}
        <span className="font-bold">{order?.restaurant_name || 'the restaurant'}</span>.
      </p>

      {order && (
        <div className="bg-slate-50 rounded-2xl p-4 text-sm space-y-1.5 text-left">
          <div className="flex justify-between"><span className="text-zinc-500">Status</span><span className="font-bold">{order.status}</span></div>
          <div className="flex justify-between"><span className="text-zinc-500">Total Paid / Payable</span><span className="font-bold">{formatCurrency(order.total_amount)}</span></div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <Link
          to={`/customer/orders/${orderId}/track`}
          className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold"
        >
          Track Order Live <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to="/customer/orders"
          className="flex-1 px-5 py-3 rounded-xl border border-zinc-200 text-zinc-800 hover:bg-zinc-50 text-sm font-bold"
        >
          View My Orders
        </Link>
      </div>
    </div>
  );
}

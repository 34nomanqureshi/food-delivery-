import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { orderService } from '../../services/orderService';
import { formatCurrency, formatDateTime, extractApiError } from '../../utils/formatters';

export default function RestaurantOrderDetailsPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    orderService
      .getOrderDetail(orderId)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(extractApiError(err, 'Unable to load order details.')))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!order) return null;

  return (
    <div className="max-w-3xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-zinc-900 font-display">Order #{order.order_number || order.id}</h2>
          <p className="text-xs text-zinc-500">{formatDateTime(order.created_at)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="text-sm text-zinc-700">
        <p><span className="font-bold">Customer:</span> {order.customer_name}</p>
        <p className="mt-1"><span className="font-bold">Payment:</span> {order.payment_method} ({order.payment_status})</p>
      </div>

      <div className="border-t border-zinc-100 pt-4">
        <h3 className="text-sm font-bold text-zinc-900 mb-2">Ordered Items</h3>
        {(order.items || []).map((i, idx) => (
          <div key={idx} className="flex justify-between py-1.5 text-sm">
            <span>{i.quantity}x {i.name || i.food_name}</span>
            <span className="font-bold">{formatCurrency(i.price * i.quantity)}</span>
          </div>
        ))}
        <div className="border-t border-zinc-200 mt-3 pt-3 flex justify-between font-extrabold text-base">
          <span>Order Total</span>
          <span>{formatCurrency(order.total_amount)}</span>
        </div>
      </div>
    </div>
  );
}

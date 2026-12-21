import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { RefreshCw, XCircle, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { orderService } from '../../services/orderService';
import { formatCurrency, formatDateTime, extractApiError } from '../../utils/formatters';

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await orderService.getOrderDetail(orderId);
      setOrder(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load order details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await orderService.cancelOrder(orderId, 'Cancelled by customer');
      toast.success('Order cancelled');
      setCancelOpen(false);
      loadOrder();
    } catch (err) {
      toast.error(extractApiError(err, 'Order cannot be cancelled at this stage.'));
    } finally {
      setCancelling(false);
    }
  };

  const handleReorder = async () => {
    try {
      await orderService.reorder(orderId);
      toast.success('Items added to cart!');
      navigate('/customer/cart');
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to reorder right now.'));
    }
  };

  if (loading) return <LoadingSpinner fullPage text="Loading order details..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadOrder} />;
  if (!order) return null;

  const canCancel = ['PENDING', 'CONFIRMED', 'ORDER_PLACED', 'RESTAURANT_ACCEPTED'].includes(order.status);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-zinc-400">Order #{order.order_number || order.id}</p>
          <h2 className="text-xl font-extrabold text-zinc-900 font-display mt-0.5">{order.restaurant_name}</h2>
          <p className="text-xs text-zinc-500 mt-1">Placed on {formatDateTime(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          <Link
            to={`/customer/orders/${order.id}/track`}
            className="px-4 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold hover:bg-orange-600"
          >
            Track Live
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-4">
        <h3 className="text-base font-bold text-zinc-900">Items Ordered</h3>
        <div className="divide-y divide-zinc-100 text-sm">
          {(order.items || []).map((item, idx) => (
            <div key={item.id || idx} className="py-2.5 flex justify-between">
              <span className="text-zinc-700">{item.quantity}x {item.name || item.food_name}</span>
              <span className="font-bold text-zinc-900">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-zinc-200 space-y-1.5 text-sm text-zinc-600">
          <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
          <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(order.tax)}</span></div>
          <div className="flex justify-between"><span>Delivery Fee</span><span>{formatCurrency(order.delivery_fee)}</span></div>
          {Number(order.discount) > 0 && (
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span>Discount</span><span>-{formatCurrency(order.discount)}</span>
            </div>
          )}
          <div className="pt-2 border-t border-zinc-200 flex justify-between text-base font-extrabold text-zinc-900">
            <span>Total</span><span>{formatCurrency(order.total_amount)}</span>
          </div>
        </div>
      </div>

      {order.delivery_address && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 flex items-start gap-3">
          <MapPin className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold text-zinc-900">Delivery Address</p>
            <p className="text-zinc-600 mt-0.5">
              {typeof order.delivery_address === 'string'
                ? order.delivery_address
                : order.delivery_address.address_line_1}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3 justify-end">
        {canCancel && (
          <Button variant="danger" onClick={() => setCancelOpen(true)}>
            <XCircle className="h-4 w-4" /> Cancel Order
          </Button>
        )}
        <Button variant="secondary" onClick={handleReorder}>
          <RefreshCw className="h-4 w-4" /> Reorder Items
        </Button>
      </div>

      <ConfirmationDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Order?"
        message="Are you sure you want to cancel this order? Refunds (if already paid online) will follow platform policy."
        confirmText="Yes, Cancel Order"
      />
    </div>
  );
}

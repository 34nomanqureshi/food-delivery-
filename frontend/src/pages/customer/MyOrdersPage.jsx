import React, { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import OrderCard from '../../components/common/OrderCard';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import { orderService } from '../../services/orderService';
import { extractApiError } from '../../utils/formatters';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await orderService.getMyOrders();
      setOrders(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load orders.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-zinc-900 font-display">My Orders</h2>
        <p className="text-sm text-zinc-500">Track active deliveries and review past orders</p>
      </div>

      {error && <ErrorMessage message={error} onRetry={loadOrders} />}

      {loading ? (
        <SkeletonLoader count={3} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="Place your first food order and track it live here."
          actionLabel="Explore Restaurants"
          onAction={() => navigate('/customer/restaurants')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              detailPath={`/customer/orders/${order.id}`}
              trackPath={`/customer/orders/${order.id}/track`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { adminService } from '../../services/adminService';
import { formatCurrency, formatDateTime, extractApiError } from '../../utils/formatters';

export function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getOrders()
      .then((res) => setOrders(Array.isArray(res.data) ? res.data : res.data?.results || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { header: 'Order #', accessor: 'order_number', sortable: true, render: (r) => `#${r.order_number || r.id}` },
    { header: 'Customer', accessor: 'customer_name', sortable: true },
    { header: 'Restaurant', accessor: 'restaurant_name', sortable: true },
    { header: 'Total', accessor: 'total_amount', sortable: true, render: (r) => formatCurrency(r.total_amount) },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
    { header: 'Placed At', accessor: 'created_at', render: (r) => formatDateTime(r.created_at) },
    {
      header: 'View',
      render: (r) => (
        <Link to={`/admin/orders/${r.id}`} className="text-xs font-bold text-orange-600 hover:underline">
          Inspect
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Platform Orders</h2>
      <DataTable
        columns={columns}
        data={orders}
        loading={loading}
        filterKey="status"
        filterOptions={[
          { value: 'ORDER_PLACED', label: 'Placed' },
          { value: 'PREPARING', label: 'Preparing' },
          { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
          { value: 'DELIVERED', label: 'Delivered' },
          { value: 'CANCELLED', label: 'Cancelled' },
        ]}
      />
    </div>
  );
}

export function AdminOrderDetailsPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService
      .getOrderDetail(orderId)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(extractApiError(err, 'Unable to load order details.')))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!order) return null;

  return (
    <div className="max-w-3xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-zinc-900 font-display">Admin Order Audit #{order.order_number || order.id}</h2>
        <StatusBadge status={order.status} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4 text-sm text-zinc-700 bg-slate-50 p-4 rounded-xl">
        <p><strong>Customer:</strong> {order.customer_name}</p>
        <p><strong>Restaurant:</strong> {order.restaurant_name}</p>
        <p><strong>Payment:</strong> {order.payment_method} ({order.payment_status})</p>
        <p><strong>Total:</strong> {formatCurrency(order.total_amount)}</p>
      </div>
    </div>
  );
}

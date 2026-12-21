import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FormInput from '../../components/common/FormInput';
import { restaurantService } from '../../services/restaurantService';
import { formatCurrency, formatDateTime, extractApiError } from '../../utils/formatters';

export default function ManageOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectOrder, setRejectOrder] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await restaurantService.getOwnerOrders();
      setOrders(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to load orders.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleAction = async (orderId, action, reason = '') => {
    try {
      await restaurantService.updateOrderStatus(orderId, action, reason);
      toast.success(`Order updated (${action})`);
      setRejectOrder(null);
      setRejectReason('');
      loadOrders();
    } catch (err) {
      toast.error(extractApiError(err, `Action "${action}" failed.`));
    }
  };

  const columns = [
    { header: 'Order ID', accessor: 'order_number', sortable: true, render: (r) => `#${r.order_number || r.id}` },
    { header: 'Customer', accessor: 'customer_name', sortable: true },
    {
      header: 'Items',
      render: (r) => (r.items || []).map((i) => `${i.quantity}x ${i.name || i.food_name}`).join(', ') || '—',
    },
    { header: 'Total', accessor: 'total_amount', sortable: true, render: (r) => formatCurrency(r.total_amount) },
    { header: 'Date', accessor: 'created_at', render: (r) => formatDateTime(r.created_at) },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Link to={`/restaurant/orders/${r.id}`} className="px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-700 text-xs font-bold">
            View
          </Link>
          {['PENDING', 'ORDER_PLACED'].includes(r.status) && (
            <>
              <Button size="sm" variant="success" onClick={() => handleAction(r.id, 'accept')}>Accept</Button>
              <Button size="sm" variant="danger" onClick={() => setRejectOrder(r)}>Reject</Button>
            </>
          )}
          {['CONFIRMED', 'RESTAURANT_ACCEPTED'].includes(r.status) && (
            <Button size="sm" onClick={() => handleAction(r.id, 'prepare')}>Mark Preparing</Button>
          )}
          {r.status === 'PREPARING' && (
            <Button size="sm" variant="secondary" onClick={() => handleAction(r.id, 'ready')}>Mark Ready</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Orders</h2>
        <p className="text-sm text-zinc-500">Accept incoming orders, update kitchen progress, and mark ready for pickup</p>
      </div>

      <DataTable
        columns={columns}
        data={orders}
        loading={loading}
        filterKey="status"
        filterOptions={[
          { value: 'PENDING', label: 'New / Placed' },
          { value: 'CONFIRMED', label: 'Accepted' },
          { value: 'PREPARING', label: 'Preparing' },
          { value: 'READY_FOR_PICKUP', label: 'Ready' },
          { value: 'DELIVERED', label: 'Delivered' },
        ]}
      />

      <Modal isOpen={Boolean(rejectOrder)} onClose={() => setRejectOrder(null)} title="Reject Order">
        <div className="space-y-4">
          <FormInput
            label="Rejection Reason"
            name="reason"
            as="textarea"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g., Item out of stock / Kitchen closing soon"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejectOrder(null)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => handleAction(rejectOrder.id, 'reject', rejectReason)}
              disabled={!rejectReason.trim()}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

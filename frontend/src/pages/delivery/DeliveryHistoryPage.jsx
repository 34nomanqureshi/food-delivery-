import React, { useEffect, useState } from 'react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { deliveryService } from '../../services/deliveryService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function DeliveryHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    deliveryService
      .getHistory()
      .then((res) => setHistory(Array.isArray(res.data) ? res.data : res.data?.results || []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { header: 'Order ID', accessor: 'order_number', render: (r) => `#${r.order_number || r.id}` },
    { header: 'Restaurant', accessor: 'restaurant_name', sortable: true },
    { header: 'Date', accessor: 'created_at', render: (r) => formatDateTime(r.created_at) },
    { header: 'Earning', accessor: 'delivery_earning', render: (r) => formatCurrency(r.delivery_earning || 65) },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Delivery History</h2>
      <DataTable columns={columns} data={history} loading={loading} searchPlaceholder="Search completed deliveries..." />
    </div>
  );
}

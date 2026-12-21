import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import { adminService } from '../../services/adminService';
import { formatCurrency, formatDateTime, extractApiError } from '../../utils/formatters';

export function AdminPaymentsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getPayments()
      .then((res) => setRows(Array.isArray(res.data) ? res.data : res.data?.results || []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { header: 'Transaction ID', accessor: 'transaction_id', sortable: true },
    { header: 'Order #', accessor: 'order_number' },
    { header: 'Method', accessor: 'method' },
    { header: 'Amount', accessor: 'amount', render: (r) => formatCurrency(r.amount) },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
    { header: 'Date', accessor: 'created_at', render: (r) => formatDateTime(r.created_at) },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Payments</h2>
      <DataTable columns={columns} data={rows} loading={loading} searchPlaceholder="Search transactions..." />
    </div>
  );
}

export function AdminRefundsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminService.getRefunds();
      setRows(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRefund = async (id, action) => {
    try {
      await adminService.processRefund(id, action);
      toast.success(`Refund ${action}ed`);
      load();
    } catch (err) {
      toast.error(extractApiError(err, 'Refund update failed.'));
    }
  };

  const columns = [
    { header: 'Refund ID', accessor: 'id' },
    { header: 'Order #', accessor: 'order_number' },
    { header: 'Amount', accessor: 'amount', render: (r) => formatCurrency(r.amount) },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <Button size="sm" variant="success" onClick={() => handleRefund(r.id, 'approve')}>Approve</Button>
          <Button size="sm" variant="danger" onClick={() => handleRefund(r.id, 'reject')}>Reject</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Refunds</h2>
      <DataTable columns={columns} data={rows} loading={loading} />
    </div>
  );
}

export function AdminSettlementsPage({ type = 'restaurants' }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res =
        type === 'restaurants'
          ? await adminService.getRestaurantSettlements()
          : await adminService.getDeliverySettlements();
      setRows(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [type]);

  const handleSettle = async (id) => {
    try {
      await adminService.settlePayout(type, id);
      toast.success('Settlement marked paid');
      load();
    } catch (err) {
      toast.error(extractApiError(err, 'Settlement failed.'));
    }
  };

  const columns = [
    { header: 'ID', accessor: 'id' },
    { header: type === 'restaurants' ? 'Restaurant' : 'Partner', accessor: 'recipient_name', sortable: true },
    { header: 'Net Payable', accessor: 'amount', render: (r) => formatCurrency(r.amount) },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
    {
      header: 'Action',
      render: (r) =>
        r.status !== 'completed' ? (
          <Button size="sm" variant="success" onClick={() => handleSettle(r.id)}>Settle Payout</Button>
        ) : (
          <span className="text-xs text-zinc-400">Settled</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">
        {type === 'restaurants' ? 'Restaurant Settlements' : 'Delivery Partner Settlements'}
      </h2>
      <DataTable columns={columns} data={rows} loading={loading} />
    </div>
  );
}

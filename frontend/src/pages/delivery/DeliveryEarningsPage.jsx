import React, { useEffect, useState } from 'react';
import { IndianRupee, Award, Wallet } from 'lucide-react';
import DashboardCard from '../../components/common/DashboardCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { deliveryService } from '../../services/deliveryService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function DeliveryEarningsPage() {
  const [data, setData] = useState({ total_earnings: 0, incentives: 0, available_payout: 0, payouts: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    deliveryService
      .getEarnings()
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { header: 'Payout ID', accessor: 'id', render: (r) => `#PAY-${r.id}` },
    { header: 'Amount', accessor: 'amount', render: (r) => formatCurrency(r.amount) },
    { header: 'Date', accessor: 'paid_at', render: (r) => formatDate(r.paid_at) },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Earnings & Incentives</h2>
      <div className="grid sm:grid-cols-3 gap-5">
        <DashboardCard title="Delivery Earnings" value={formatCurrency(data.total_earnings)} icon={IndianRupee} accent="orange" />
        <DashboardCard title="Incentives & Bonuses" value={formatCurrency(data.incentives)} icon={Award} accent="blue" />
        <DashboardCard title="Pending Settlement" value={formatCurrency(data.available_payout)} icon={Wallet} accent="green" />
      </div>
      <DataTable columns={columns} data={data.payouts || []} loading={loading} emptyTitle="No payout history yet" />
    </div>
  );
}

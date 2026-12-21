import React, { useEffect, useState } from 'react';
import { IndianRupee, Percent, Wallet } from 'lucide-react';
import DashboardCard from '../../components/common/DashboardCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { restaurantService } from '../../services/restaurantService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function RestaurantEarningsPage() {
  const [earnings, setEarnings] = useState({ total_sales: 0, commission: 0, net_earnings: 0, settlements: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restaurantService
      .getEarnings()
      .then((res) => setEarnings(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { header: 'Settlement ID', accessor: 'id', render: (r) => `#STL-${r.id}` },
    { header: 'Period', accessor: 'period' },
    { header: 'Amount', accessor: 'amount', render: (r) => formatCurrency(r.amount) },
    { header: 'Date', accessor: 'settled_at', render: (r) => formatDate(r.settled_at) },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Restaurant Earnings & Settlements</h2>
      <div className="grid sm:grid-cols-3 gap-5">
        <DashboardCard title="Gross Sales" value={formatCurrency(earnings.total_sales)} icon={IndianRupee} accent="orange" />
        <DashboardCard title="Platform Commission" value={formatCurrency(earnings.commission)} icon={Percent} accent="zinc" />
        <DashboardCard title="Net Earnings" value={formatCurrency(earnings.net_earnings)} icon={Wallet} accent="green" />
      </div>
      <DataTable columns={columns} data={earnings.settlements || []} loading={loading} emptyTitle="No settlements yet" />
    </div>
  );
}

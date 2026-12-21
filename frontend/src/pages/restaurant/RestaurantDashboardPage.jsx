import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Clock, CheckCircle2, XCircle, IndianRupee, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import DashboardCard from '../../components/common/DashboardCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { restaurantService } from '../../services/restaurantService';
import { formatCurrency, formatDateTime, extractApiError } from '../../utils/formatters';

export default function RestaurantDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await restaurantService.getOwnerDashboard();
      setStats(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load restaurant dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner fullPage text="Loading restaurant analytics..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadDashboard} />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        <DashboardCard title="Total Orders" value={stats?.total_orders ?? 0} icon={ShoppingBag} accent="orange" />
        <DashboardCard title="Today's Orders" value={stats?.today_orders ?? 0} icon={TrendingUp} accent="blue" />
        <DashboardCard title="Total Sales" value={formatCurrency(stats?.total_sales ?? 0)} icon={IndianRupee} accent="green" />
        <DashboardCard title="Pending Orders" value={stats?.pending_orders ?? 0} icon={Clock} accent="orange" />
        <DashboardCard title="Completed Orders" value={stats?.completed_orders ?? 0} icon={CheckCircle2} accent="green" />
        <DashboardCard title="Cancelled Orders" value={stats?.cancelled_orders ?? 0} icon={XCircle} accent="red" />
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-6">
        <h3 className="text-lg font-bold text-zinc-900 mb-4">Monthly Revenue Trend</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats?.monthly_revenue || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="month" stroke="#71717a" fontSize={12} />
              <YAxis stroke="#71717a" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#f97316" fill="#ffedd5" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-zinc-900">Recent Orders</h3>
          <Link to="/restaurant/orders" className="text-xs font-bold text-orange-600 hover:underline">
            Manage All Orders
          </Link>
        </div>
        <div className="divide-y divide-zinc-100">
          {(stats?.recent_orders || []).length === 0 ? (
            <p className="text-sm text-zinc-500 py-4">No recent orders.</p>
          ) : (
            (stats?.recent_orders || []).map((order) => (
              <div key={order.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-bold text-zinc-900">#{order.order_number || order.id} • {order.customer_name}</p>
                  <p className="text-xs text-zinc-500">{formatDateTime(order.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={order.status} />
                  <span className="font-bold text-zinc-900">{formatCurrency(order.total_amount)}</span>
                  <Link to={`/restaurant/orders/${order.id}`} className="text-xs font-bold text-orange-600 hover:underline">
                    Details
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

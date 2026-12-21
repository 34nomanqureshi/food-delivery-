import React, { useEffect, useState } from 'react';
import { Users, Store, Bike, ShoppingBag, IndianRupee, Percent, Clock } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import DashboardCard from '../../components/common/DashboardCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { adminService } from '../../services/adminService';
import { formatCurrency, extractApiError } from '../../utils/formatters';

const PIE_COLORS = ['#16a34a', '#f97316', '#0ea5e9', '#dc2626'];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getDashboard();
      setStats(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load admin dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner fullPage text="Loading platform analytics..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadDashboard} />;

  const statusDistribution = stats?.order_status_distribution || [
    { name: 'Delivered', value: 68 },
    { name: 'In Progress', value: 21 },
    { name: 'Placed', value: 7 },
    { name: 'Cancelled', value: 4 },
  ];

  const restaurantPerf = stats?.restaurant_performance || [
    { name: 'Spice Route', orders: 420 },
    { name: 'Crust & Ember', orders: 380 },
    { name: 'Dosa Republic', orders: 310 },
    { name: 'Wok Express', orders: 265 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <DashboardCard title="Total Customers" value={stats?.total_customers ?? 0} icon={Users} accent="blue" />
        <DashboardCard title="Total Restaurants" value={stats?.total_restaurants ?? 0} icon={Store} accent="orange" />
        <DashboardCard title="Delivery Partners" value={stats?.total_delivery_partners ?? 0} icon={Bike} accent="zinc" />
        <DashboardCard title="Total Orders" value={stats?.total_orders ?? 0} icon={ShoppingBag} accent="green" />
        <DashboardCard title="Total Revenue" value={formatCurrency(stats?.total_revenue ?? 0)} icon={IndianRupee} accent="green" />
        <DashboardCard title="Platform Commission" value={formatCurrency(stats?.platform_commission ?? 0)} icon={Percent} accent="orange" />
        <DashboardCard title="Pending Restaurant Approvals" value={stats?.pending_restaurant_approvals ?? 0} icon={Clock} accent="red" />
        <DashboardCard title="Pending Delivery Approvals" value={stats?.pending_delivery_approvals ?? 0} icon={Clock} accent="red" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-zinc-200 p-6">
          <h3 className="text-base font-bold text-zinc-900 mb-4">Monthly Revenue</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.monthly_revenue || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#f97316" fill="#ffedd5" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-6">
          <h3 className="text-base font-bold text-zinc-900 mb-4">Daily Orders</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.daily_orders || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="orders" fill="#18181b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-6">
          <h3 className="text-base font-bold text-zinc-900 mb-4">Order Status Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95} label>
                  {statusDistribution.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-6">
          <h3 className="text-base font-bold text-zinc-900 mb-4">Top Restaurant Performance</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={restaurantPerf} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis type="number" fontSize={12} />
                <YAxis type="category" dataKey="name" width={110} fontSize={12} />
                <Tooltip />
                <Bar dataKey="orders" fill="#f97316" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

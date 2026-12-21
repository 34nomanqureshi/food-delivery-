import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, CheckCircle2, Clock, IndianRupee, Power } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardCard from '../../components/common/DashboardCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { deliveryService } from '../../services/deliveryService';
import { formatCurrency, extractApiError } from '../../utils/formatters';

export default function DeliveryDashboardPage() {
  const [stats, setStats] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await deliveryService.getDashboard();
      setStats(res.data);
      setIsOnline(Boolean(res.data?.is_online));
    } catch (err) {
      setError(extractApiError(err, 'Unable to load delivery dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleToggleOnline = async () => {
    const next = !isOnline;
    try {
      await deliveryService.toggleAvailability(next);
      setIsOnline(next);
      toast.success(next ? 'You are now ONLINE for deliveries' : 'You are now OFFLINE');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update availability status.'));
    }
  };

  if (loading) return <LoadingSpinner fullPage text="Loading delivery partner stats..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadDashboard} />;

  return (
    <div className="space-y-6">
      {/* Mobile-first Availability Banner */}
      <div className="bg-zinc-900 text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              isOnline ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-700 text-zinc-300'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-zinc-400'}`} />
            {isOnline ? 'ONLINE — Receiving Delivery Requests' : 'OFFLINE'}
          </span>
          <h2 className="mt-2 text-2xl font-extrabold font-display">Ready for your next delivery?</h2>
        </div>

        <button
          type="button"
          onClick={handleToggleOnline}
          className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-extrabold transition-colors cursor-pointer ${
            isOnline ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-emerald-500 hover:bg-emerald-600 text-white'
          }`}
        >
          <Power className="h-5 w-5" />
          {isOnline ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <DashboardCard title="Today's Deliveries" value={stats?.today_deliveries ?? 0} icon={Bike} accent="orange" />
        <DashboardCard title="Pending Deliveries" value={stats?.pending_deliveries ?? 0} icon={Clock} accent="blue" />
        <DashboardCard title="Completed Deliveries" value={stats?.completed_deliveries ?? 0} icon={CheckCircle2} accent="green" />
        <DashboardCard title="Total Deliveries" value={stats?.total_deliveries ?? 0} icon={Bike} accent="zinc" />
        <DashboardCard title="Today's Earnings" value={formatCurrency(stats?.today_earnings ?? 0)} icon={IndianRupee} accent="green" />
        <DashboardCard title="Total Earnings" value={formatCurrency(stats?.total_earnings ?? 0)} icon={IndianRupee} accent="orange" />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Link
          to="/delivery/available"
          className="p-5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-center shadow-sm"
        >
          View Available Delivery Requests →
        </Link>
        <Link
          to="/delivery/assigned"
          className="p-5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-center shadow-sm"
        >
          View Active Assigned Deliveries →
        </Link>
      </div>
    </div>
  );
}

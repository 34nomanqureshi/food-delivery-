import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import FormInput from '../../components/common/FormInput';
import { adminService } from '../../services/adminService';
import { reviewService } from '../../services/reviewService';
import { extractApiError } from '../../utils/formatters';

export function AdminReviewsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await reviewService.getAdminReviews();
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

  const columns = [
    { header: 'Customer', accessor: 'customer_name' },
    { header: 'Target', accessor: 'restaurant_name' },
    { header: 'Rating', accessor: 'rating' },
    { header: 'Comment', accessor: 'comment' },
    {
      header: 'Moderation',
      render: (r) => (
        <Button
          size="sm"
          variant="danger"
          onClick={async () => {
            await reviewService.moderateReview(r.id, 'hide');
            toast.success('Review hidden');
            load();
          }}
        >
          Hide
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Reviews Management</h2>
      <DataTable columns={columns} data={rows} loading={loading} />
    </div>
  );
}

export function AdminSupportTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminService.getSupportTickets();
      setTickets(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const columns = [
    { header: 'Ticket #', accessor: 'id' },
    { header: 'User', accessor: 'user_email' },
    { header: 'Subject', accessor: 'subject' },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
    {
      header: 'Resolve',
      render: (r) => (
        <Button
          size="sm"
          variant="success"
          onClick={async () => {
            await adminService.resolveTicket(r.id, 'Resolved by admin support.');
            toast.success('Ticket marked resolved');
            load();
          }}
        >
          Mark Resolved
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Customer Support Tickets</h2>
      <DataTable columns={columns} data={tickets} loading={loading} />
    </div>
  );
}

export function AdminReportsPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminService.getDashboard().then((res) => setStats(res.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Reports & Platform Analytics</h2>
      <div className="bg-white rounded-2xl border border-zinc-200 p-6">
        <h3 className="text-base font-bold text-zinc-900 mb-4">Revenue Growth Trajectory</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stats?.monthly_revenue || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function AdminProfilePage() {
  const { user } = useSelector((state) => state.auth);
  return (
    <div className="max-w-xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-4">
      <h2 className="text-xl font-extrabold text-zinc-900 font-display">Admin Profile</h2>
      <div className="text-sm space-y-2 text-zinc-700">
        <p><strong>Name:</strong> {user?.full_name || 'Super Admin'}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> <span className="uppercase font-bold text-orange-600">{user?.role}</span></p>
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    default_commission_pct: 15,
    base_delivery_fee: 29,
    gst_pct: 5,
    maintenance_mode: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminService.getSettings().then((res) => setSettings((s) => ({ ...s, ...res.data }))).catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.updateSettings(settings);
      toast.success('System settings saved!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-5">
      <h2 className="text-xl font-extrabold text-zinc-900 font-display">Platform System Settings</h2>
      <form onSubmit={handleSave} className="space-y-4">
        <FormInput
          label="Default Restaurant Commission (%)"
          name="default_commission_pct"
          type="number"
          value={settings.default_commission_pct}
          onChange={(e) => setSettings({ ...settings, default_commission_pct: Number(e.target.value) })}
        />
        <FormInput
          label="Base Delivery Fee (₹)"
          name="base_delivery_fee"
          type="number"
          value={settings.base_delivery_fee}
          onChange={(e) => setSettings({ ...settings, base_delivery_fee: Number(e.target.value) })}
        />
        <FormInput
          label="Platform GST (%)"
          name="gst_pct"
          type="number"
          value={settings.gst_pct}
          onChange={(e) => setSettings({ ...settings, gst_pct: Number(e.target.value) })}
        />
        <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.maintenance_mode}
            onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.checked })}
            className="h-4 w-4 accent-orange-500"
          />
          Enable Maintenance Mode
        </label>
        <Button type="submit" loading={saving}>Update System Settings</Button>
      </form>
    </div>
  );
}

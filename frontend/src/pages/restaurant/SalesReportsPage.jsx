import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { restaurantService } from '../../services/restaurantService';
import { formatCurrency } from '../../utils/formatters';

export default function SalesReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restaurantService
      .getOwnerDashboard()
      .then((res) => setReport(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Sales Reports</h2>
      <div className="bg-white rounded-2xl border border-zinc-200 p-6">
        <p className="text-sm text-zinc-500 mb-4">
          Cumulative Sales: <span className="font-bold text-zinc-900">{formatCurrency(report?.total_sales || 0)}</span>
        </p>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={report?.monthly_revenue || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="month" stroke="#71717a" fontSize={12} />
              <YAxis stroke="#71717a" fontSize={12} />
              <Tooltip />
              <Bar dataKey="revenue" fill="#f97316" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

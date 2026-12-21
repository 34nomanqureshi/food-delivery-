import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function DashboardCard({ title, value, icon: Icon, trend, subtitle, accent = 'orange' }) {
  const accentStyles = {
    orange: 'bg-orange-50 text-orange-600',
    green: 'bg-emerald-50 text-emerald-600',
    zinc: 'bg-zinc-100 text-zinc-800',
    red: 'bg-red-50 text-red-600',
    blue: 'bg-sky-50 text-sky-600',
  };

  return (
    <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-zinc-900 font-display">{value}</p>
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${accentStyles[accent] || accentStyles.orange}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(trend !== undefined || subtitle) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend !== undefined && (
            <span
              className={`inline-flex items-center gap-0.5 font-semibold ${
                trend >= 0 ? 'text-emerald-600' : 'text-red-600'
              }`}
            >
              {trend >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {trend >= 0 ? `+${trend}%` : `${trend}%`}
            </span>
          )}
          {subtitle && <span className="text-zinc-500">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}

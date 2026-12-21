import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, ChevronRight, MapPin } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function OrderCard({ order, detailPath, trackPath }) {
  const {
    id,
    order_number,
    restaurant_name,
    items = [],
    total_amount,
    status,
    created_at,
    delivery_address,
  } = order;

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs hover:shadow-md transition-shadow">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-zinc-100">
        <div>
          <p className="text-xs font-semibold text-zinc-400">#{order_number || id}</p>
          <h3 className="text-base font-bold text-zinc-900 mt-0.5">{restaurant_name || 'Restaurant Order'}</h3>
          <p className="text-xs text-zinc-500 inline-flex items-center gap-1 mt-1">
            <Clock className="h-3.5 w-3.5" />
            {formatDateTime(created_at)}
          </p>
        </div>
        <div className="text-right">
          <StatusBadge status={status} />
          <p className="text-base font-extrabold text-zinc-900 mt-1.5">{formatCurrency(total_amount)}</p>
        </div>
      </div>

      <div className="py-3 text-xs text-zinc-600 space-y-1">
        <p className="line-clamp-1">
          {items.length > 0
            ? items.map((i) => `${i.quantity}x ${i.name || i.food_name}`).join(', ')
            : 'Order items summary'}
        </p>
        {delivery_address && (
          <p className="text-zinc-500 inline-flex items-center gap-1 line-clamp-1">
            <MapPin className="h-3.5 w-3.5 text-orange-500 shrink-0" />
            {typeof delivery_address === 'string' ? delivery_address : delivery_address.address_line_1}
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2">
        {trackPath && !['DELIVERED', 'CANCELLED', 'REJECTED'].includes(status) && (
          <Link
            to={trackPath}
            className="px-3.5 py-2 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-100 text-xs font-bold transition-colors"
          >
            Track Live
          </Link>
        )}
        {detailPath && (
          <Link
            to={detailPath}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 text-xs font-bold transition-colors"
          >
            View Details <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

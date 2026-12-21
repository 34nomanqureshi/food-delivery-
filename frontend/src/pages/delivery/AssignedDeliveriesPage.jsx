import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, ArrowRight } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { deliveryService } from '../../services/deliveryService';
import { formatCurrency } from '../../utils/formatters';

export default function AssignedDeliveriesPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    deliveryService
      .getAssignedDeliveries()
      .then((res) => setDeliveries(Array.isArray(res.data) ? res.data : res.data?.results || []))
      .catch(() => setDeliveries([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Assigned Deliveries</h2>
      {deliveries.length === 0 ? (
        <EmptyState icon={Bike} title="No active deliveries" description="Accept an order from Available Orders to get started." />
      ) : (
        <div className="space-y-4">
          {deliveries.map((d) => (
            <div key={d.id} className="bg-white rounded-2xl border border-zinc-200 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-zinc-400">#{d.order_number || d.id}</p>
                <h3 className="text-base font-bold text-zinc-900">{d.restaurant_name}</h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Drop: {typeof d.delivery_address === 'string' ? d.delivery_address : d.delivery_address?.address_line_1}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={d.status} />
                <span className="font-bold text-zinc-900">{formatCurrency(d.total_amount)}</span>
                <Link
                  to={`/delivery/deliveries/${d.id}`}
                  className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-orange-500 text-white text-xs font-bold hover:bg-orange-600"
                >
                  Open Delivery <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

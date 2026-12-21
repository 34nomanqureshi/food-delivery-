import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, Navigation, IndianRupee, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { deliveryService } from '../../services/deliveryService';
import { formatCurrency, extractApiError } from '../../utils/formatters';

export default function AvailableOrdersPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadAvailable = async () => {
    setLoading(true);
    try {
      const res = await deliveryService.getAvailableOrders();
      setRequests(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAvailable();
  }, []);

  const handleRespond = async (id, action) => {
    try {
      await deliveryService.respondToAssignment(id, action);
      toast.success(action === 'accept' ? 'Delivery accepted!' : 'Delivery rejected');
      if (action === 'accept') {
        navigate(`/delivery/deliveries/${id}`);
      } else {
        loadAvailable();
      }
    } catch (err) {
      toast.error(extractApiError(err, `Failed to ${action} delivery.`));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Available Delivery Requests</h2>
        <p className="text-sm text-zinc-500">Accept nearby orders ready for pickup</p>
      </div>

      {requests.length === 0 ? (
        <EmptyState title="No available orders nearby" description="Stay online and new delivery assignments will appear here." />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {requests.map((req) => (
            <div key={req.id} className="bg-white rounded-2xl border border-zinc-200 p-5 space-y-4 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-orange-600">#{req.order_number || req.id}</span>
                  <h3 className="text-lg font-extrabold text-zinc-900">{req.restaurant_name}</h3>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-extrabold">
                  <IndianRupee className="h-3.5 w-3.5" /> {formatCurrency(req.delivery_earning || 65)}
                </span>
              </div>

              <div className="space-y-2 text-xs text-zinc-600 bg-slate-50 rounded-xl p-3.5">
                <p className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-orange-500 shrink-0" />
                  <span><strong>Pickup:</strong> {req.pickup_address || 'Restaurant Kitchen'}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Navigation className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Drop:</strong>{' '}
                    {typeof req.delivery_address === 'string'
                      ? req.delivery_address
                      : req.delivery_address?.address_line_1 || 'Customer Location'}
                  </span>
                </p>
                <p className="flex items-center gap-3 pt-1 text-zinc-500 font-semibold">
                  <span>Distance: {req.distance_km || '3.4'} km</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Est. {req.estimated_mins || 18} mins</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" size="lg" onClick={() => handleRespond(req.id, 'reject')}>
                  <X className="h-4 w-4" /> Reject
                </Button>
                <Button variant="success" size="lg" onClick={() => handleRespond(req.id, 'accept')}>
                  <Check className="h-4 w-4" /> Accept
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

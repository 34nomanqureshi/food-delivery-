import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Phone, Navigation, PackageCheck, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { deliveryService } from '../../services/deliveryService';
import { formatCurrency, extractApiError } from '../../utils/formatters';

export default function DeliveryDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState(null);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await deliveryService.getDeliveryDetail(id);
      setDelivery(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load delivery details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handlePickup = async () => {
    setBusy(true);
    try {
      await deliveryService.confirmPickup(id);
      toast.success('Pickup confirmed!');
      loadDetail();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to confirm pickup.'));
    } finally {
      setBusy(false);
    }
  };

  const handleOutForDelivery = async () => {
    setBusy(true);
    try {
      await deliveryService.markOutForDelivery(id);
      toast.success('Marked Out for Delivery!');
      loadDetail();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update status.'));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error('Enter the customer delivery OTP.');
      return;
    }
    setBusy(true);
    try {
      await deliveryService.verifyOtpAndComplete(id, otp.trim());
      toast.success('Delivery verified and completed!');
      navigate('/delivery/history');
    } catch (err) {
      toast.error(extractApiError(err, 'Invalid delivery OTP.'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={loadDetail} />;
  if (!delivery) return null;

  const dropAddress =
    typeof delivery.delivery_address === 'string'
      ? delivery.delivery_address
      : delivery.delivery_address?.address_line_1 || 'Customer address';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-zinc-400">Assignment #{delivery.order_number || id}</p>
          <h2 className="text-xl font-extrabold text-zinc-900 font-display">{delivery.restaurant_name}</h2>
        </div>
        <StatusBadge status={delivery.status} />
      </div>

      {/* Quick Sub-Views Links */}
      <div className="grid grid-cols-3 gap-3">
        <Link to={`/delivery/deliveries/${id}/pickup`} className="p-3 rounded-xl bg-white border border-zinc-200 text-center text-xs font-bold text-zinc-800 hover:border-orange-400">
          Pickup Info
        </Link>
        <Link to={`/delivery/deliveries/${id}/customer`} className="p-3 rounded-xl bg-white border border-zinc-200 text-center text-xs font-bold text-zinc-800 hover:border-orange-400">
          Customer Info
        </Link>
        <Link to={`/delivery/deliveries/${id}/map`} className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-center text-xs font-bold text-orange-700 hover:bg-orange-100">
          Open Map View
        </Link>
      </div>

      {/* Pickup & Drop */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold uppercase text-zinc-400">Restaurant Pickup</p>
            <p className="text-sm font-bold text-zinc-900">{delivery.restaurant_name}</p>
            <p className="text-xs text-zinc-600">{delivery.pickup_address || 'Restaurant location'}</p>
          </div>
        </div>
        <div className="border-t border-zinc-100 pt-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <Navigation className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase text-zinc-400">Customer Delivery</p>
              <p className="text-sm font-bold text-zinc-900">{delivery.customer_name}</p>
              <p className="text-xs text-zinc-600">{dropAddress}</p>
            </div>
          </div>
          {delivery.customer_phone && (
            <a
              href={`tel:${delivery.customer_phone}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold"
            >
              <Phone className="h-3.5 w-3.5" /> Call
            </a>
          )}
        </div>
      </div>

      {/* Order Items */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6">
        <h3 className="text-sm font-bold text-zinc-900 mb-2">Order Items ({formatCurrency(delivery.total_amount)})</h3>
        {(delivery.items || []).map((i, idx) => (
          <p key={idx} className="text-sm text-zinc-600 py-1">{i.quantity}x {i.name || i.food_name}</p>
        ))}
      </div>

      {/* Large Mobile-First Action Buttons */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <Button size="lg" variant="secondary" loading={busy} onClick={handlePickup}>
            <PackageCheck className="h-5 w-5" /> Confirm Pickup
          </Button>
          <Button size="lg" loading={busy} onClick={handleOutForDelivery}>
            <Navigation className="h-5 w-5" /> Mark Out for Delivery
          </Button>
        </div>

        <form onSubmit={handleVerifyOtp} className="pt-4 border-t border-zinc-100 space-y-3">
          <label className="block text-sm font-bold text-zinc-800">Verify Customer Delivery OTP</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 4 or 6 digit OTP from customer"
              className="flex-1 rounded-xl border border-zinc-300 px-4 py-3 text-base font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-orange-500/30"
            />
            <Button type="submit" variant="success" size="lg" loading={busy}>
              <ShieldCheck className="h-5 w-5" /> Complete Delivery
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

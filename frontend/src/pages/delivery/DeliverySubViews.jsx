import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Phone, Navigation, ArrowLeft, LocateFixed } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { deliveryService } from '../../services/deliveryService';
import { extractApiError } from '../../utils/formatters';

function useAssignment(id) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    deliveryService
      .getDeliveryDetail(id)
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);
  return { data, loading };
}

export function PickupInfoPage() {
  const { id } = useParams();
  const { data, loading } = useAssignment(id);
  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-4">
      <Link to={`/delivery/deliveries/${id}`} className="inline-flex items-center gap-1 text-xs font-bold text-zinc-500">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Assignment
      </Link>
      <h2 className="text-xl font-extrabold text-zinc-900 font-display">Pickup Information</h2>
      <div className="p-4 rounded-xl bg-slate-50 space-y-2 text-sm">
        <p className="font-bold text-zinc-900 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-orange-500" /> {data?.restaurant_name}
        </p>
        <p className="text-zinc-600">{data?.pickup_address || 'Verify pickup counter at restaurant'}</p>
        <p className="text-xs text-zinc-500">Order Reference: #{data?.order_number || id}</p>
      </div>
    </div>
  );
}

export function CustomerInfoPage() {
  const { id } = useParams();
  const { data, loading } = useAssignment(id);
  if (loading) return <LoadingSpinner />;

  const drop =
    typeof data?.delivery_address === 'string'
      ? data.delivery_address
      : data?.delivery_address?.address_line_1 || 'Customer drop location';

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-4">
      <Link to={`/delivery/deliveries/${id}`} className="inline-flex items-center gap-1 text-xs font-bold text-zinc-500">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Assignment
      </Link>
      <h2 className="text-xl font-extrabold text-zinc-900 font-display">Customer Delivery Details</h2>
      <div className="p-4 rounded-xl bg-slate-50 space-y-2 text-sm">
        <p className="font-bold text-zinc-900">{data?.customer_name || 'Customer'}</p>
        <p className="text-zinc-600">{drop}</p>
        <p className="text-xs text-zinc-400">Customer contact is protected under platform privacy rules.</p>
        {data?.customer_phone && (
          <a href={`tel:${data.customer_phone}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold mt-2">
            <Phone className="h-3.5 w-3.5" /> Call Customer
          </a>
        )}
      </div>
    </div>
  );
}

export function NavigationMapPage() {
  const { id } = useParams();
  const { data, loading } = useAssignment(id);
  const [syncing, setSyncing] = useState(false);

  if (loading) return <LoadingSpinner />;

  const destination = encodeURIComponent(
    typeof data?.delivery_address === 'string'
      ? data.delivery_address
      : data?.delivery_address?.address_line_1 || 'Bengaluru'
  );
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;

  const handleSyncGps = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported in this browser.');
      return;
    }
    setSyncing(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await deliveryService.updateLocation(pos.coords.latitude, pos.coords.longitude);
          toast.success('Live GPS coordinates synced with backend!');
        } catch (err) {
          toast.error(extractApiError(err, 'Failed to sync location.'));
        } finally {
          setSyncing(false);
        }
      },
      () => {
        toast.error('Location permission denied.');
        setSyncing(false);
      }
    );
  };

  return (
    <div className="max-w-3xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-5">
      <Link to={`/delivery/deliveries/${id}`} className="inline-flex items-center gap-1 text-xs font-bold text-zinc-500">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Assignment
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-zinc-900 font-display">Navigation & Route Map</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" loading={syncing} onClick={handleSyncGps}>
            <LocateFixed className="h-4 w-4" /> Sync Live GPS
          </Button>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold"
          >
            <Navigation className="h-4 w-4" /> Open Google Maps
          </a>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-slate-100 p-8 text-center space-y-2">
        <MapPin className="h-10 w-10 text-orange-500 mx-auto" />
        <p className="text-sm font-bold text-zinc-900">Destination: {decodeURIComponent(destination)}</p>
        <p className="text-xs text-zinc-500">
          Use "Open Google Maps" for turn-by-turn navigation and "Sync Live GPS" to transmit real coordinates to the customer tracking view.
        </p>
      </div>
    </div>
  );
}

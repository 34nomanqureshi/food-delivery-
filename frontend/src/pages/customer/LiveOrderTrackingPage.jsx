import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Circle, Bike, Phone, Clock, Radio } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { orderService } from '../../services/orderService';
import websocketService from '../../services/websocketService';
import { ORDER_TRACKING_STAGES } from '../../utils/constants';
import { extractApiError } from '../../utils/formatters';

export default function LiveOrderTrackingPage() {
  const { orderId } = useParams();
  const [tracking, setTracking] = useState(null);
  const [wsStatus, setWsStatus] = useState('disconnected');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTracking = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await orderService.getTrackingStatus(orderId);
      setTracking(res.data);
    } catch (err) {
      // Fallback to basic order detail if dedicated track endpoint isn't wired yet
      try {
        const orderRes = await orderService.getOrderDetail(orderId);
        setTracking(orderRes.data);
      } catch (innerErr) {
        setError(extractApiError(innerErr, 'Unable to load live order tracking.'));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracking();
    const disconnect = websocketService.connect(
      `/orders/${orderId}/track/`,
      (payload) => {
        if (payload?.status) {
          setTracking((prev) => ({ ...(prev || {}), ...payload }));
        }
      },
      setWsStatus
    );
    return () => disconnect();
  }, [orderId]);

  if (loading) return <LoadingSpinner fullPage text="Connecting to live order stream..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadTracking} />;

  const currentStageIdx = Math.max(
    0,
    ORDER_TRACKING_STAGES.findIndex((s) => s.key === tracking?.status)
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 font-display">
              Live Tracking #{tracking?.order_number || orderId}
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
              <Radio className={`h-3 w-3 ${wsStatus === 'connected' ? 'text-emerald-500' : 'text-zinc-400'}`} />
              {wsStatus === 'connected' ? 'Live WebSocket' : `WS: ${wsStatus}`}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-orange-500" />
            Estimated Delivery: {tracking?.estimated_delivery_time || 'Updating via backend'}
          </p>
        </div>
        <StatusBadge status={tracking?.status} />
      </div>

      {/* 8-Stage Progress */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6">
        <h3 className="text-base font-bold text-zinc-900 mb-5">Order Progress</h3>
        <div className="space-y-4">
          {ORDER_TRACKING_STAGES.map((stage, idx) => {
            const done = idx <= currentStageIdx;
            const active = idx === currentStageIdx;
            return (
              <div key={stage.key} className="flex items-start gap-3.5">
                <div className="mt-0.5">
                  {done ? (
                    <CheckCircle2 className={`h-5 w-5 ${active ? 'text-orange-500' : 'text-emerald-600'}`} />
                  ) : (
                    <Circle className="h-5 w-5 text-zinc-300" />
                  )}
                </div>
                <div className="flex-1 pb-3 border-b border-zinc-100 last:border-none">
                  <p className={`text-sm font-bold ${done ? 'text-zinc-900' : 'text-zinc-400'}`}>{stage.label}</p>
                  <p className="text-xs text-zinc-500">{stage.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Delivery Partner Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <Bike className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-zinc-500 font-semibold">Delivery Partner</p>
            <p className="text-sm font-bold text-zinc-900">
              {tracking?.delivery_partner?.name || 'Awaiting partner assignment'}
            </p>
            {tracking?.delivery_otp && (
              <p className="text-xs font-bold text-emerald-700 mt-0.5">Delivery OTP: {tracking.delivery_otp}</p>
            )}
          </div>
        </div>
        {tracking?.delivery_partner?.phone && (
          <a
            href={`tel:${tracking.delivery_partner.phone}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold"
          >
            <Phone className="h-3.5 w-3.5" /> Call Partner
          </a>
        )}
      </div>
    </div>
  );
}

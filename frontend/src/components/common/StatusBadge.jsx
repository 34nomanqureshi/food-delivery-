import React from 'react';
import { ORDER_STATUS_CONFIG } from '../../utils/constants';

const VARIANT_CLASSES = {
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
  primary: 'bg-orange-50 text-orange-700 border-orange-200',
  neutral: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export default function StatusBadge({ status, label, variant }) {
  const mapped = status ? ORDER_STATUS_CONFIG[status] : null;
  const displayLabel = label || mapped?.label || status || 'Unknown';
  const resolvedVariant =
    variant ||
    mapped?.variant ||
    (['active', 'approved', 'completed', 'paid', 'online', 'delivered'].includes(String(status).toLowerCase())
      ? 'success'
      : ['pending', 'preparing', 'processing'].includes(String(status).toLowerCase())
      ? 'warning'
      : ['rejected', 'cancelled', 'failed', 'inactive', 'offline', 'suspended'].includes(String(status).toLowerCase())
      ? 'danger'
      : 'neutral');

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        VARIANT_CLASSES[resolvedVariant] || VARIANT_CLASSES.neutral
      }`}
    >
      {displayLabel}
    </span>
  );
}

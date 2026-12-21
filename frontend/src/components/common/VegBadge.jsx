import React from 'react';

export default function VegBadge({ type = 'veg', showLabel = false }) {
  const normalized = String(type).toLowerCase();
  const isVeg = normalized === 'veg';
  const isEgg = normalized === 'egg';

  const borderColor = isVeg ? 'border-emerald-600' : isEgg ? 'border-amber-500' : 'border-red-600';
  const dotColor = isVeg ? 'bg-emerald-600' : isEgg ? 'bg-amber-500' : 'bg-red-600';
  const label = isVeg ? 'Veg' : isEgg ? 'Egg' : 'Non-Veg';

  return (
    <span className="inline-flex items-center gap-1.5" title={label}>
      <span className={`w-4 h-4 rounded-sm border-2 ${borderColor} flex items-center justify-center bg-white shrink-0`}>
        <span className={`w-2 h-2 rounded-full ${dotColor}`} />
      </span>
      {showLabel && <span className="text-xs font-medium text-zinc-600">{label}</span>}
    </span>
  );
}

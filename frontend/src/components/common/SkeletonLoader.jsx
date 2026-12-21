import React from 'react';

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden animate-pulse">
      <div className="h-44 bg-zinc-200" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-zinc-200 rounded w-3/4" />
        <div className="h-3 bg-zinc-200 rounded w-1/2" />
        <div className="flex justify-between pt-2">
          <div className="h-4 bg-zinc-200 rounded w-16" />
          <div className="h-8 bg-zinc-200 rounded-lg w-24" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-4 space-y-3 animate-pulse">
      <div className="h-8 bg-zinc-200 rounded w-1/3" />
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((__, c) => (
            <div key={c} className="h-6 bg-zinc-100 rounded" />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function SkeletonLoader({ count = 6, type = 'card' }) {
  if (type === 'table') return <TableSkeleton />;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <CardSkeleton key={idx} />
      ))}
    </div>
  );
}

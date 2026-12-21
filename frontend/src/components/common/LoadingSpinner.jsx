import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ fullPage = false, text = 'Loading...' }) {
  if (fullPage) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-zinc-500">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
        <p className="text-sm font-medium">{text}</p>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-2 py-6 text-zinc-500">
      <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
      <span className="text-sm">{text}</span>
    </div>
  );
}

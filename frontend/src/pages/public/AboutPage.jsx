import React from 'react';
import { ShieldCheck, Utensils, Bike, Users } from 'lucide-react';

export default function AboutPage() {
  const highlights = [
    { icon: Utensils, title: 'Curated Kitchens', desc: 'Verified local restaurants, cloud kitchens, and iconic dining spots.' },
    { icon: Bike, title: 'Live Fleet Dispatch', desc: 'Real-time WebSocket updates and GPS-assisted partner navigation.' },
    { icon: ShieldCheck, title: 'Verified Handoffs', desc: 'OTP-protected order completion and secure payment processing.' },
    { icon: Users, title: 'Built for Everyone', desc: 'Dedicated portals for customers, restaurant owners, riders, and admins.' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="bg-white rounded-3xl border border-zinc-200 p-8 sm:p-12">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">About CraveDash</span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-zinc-900 font-display">
          Connecting Great Local Kitchens With Hungry Neighborhoods
        </h1>
        <p className="mt-4 text-zinc-600 leading-relaxed">
          CraveDash is a multi-vendor food delivery platform engineered for transparency, reliability, and speed.
          From discovery and checkout to kitchen preparation, rider dispatch, and OTP-verified delivery, every step
          runs through a single unified backend architecture.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {highlights.map((h) => {
          const Icon = h.icon;
          return (
            <div key={h.title} className="bg-white rounded-2xl border border-zinc-200 p-6">
              <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900">{h.title}</h3>
              <p className="mt-1.5 text-sm text-zinc-600">{h.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

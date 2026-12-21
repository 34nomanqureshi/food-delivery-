import React from 'react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-3xl border border-zinc-200 p-8 sm:p-10 space-y-5 text-sm text-zinc-600 leading-relaxed">
        <h1 className="text-3xl font-extrabold text-zinc-900 font-display">Privacy Policy</h1>
        <p>CraveDash respects your privacy and processes personal information strictly to fulfill food orders, delivery coordination, and platform security.</p>
        <h2 className="text-lg font-bold text-zinc-900">1. Data We Collect</h2>
        <p>Account profile details, saved delivery addresses, order history, and encrypted authentication tokens.</p>
        <h2 className="text-lg font-bold text-zinc-900">2. Payment & Security</h2>
        <p>Online payments are processed through Razorpay with server-side signature verification. Passwords and card credentials are never stored in browser storage.</p>
        <h2 className="text-lg font-bold text-zinc-900">3. Delivery Privacy</h2>
        <p>Customer contact details are shared with assigned delivery partners strictly during active fulfillment according to platform privacy controls.</p>
      </div>
    </div>
  );
}

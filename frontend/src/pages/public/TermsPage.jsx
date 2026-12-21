import React from 'react';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-3xl border border-zinc-200 p-8 sm:p-10 space-y-5 text-sm text-zinc-600 leading-relaxed">
        <h1 className="text-3xl font-extrabold text-zinc-900 font-display">Terms & Conditions</h1>
        <p>By accessing CraveDash as a customer, restaurant partner, or delivery partner, you agree to comply with applicable local regulations and platform policies.</p>
        <h2 className="text-lg font-bold text-zinc-900">1. Pricing & Order Confirmation</h2>
        <p>All menu prices, taxes, delivery charges, and coupon discounts are authoritatively validated by the backend at checkout before order placement.</p>
        <h2 className="text-lg font-bold text-zinc-900">2. Cancellations & Refunds</h2>
        <p>Orders may be cancelled prior to restaurant preparation subject to platform cancellation policy. Eligible refunds are processed back to the original payment method.</p>
        <h2 className="text-lg font-bold text-zinc-900">3. Delivery Verification</h2>
        <p>Customers must provide the delivery OTP to the assigned partner to confirm successful handoff.</p>
      </div>
    </div>
  );
}

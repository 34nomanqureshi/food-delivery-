import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import VegBadge from '../../components/common/VegBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import { updateQuantity, removeFromCart, applyCouponState } from '../../redux/slices/cartSlice';
import { couponService } from '../../services/couponService';
import { formatCurrency, extractApiError } from '../../utils/formatters';

export default function CartPage() {
  const { items, restaurantName, coupon } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState(coupon?.code || '');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
  const tax = Number((subtotal * 0.05).toFixed(2));
  const deliveryFee = subtotal > 499 ? 0 : 29;
  const discount = coupon
    ? coupon.discount_type === 'percentage'
      ? Math.min((subtotal * coupon.discount_value) / 100, coupon.max_discount || 999)
      : Number(coupon.discount_value || 0)
    : 0;
  const total = Math.max(0, subtotal + tax + deliveryFee - discount);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      const res = await couponService.validateCoupon(couponCode.trim().toUpperCase(), subtotal);
      dispatch(applyCouponState(res.data));
      toast.success(`Coupon ${res.data.code} applied!`);
    } catch (err) {
      toast.error(extractApiError(err, 'Invalid or inapplicable coupon code.'));
    } finally {
      setApplyingCoupon(false);
    }
  };

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        description="Browse restaurants and add delicious dishes to start an order."
        actionLabel="Browse Restaurants"
        onAction={() => navigate('/customer/restaurants')}
      />
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white rounded-2xl border border-zinc-200 p-5">
          <h2 className="text-xl font-extrabold text-zinc-900 font-display">Your Cart</h2>
          {restaurantName && <p className="text-xs text-zinc-500 mt-0.5">Ordering from {restaurantName}</p>}

          <div className="mt-5 divide-y divide-zinc-100">
            {items.map((item) => (
              <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80'}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <VegBadge type={item.food_type} />
                      <h4 className="text-sm font-bold text-zinc-900 truncate">{item.name}</h4>
                    </div>
                    <p className="text-xs font-semibold text-zinc-500 mt-1">{formatCurrency(item.price)} each</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="inline-flex items-center border border-zinc-200 rounded-xl bg-zinc-50">
                    <button
                      type="button"
                      onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}
                      className="p-2 text-zinc-600 hover:text-orange-600 cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-2.5 text-sm font-bold text-zinc-900">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                      className="p-2 text-zinc-600 hover:text-orange-600 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="w-20 text-right text-sm font-extrabold text-zinc-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => dispatch(removeFromCart(item.id))}
                    className="p-2 text-zinc-400 hover:text-red-600 cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-zinc-200 p-5 space-y-4">
          <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
            <Tag className="h-4 w-4 text-orange-500" /> Apply Coupon
          </h3>
          <form onSubmit={handleApplyCoupon} className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-orange-500/30"
            />
            <Button type="submit" variant="secondary" size="sm" loading={applyingCoupon}>
              Apply
            </Button>
          </form>
          {coupon && (
            <div className="flex items-center justify-between text-xs bg-emerald-50 text-emerald-700 px-3 py-2 rounded-xl font-semibold">
              <span>Applied: {coupon.code}</span>
              <button type="button" onClick={() => dispatch(applyCouponState(null))} className="underline cursor-pointer">
                Remove
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-5 space-y-3">
          <h3 className="text-base font-bold text-zinc-900">Bill Summary</h3>
          <div className="text-sm space-y-2 text-zinc-600">
            <div className="flex justify-between"><span>Item Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            <div className="flex justify-between"><span>Estimated GST (5%)</span><span>{formatCurrency(tax)}</span></div>
            <div className="flex justify-between"><span>Delivery Fee</span><span>{deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}</span></div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Coupon Discount</span><span>-{formatCurrency(discount)}</span>
              </div>
            )}
            <div className="pt-3 border-t border-zinc-200 flex justify-between text-base font-extrabold text-zinc-900">
              <span>Estimated Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
          <p className="text-[11px] text-zinc-400">Final prices, taxes, and discounts are verified by the backend at checkout.</p>
          <Button onClick={() => navigate('/customer/checkout')} className="w-full mt-2" size="lg">
            Proceed to Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}

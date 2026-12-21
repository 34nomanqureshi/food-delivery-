import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { MapPin, CreditCard, Banknote, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FormInput from '../../components/common/FormInput';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { customerService } from '../../services/customerService';
import { orderService } from '../../services/orderService';
import { clearCartState } from '../../redux/slices/cartSlice';
import { addressSchema } from '../../validations/commonSchemas';
import { formatCurrency, extractApiError } from '../../utils/formatters';

export default function CheckoutPage() {
  const { items, restaurantId, coupon } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(addressSchema), defaultValues: { label: 'home' } });

  const loadAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const res = await customerService.getAddresses();
      const list = Array.isArray(res.data) ? res.data : res.data?.results || [];
      setAddresses(list);
      const def = list.find((a) => a.is_default) || list[0];
      if (def) setSelectedAddressId(def.id);
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to load saved addresses.'));
    } finally {
      setLoadingAddresses(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-zinc-200 p-8 text-center">
        <p className="text-zinc-600 mb-4">Your cart is empty. Add items before checking out.</p>
        <Button onClick={() => navigate('/customer/restaurants')}>Browse Restaurants</Button>
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
  const tax = Number((subtotal * 0.05).toFixed(2));
  const deliveryFee = subtotal > 499 ? 0 : 29;
  const estimatedTotal = subtotal + tax + deliveryFee;

  const handleAddAddress = async (data) => {
    try {
      const res = await customerService.addAddress(data);
      const created = res.data;
      setAddresses((prev) => [...prev, created]);
      setSelectedAddressId(created.id);
      setAddressModalOpen(false);
      reset();
      toast.success('Address saved!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save address.'));
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address.');
      return;
    }

    setPlacingOrder(true);
    try {
      const res = await orderService.createOrder({
        restaurant_id: restaurantId,
        address_id: selectedAddressId,
        payment_method: paymentMethod,
        coupon_code: coupon?.code || null,
        items: items.map((i) => ({ food_id: i.id, quantity: i.quantity })),
      });
      const createdOrder = res.data;
      dispatch(clearCartState());
      toast.success('Order initiated! Proceeding to payment verification.');
      navigate(`/customer/payment/${createdOrder.id}`, { state: { order: createdOrder, paymentMethod } });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to create order with backend. Ensure Django server is running.'));
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        {/* Customer Details */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6">
          <h2 className="text-lg font-bold text-zinc-900">1. Customer Details</h2>
          <p className="text-sm text-zinc-600 mt-1">
            {user?.full_name} • {user?.email} • {user?.phone || 'Phone verified at checkout'}
          </p>
        </div>

        {/* Delivery Address */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900">2. Select Delivery Address</h2>
            <Button variant="outline" size="sm" onClick={() => setAddressModalOpen(true)}>
              <Plus className="h-4 w-4" /> Add New Address
            </Button>
          </div>

          {loadingAddresses ? (
            <LoadingSpinner text="Loading addresses..." />
          ) : addresses.length === 0 ? (
            <p className="text-sm text-zinc-500">No saved addresses found. Add one to continue.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {addresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => setSelectedAddressId(addr.id)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedAddressId === addr.id
                      ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-orange-600">
                      <MapPin className="h-3.5 w-3.5" /> {addr.label}
                    </span>
                    {addr.is_default && <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded-full">Default</span>}
                  </div>
                  <p className="text-sm font-medium text-zinc-800 mt-2">{addr.address_line_1}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{addr.city}, {addr.state} - {addr.pincode}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Payment Method */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-4">
          <h2 className="text-lg font-bold text-zinc-900">3. Payment Method</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('RAZORPAY')}
              className={`p-4 rounded-2xl border text-left flex items-center gap-3 cursor-pointer ${
                paymentMethod === 'RAZORPAY'
                  ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20'
                  : 'border-zinc-200'
              }`}
            >
              <CreditCard className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-bold text-zinc-900">Online Payment (Razorpay)</p>
                <p className="text-xs text-zinc-500">UPI, Cards, Netbanking</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('COD')}
              className={`p-4 rounded-2xl border text-left flex items-center gap-3 cursor-pointer ${
                paymentMethod === 'COD'
                  ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20'
                  : 'border-zinc-200'
              }`}
            >
              <Banknote className="h-5 w-5 text-emerald-600" />
              <div>
                <p className="text-sm font-bold text-zinc-900">Cash on Delivery</p>
                <p className="text-xs text-zinc-500">Pay when order arrives</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 h-fit space-y-4">
        <h3 className="text-lg font-bold text-zinc-900">Order Summary</h3>
        <div className="divide-y divide-zinc-100 text-sm">
          {items.map((item) => (
            <div key={item.id} className="py-2 flex justify-between">
              <span className="text-zinc-700">{item.quantity}x {item.name}</span>
              <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="pt-3 border-t border-zinc-200 space-y-1.5 text-sm text-zinc-600">
          <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(tax)}</span></div>
          <div className="flex justify-between"><span>Delivery Fee</span><span>{deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}</span></div>
          <div className="pt-2 border-t border-zinc-200 flex justify-between text-base font-extrabold text-zinc-900">
            <span>Estimated Payable</span><span>{formatCurrency(estimatedTotal)}</span>
          </div>
        </div>
        <Button onClick={handlePlaceOrder} loading={placingOrder} className="w-full" size="lg">
          Place Order
        </Button>
      </div>

      <Modal isOpen={addressModalOpen} onClose={() => setAddressModalOpen(false)} title="Add Delivery Address">
        <form onSubmit={handleSubmit(handleAddAddress)} className="space-y-4">
          <FormInput
            label="Label"
            name="label"
            as="select"
            options={[
              { value: 'home', label: 'Home' },
              { value: 'office', label: 'Office' },
              { value: 'other', label: 'Other' },
            ]}
            register={register}
            error={errors.label}
          />
          <FormInput label="Street Address" name="address_line_1" register={register} error={errors.address_line_1} />
          <FormInput label="Landmark (Optional)" name="landmark" register={register} error={errors.landmark} />
          <div className="grid grid-cols-2 gap-3">
            <FormInput label="City" name="city" register={register} error={errors.city} />
            <FormInput label="State" name="state" register={register} error={errors.state} />
          </div>
          <FormInput label="Pincode" name="pincode" register={register} error={errors.pincode} />
          <Button type="submit" className="w-full">Save Address</Button>
        </form>
      </Modal>
    </div>
  );
}

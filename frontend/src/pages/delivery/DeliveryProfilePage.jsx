import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { deliveryService } from '../../services/deliveryService';
import { extractApiError } from '../../utils/formatters';

export default function DeliveryProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    vehicle_type: 'bike',
    vehicle_number: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    deliveryService
      .getProfile()
      .then((res) => setForm((f) => ({ ...f, ...res.data })))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await deliveryService.updateProfile(form);
      toast.success('Delivery profile updated!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-5">
      <h2 className="text-xl font-extrabold text-zinc-900 font-display">Delivery Partner Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput label="Full Name" name="full_name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
        <FormInput label="Phone" name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <FormInput label="Vehicle Number" name="vehicle_number" value={form.vehicle_number} onChange={(e) => setForm({ ...form, vehicle_number: e.target.value })} />
        <Button type="submit" loading={saving}>Save Profile</Button>
      </form>
    </div>
  );
}

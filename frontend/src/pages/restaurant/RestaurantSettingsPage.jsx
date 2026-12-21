import React, { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import { restaurantService } from '../../services/restaurantService';
import { extractApiError } from '../../utils/formatters';

export default function RestaurantSettingsPage() {
  const [isOpen, setIsOpen] = useState(true);
  const [autoAccept, setAutoAccept] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await restaurantService.updateOwnerProfile({ is_open: isOpen, auto_accept_orders: autoAccept });
      toast.success('Restaurant settings saved!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-5">
      <h2 className="text-xl font-extrabold text-zinc-900 font-display">Restaurant Settings</h2>

      <label className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 cursor-pointer">
        <div>
          <p className="text-sm font-bold text-zinc-900">Accepting Online Orders</p>
          <p className="text-xs text-zinc-500">Toggle off to temporarily pause incoming orders</p>
        </div>
        <input type="checkbox" checked={isOpen} onChange={(e) => setIsOpen(e.target.checked)} className="h-5 w-5 accent-orange-500" />
      </label>

      <label className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 cursor-pointer">
        <div>
          <p className="text-sm font-bold text-zinc-900">Auto-Accept New Orders</p>
          <p className="text-xs text-zinc-500">Automatically confirm incoming orders when kitchen is active</p>
        </div>
        <input type="checkbox" checked={autoAccept} onChange={(e) => setAutoAccept(e.target.checked)} className="h-5 w-5 accent-orange-500" />
      </label>

      <Button onClick={handleSave} loading={saving}>Save Settings</Button>
    </div>
  );
}

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import { deliveryService } from '../../services/deliveryService';
import { extractApiError } from '../../utils/formatters';

export default function DeliverySettingsPage() {
  const [autoGps, setAutoGps] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await deliveryService.updateProfile({ auto_gps_sync: autoGps, sound_alerts: soundAlerts });
      toast.success('Preferences saved!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-5">
      <h2 className="text-xl font-extrabold text-zinc-900 font-display">Partner Settings</h2>
      <label className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 cursor-pointer">
        <div>
          <p className="text-sm font-bold text-zinc-900">Live GPS Location Sharing</p>
          <p className="text-xs text-zinc-500">Share real-time location while an active delivery is in progress</p>
        </div>
        <input type="checkbox" checked={autoGps} onChange={(e) => setAutoGps(e.target.checked)} className="h-5 w-5 accent-orange-500" />
      </label>
      <label className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 cursor-pointer">
        <div>
          <p className="text-sm font-bold text-zinc-900">Order Alert Sound</p>
          <p className="text-xs text-zinc-500">Play audio notification when new nearby assignments arrive</p>
        </div>
        <input type="checkbox" checked={soundAlerts} onChange={(e) => setSoundAlerts(e.target.checked)} className="h-5 w-5 accent-orange-500" />
      </label>
      <Button onClick={handleSave} loading={saving}>Save Settings</Button>
    </div>
  );
}

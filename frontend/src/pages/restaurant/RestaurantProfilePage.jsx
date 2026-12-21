import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { restaurantService } from '../../services/restaurantService';
import { extractApiError } from '../../utils/formatters';

export default function RestaurantProfilePage() {
  const [profile, setProfile] = useState({
    name: '',
    description: '',
    phone: '',
    address: '',
    opening_hours: '',
    cuisines: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    restaurantService
      .getOwnerProfile()
      .then((res) => setProfile((p) => ({ ...p, ...res.data })))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await restaurantService.updateOwnerProfile(profile);
      toast.success('Restaurant profile updated!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update restaurant profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-3xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-5">
      <h2 className="text-xl font-extrabold text-zinc-900 font-display">Restaurant Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          label="Restaurant Name"
          name="name"
          value={profile.name}
          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
        />
        <FormInput
          label="Description"
          name="description"
          as="textarea"
          value={profile.description}
          onChange={(e) => setProfile({ ...profile, description: e.target.value })}
        />
        <div className="grid sm:grid-cols-2 gap-4">
          <FormInput
            label="Contact Number"
            name="phone"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          />
          <FormInput
            label="Opening & Closing Hours"
            name="opening_hours"
            placeholder="10:00 AM - 11:00 PM"
            value={profile.opening_hours}
            onChange={(e) => setProfile({ ...profile, opening_hours: e.target.value })}
          />
        </div>
        <FormInput
          label="Cuisines (comma separated)"
          name="cuisines"
          value={Array.isArray(profile.cuisines) ? profile.cuisines.join(', ') : profile.cuisines}
          onChange={(e) => setProfile({ ...profile, cuisines: e.target.value })}
        />
        <FormInput
          label="Full Address"
          name="address"
          value={profile.address}
          onChange={(e) => setProfile({ ...profile, address: e.target.value })}
        />
        <Button type="submit" loading={saving}>Save Restaurant Profile</Button>
      </form>
    </div>
  );
}

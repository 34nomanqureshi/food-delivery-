import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { profileSchema } from '../../validations/commonSchemas';
import { customerService } from '../../services/customerService';
import { authService } from '../../services/authService';
import { setUserProfile } from '../../redux/slices/authSlice';
import { extractApiError } from '../../utils/formatters';

export default function ProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [saving, setSaving] = useState(false);
  const [pwdData, setPwdData] = useState({ current_password: '', new_password: '' });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(profileSchema),
    defaultValues: { full_name: user?.full_name || '', phone: user?.phone || '' },
  });

  const onSaveProfile = async (data) => {
    setSaving(true);
    try {
      const res = await customerService.updateProfile(data);
      dispatch(setUserProfile({ ...user, ...res.data }));
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwdData.new_password.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    try {
      await authService.changePassword(pwdData);
      toast.success('Password changed successfully.');
      setPwdData({ current_password: '', new_password: '' });
    } catch (err) {
      toast.error(extractApiError(err, 'Could not change password.'));
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-2xl border border-zinc-200 p-6">
        <h2 className="text-xl font-extrabold text-zinc-900 font-display mb-4">My Profile</h2>
        <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
          <FormInput label="Full Name" name="full_name" register={register} error={errors.full_name} />
          <FormInput label="Mobile Number" name="phone" register={register} error={errors.phone} />
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-zinc-700">Email Address</label>
            <input
              type="text"
              disabled
              value={user?.email || ''}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-100 px-3.5 py-2.5 text-sm text-zinc-500"
            />
          </div>
          <Button type="submit" loading={saving}>Save Changes</Button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-6">
        <h3 className="text-lg font-bold text-zinc-900 mb-4">Change Password</h3>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <FormInput
            label="Current Password"
            name="current_password"
            type="password"
            value={pwdData.current_password}
            onChange={(e) => setPwdData((p) => ({ ...p, current_password: e.target.value }))}
          />
          <FormInput
            label="New Password"
            name="new_password"
            type="password"
            value={pwdData.new_password}
            onChange={(e) => setPwdData((p) => ({ ...p, new_password: e.target.value }))}
          />
          <Button type="submit" variant="secondary">Update Password</Button>
        </form>
      </div>
    </div>
  );
}

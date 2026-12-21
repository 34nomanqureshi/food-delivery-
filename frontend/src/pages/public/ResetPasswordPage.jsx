import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { resetPasswordSchema } from '../../validations/authSchemas';
import { authService } from '../../services/authService';
import { extractApiError } from '../../utils/formatters';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(resetPasswordSchema) });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await authService.resetPassword({
        email: searchParams.get('email') || '',
        ...data,
      });
      toast.success('Password reset successful! Please sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to reset password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-zinc-200 shadow-lg p-8">
        <h1 className="text-2xl font-extrabold text-zinc-900 font-display">Reset Password</h1>
        <p className="text-sm text-zinc-500 mt-1 mb-6">Enter the OTP sent to your email and set a new password.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput label="Verification OTP" name="otp" placeholder="Enter 6-digit OTP" register={register} error={errors.otp} />
          <FormInput label="New Password" name="new_password" type="password" placeholder="••••••••" register={register} error={errors.new_password} />
          <FormInput label="Confirm Password" name="confirm_password" type="password" placeholder="••••••••" register={register} error={errors.confirm_password} />
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Reset Password
          </Button>
        </form>
      </div>
    </div>
  );
}

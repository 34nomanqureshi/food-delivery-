import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { forgotPasswordSchema } from '../../validations/authSchemas';
import { authService } from '../../services/authService';
import { extractApiError } from '../../utils/formatters';

export default function ForgotPasswordPage() {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(forgotPasswordSchema) });

  const onSubmit = async ({ email }) => {
    setSubmitting(true);
    try {
      await authService.forgotPassword(email);
      toast.success('Verification code sent to your email.');
      navigate(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to send reset code.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-zinc-200 shadow-lg p-8">
        <h1 className="text-2xl font-extrabold text-zinc-900 font-display">Forgot Password</h1>
        <p className="text-sm text-zinc-500 mt-1 mb-6">Enter your registered email to receive a password reset OTP.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput label="Email Address" name="email" type="email" placeholder="you@example.com" register={register} error={errors.email} />
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Send Reset OTP
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-500">
          Remembered your password?{' '}
          <Link to="/login" className="font-bold text-orange-600 hover:underline">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

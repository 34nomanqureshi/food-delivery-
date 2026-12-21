import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Flame } from 'lucide-react';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { customerRegisterSchema } from '../../validations/authSchemas';
import { authService } from '../../services/authService';
import { extractApiError } from '../../utils/formatters';

export default function RegisterPage() {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(customerRegisterSchema) });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await authService.registerCustomer(data);
      toast.success('Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(extractApiError(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-zinc-200 shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center mx-auto mb-3">
            <Flame className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-zinc-900 font-display">Create Customer Account</h1>
          <p className="text-sm text-zinc-500 mt-1">Order delicious food from top restaurants</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput label="Full Name" name="full_name" placeholder="Aarav Sharma" register={register} error={errors.full_name} />
          <FormInput label="Email Address" name="email" type="email" placeholder="you@example.com" register={register} error={errors.email} />
          <FormInput label="Mobile Number" name="phone" placeholder="9876543210" register={register} error={errors.phone} />
          <FormInput label="Password" name="password" type="password" placeholder="Min 8 chars, 1 uppercase, 1 digit" register={register} error={errors.password} />
          <FormInput label="Confirm Password" name="confirm_password" type="password" placeholder="Re-enter password" register={register} error={errors.confirm_password} />

          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Sign Up
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-500">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-orange-600 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

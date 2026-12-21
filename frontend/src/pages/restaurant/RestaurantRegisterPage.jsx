import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Store } from 'lucide-react';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { restaurantRegisterSchema } from '../../validations/authSchemas';
import { authService } from '../../services/authService';
import { extractApiError } from '../../utils/formatters';

export default function RestaurantRegisterPage() {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(restaurantRegisterSchema) });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await authService.registerRestaurant(data);
      toast.success('Restaurant registered! Awaiting admin verification.');
      navigate('/restaurant/login');
    } catch (err) {
      toast.error(extractApiError(err, 'Restaurant registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-zinc-200 shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center mx-auto mb-3">
            <Store className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-zinc-900 font-display">Partner Your Restaurant</h1>
          <p className="text-sm text-zinc-500 mt-1">Register your kitchen to start receiving online orders</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput label="Owner Full Name" name="owner_name" register={register} error={errors.owner_name} />
            <FormInput label="Restaurant Name" name="restaurant_name" register={register} error={errors.restaurant_name} />
            <FormInput label="Business Email" name="email" type="email" register={register} error={errors.email} />
            <FormInput label="Contact Phone" name="phone" register={register} error={errors.phone} />
            <FormInput label="City" name="city" register={register} error={errors.city} />
            <FormInput label="FSSAI License Number" name="fssai_license" register={register} error={errors.fssai_license} />
          </div>
          <FormInput label="Full Street Address" name="address" register={register} error={errors.address} />
          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput label="Password" name="password" type="password" register={register} error={errors.password} />
            <FormInput label="Confirm Password" name="confirm_password" type="password" register={register} error={errors.confirm_password} />
          </div>
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Submit Restaurant Application
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-500">
          Already registered?{' '}
          <Link to="/restaurant/login" className="font-bold text-orange-600 hover:underline">Restaurant Login</Link>
        </p>
      </div>
    </div>
  );
}

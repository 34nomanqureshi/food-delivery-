import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Bike } from 'lucide-react';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { deliveryRegisterSchema } from '../../validations/authSchemas';
import { authService } from '../../services/authService';
import { extractApiError } from '../../utils/formatters';

export default function DeliveryRegisterPage() {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(deliveryRegisterSchema),
    defaultValues: { vehicle_type: 'bike' },
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await authService.registerDelivery(data);
      toast.success('Application submitted! Admin will verify your documents.');
      navigate('/delivery/login');
    } catch (err) {
      toast.error(extractApiError(err, 'Delivery registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-zinc-200 shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center mx-auto mb-3">
            <Bike className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-zinc-900 font-display">Ride With CraveDash</h1>
          <p className="text-sm text-zinc-500 mt-1">Earn on every delivery with flexible online/offline hours</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput label="Full Name" name="full_name" register={register} error={errors.full_name} />
            <FormInput label="Email Address" name="email" type="email" register={register} error={errors.email} />
            <FormInput label="Mobile Number" name="phone" register={register} error={errors.phone} />
            <FormInput label="City" name="city" register={register} error={errors.city} />
            <FormInput
              label="Vehicle Type"
              name="vehicle_type"
              as="select"
              options={[
                { value: 'bike', label: 'Motorcycle' },
                { value: 'scooter', label: 'Scooter' },
                { value: 'ev', label: 'Electric Two-Wheeler' },
                { value: 'bicycle', label: 'Bicycle' },
              ]}
              register={register}
              error={errors.vehicle_type}
            />
            <FormInput label="Vehicle Number" name="vehicle_number" placeholder="KA01AB1234" register={register} error={errors.vehicle_number} />
          </div>
          <FormInput label="Driving License Number" name="driving_license" register={register} error={errors.driving_license} />
          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput label="Password" name="password" type="password" register={register} error={errors.password} />
            <FormInput label="Confirm Password" name="confirm_password" type="password" register={register} error={errors.confirm_password} />
          </div>
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Register as Delivery Partner
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-500">
          Already registered?{' '}
          <Link to="/delivery/login" className="font-bold text-orange-600 hover:underline">Delivery Partner Login</Link>
        </p>
      </div>
    </div>
  );
}

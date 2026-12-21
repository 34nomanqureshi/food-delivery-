import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { contactSchema } from '../../validations/commonSchemas';
import { customerService } from '../../services/customerService';
import { extractApiError } from '../../utils/formatters';

export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(contactSchema) });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await customerService.sendContactMessage(data);
      toast.success('Support message sent! Our team will respond shortly.');
      reset();
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to send message right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-3xl border border-zinc-200 p-8 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">Contact Support</h1>
        <p className="text-sm text-zinc-500 mt-1 mb-6">Need help with an order, restaurant onboarding, or delivery partnership?</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput label="Your Name" name="name" placeholder="Full name" register={register} error={errors.name} />
            <FormInput label="Email Address" name="email" type="email" placeholder="you@example.com" register={register} error={errors.email} />
          </div>
          <FormInput label="Subject" name="subject" placeholder="Order issue / Partnership inquiry" register={register} error={errors.subject} />
          <FormInput label="Message" name="message" as="textarea" placeholder="Tell us how we can help..." register={register} error={errors.message} />
          <Button type="submit" loading={submitting} size="lg">
            Send Message
          </Button>
        </form>
      </div>
    </div>
  );
}

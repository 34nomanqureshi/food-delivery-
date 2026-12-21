import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import ImageUploader from '../../components/common/ImageUploader';
import Button from '../../components/common/Button';
import { foodItemSchema } from '../../validations/commonSchemas';
import { foodService } from '../../services/foodService';
import { extractApiError } from '../../utils/formatters';

export default function FoodItemFormPage({ mode = 'add' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [imageFile, setImageFile] = useState(null);
  const [existingUrl, setExistingUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(foodItemSchema),
    defaultValues: { food_type: 'veg', preparation_time_mins: 20, is_available: true },
  });

  useEffect(() => {
    if (mode === 'edit' && id) {
      foodService
        .getFoodDetail(id)
        .then((res) => {
          const item = res.data;
          reset({
            name: item.name,
            category: item.category,
            description: item.description,
            price: item.price,
            discounted_price: item.discounted_price || '',
            food_type: item.food_type || 'veg',
            preparation_time_mins: item.preparation_time_mins || 20,
            is_available: Boolean(item.is_available),
          });
          setExistingUrl(item.image || '');
        })
        .catch((err) => toast.error(extractApiError(err, 'Failed to load dish details.')));
    }
  }, [mode, id, reset]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v !== null && v !== undefined && v !== '') {
          formData.append(k, v);
        }
      });
      if (imageFile) formData.append('image', imageFile);

      if (mode === 'edit' && id) {
        await foodService.updateFood(id, formData);
        toast.success('Food item updated!');
      } else {
        await foodService.createFood(formData);
        toast.success('Food item created!');
      }
      navigate('/restaurant/foods');
    } catch (err) {
      toast.error(extractApiError(err, 'Could not save food item.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-zinc-200 p-6 space-y-6">
      <h2 className="text-xl font-extrabold text-zinc-900 font-display">
        {mode === 'edit' ? 'Edit Food Item' : 'Add New Food Item'}
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <ImageUploader label="Food Image" existingUrl={existingUrl} onChange={setImageFile} />

        <div className="grid sm:grid-cols-2 gap-4">
          <FormInput label="Food Name" name="name" register={register} error={errors.name} />
          <FormInput label="Category" name="category" placeholder="Biryani / Pizza / Desserts" register={register} error={errors.category} />
        </div>

        <FormInput label="Description" name="description" as="textarea" register={register} error={errors.description} />

        <div className="grid sm:grid-cols-3 gap-4">
          <FormInput label="Price (₹)" name="price" type="number" step="0.01" register={register} error={errors.price} />
          <FormInput label="Discounted Price (₹)" name="discounted_price" type="number" step="0.01" register={register} error={errors.discounted_price} />
          <FormInput label="Prep Time (mins)" name="preparation_time_mins" type="number" register={register} error={errors.preparation_time_mins} />
        </div>

        <div className="grid sm:grid-cols-2 gap-4 items-center">
          <FormInput
            label="Food Type"
            name="food_type"
            as="select"
            options={[
              { value: 'veg', label: 'Vegetarian' },
              { value: 'non_veg', label: 'Non-Vegetarian' },
              { value: 'egg', label: 'Contains Egg' },
            ]}
            register={register}
            error={errors.food_type}
          />
          <label className="flex items-center gap-2 pt-5 text-sm font-semibold text-zinc-700 cursor-pointer">
            <input type="checkbox" {...register('is_available')} className="h-4 w-4 accent-orange-500" />
            Available for ordering
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={submitting}>{mode === 'edit' ? 'Update Dish' : 'Add Dish'}</Button>
          <Button variant="outline" onClick={() => navigate('/restaurant/foods')}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}

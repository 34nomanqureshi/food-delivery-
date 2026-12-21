import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { reviewService } from '../../services/reviewService';
import { reviewSchema } from '../../validations/commonSchemas';
import { extractApiError, formatDateTime } from '../../utils/formatters';

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(reviewSchema), defaultValues: { rating: 5 } });

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await reviewService.getMyReviews();
      setReviews(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const onSubmit = async (data) => {
    try {
      await reviewService.submitReview(data);
      toast.success('Review submitted!');
      reset();
      loadReviews();
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to submit review.'));
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">My Reviews</h2>

      <div className="bg-white rounded-2xl border border-zinc-200 p-6">
        <h3 className="text-base font-bold text-zinc-900 mb-3">Write a Review</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Rating (1-5)"
            name="rating"
            as="select"
            options={[5, 4, 3, 2, 1].map((n) => ({ value: n, label: `${n} Stars` }))}
            register={register}
            error={errors.rating}
          />
          <FormInput label="Feedback" name="comment" as="textarea" placeholder="Share your experience..." register={register} error={errors.comment} />
          <Button type="submit">Submit Review</Button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" description="Your submitted restaurant and dish reviews will appear here." />
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white rounded-2xl border border-zinc-200 p-5">
              <div className="flex items-center justify-between">
                <p className="font-bold text-zinc-900">{rev.restaurant_name || 'Order Review'}</p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                  <Star className="h-3.5 w-3.5 fill-current" /> {rev.rating}
                </span>
              </div>
              <p className="text-sm text-zinc-600 mt-2">{rev.comment}</p>
              <p className="text-xs text-zinc-400 mt-2">{formatDateTime(rev.created_at)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

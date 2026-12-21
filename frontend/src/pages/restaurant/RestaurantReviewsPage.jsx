import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { reviewService } from '../../services/reviewService';
import { formatDateTime } from '../../utils/formatters';

export default function RestaurantReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reviewService
      .getRestaurantReviews('me')
      .then((res) => setReviews(Array.isArray(res.data) ? res.data : res.data?.results || []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Customer Reviews</h2>
      {reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" description="Customer ratings and feedback for your restaurant will appear here." />
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white rounded-2xl border border-zinc-200 p-5">
              <div className="flex items-center justify-between">
                <p className="font-bold text-zinc-900">{rev.customer_name || 'Customer'}</p>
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

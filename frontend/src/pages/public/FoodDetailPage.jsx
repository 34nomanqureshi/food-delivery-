import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Star, Clock, ShoppingCart, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { foodService } from '../../services/foodService';
import VegBadge from '../../components/common/VegBadge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { addToCart } from '../../redux/slices/cartSlice';
import { extractApiError, formatCurrency, getDiscountPercent } from '../../utils/formatters';

export default function FoodDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFood = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await foodService.getFoodDetail(id);
      setFood(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load dish details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFood();
  }, [id]);

  if (loading) return <LoadingSpinner fullPage text="Loading dish details..." />;
  if (error) return <div className="max-w-4xl mx-auto p-6"><ErrorMessage message={error} onRetry={loadFood} /></div>;
  if (!food) return null;

  const hasDiscount = food.discounted_price && Number(food.discounted_price) < Number(food.price);
  const effectivePrice = hasDiscount ? food.discounted_price : food.price;
  const pct = getDiscountPercent(food.price, food.discounted_price);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/restaurants" className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-orange-600 mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Restaurants
      </Link>

      <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden grid md:grid-cols-2 shadow-sm">
        <div className="h-72 md:h-auto bg-zinc-100">
          <img
            src={
              food.image ||
              'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'
            }
            alt={food.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <VegBadge type={food.food_type} showLabel />
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold">
                <Star className="h-3.5 w-3.5 fill-current" /> {Number(food.rating || 0).toFixed(1)}
              </span>
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">{food.name}</h1>
            <p className="text-sm font-semibold text-orange-600 mt-1">{food.restaurant_name}</p>
            <p className="mt-4 text-sm text-zinc-600 leading-relaxed">{food.description}</p>

            <div className="mt-5 flex items-center gap-4 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4 text-orange-500" /> Prep time: {food.preparation_time_mins || 20} mins
              </span>
              <span>Category: {food.category}</span>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-100 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-zinc-900">{formatCurrency(effectivePrice)}</span>
                {hasDiscount && <span className="text-sm text-zinc-400 line-through">{formatCurrency(food.price)}</span>}
              </div>
              {pct > 0 && <span className="text-xs font-bold text-emerald-600">You save {pct}%</span>}
            </div>

            <Button
              size="lg"
              disabled={!food.is_available}
              onClick={() => {
                dispatch(addToCart(food));
                toast.success(`${food.name} added to cart`);
              }}
            >
              <ShoppingCart className="h-4 w-4" />
              {food.is_available ? 'Add to Cart' : 'Currently Unavailable'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

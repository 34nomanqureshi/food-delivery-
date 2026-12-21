import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Star, Clock, Bike, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { restaurantService } from '../../services/restaurantService';
import FoodCard from '../../components/common/FoodCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import { addToCart } from '../../redux/slices/cartSlice';
import { extractApiError, formatCurrency } from '../../utils/formatters';

export default function RestaurantDetailPage({ foodDetailBase = '/foods' }) {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [vegFilter, setVegFilter] = useState('all');

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await restaurantService.getRestaurantDetail(id);
      setRestaurant(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load restaurant details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  if (loading) return <LoadingSpinner fullPage text="Loading restaurant menu..." />;
  if (error) return <div className="max-w-5xl mx-auto p-6"><ErrorMessage message={error} onRetry={loadDetail} /></div>;
  if (!restaurant) return null;

  const menu = Array.isArray(restaurant.menu) ? restaurant.menu : [];
  const filteredMenu = vegFilter === 'all' ? menu : menu.filter((m) => m.food_type === vegFilter);

  const handleAdd = (item) => {
    dispatch(addToCart({ ...item, restaurant_id: restaurant.id, restaurant_name: restaurant.name }));
    toast.success(`${item.name} added to cart`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs">
        <div className="h-56 sm:h-72 bg-zinc-200 relative">
          <img
            src={
              restaurant.image ||
              'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
            }
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-5 left-6 right-6 text-white flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-4xl font-extrabold font-display">{restaurant.name}</h1>
              <p className="text-sm text-zinc-200 mt-1">
                {Array.isArray(restaurant.cuisines) ? restaurant.cuisines.join(', ') : restaurant.cuisines}
              </p>
              <p className="text-xs text-zinc-300 mt-1 inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-orange-400" /> {restaurant.address}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white/15 backdrop-blur-md px-4 py-2.5 rounded-2xl">
              <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                <Star className="h-4 w-4 fill-current" /> {Number(restaurant.rating || 0).toFixed(1)}
              </span>
              <span className="text-xs text-zinc-200">({restaurant.total_reviews || 0} reviews)</span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 bg-zinc-50 border-t border-zinc-100 text-sm">
          <div className="flex flex-wrap items-center gap-6 text-zinc-700 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-orange-500" /> {restaurant.delivery_time_mins || 30} mins delivery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Bike className="h-4 w-4 text-orange-500" />
              {Number(restaurant.delivery_fee) === 0
                ? 'Free Delivery'
                : `${formatCurrency(restaurant.delivery_fee)} delivery fee`}
            </span>
            <span className="text-xs text-zinc-500">Hours: {restaurant.opening_hours || '10:00 AM – 11:00 PM'}</span>
          </div>

          <div className="flex items-center gap-2">
            {['all', 'veg', 'non_veg'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setVegFilter(type)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                  vegFilter === type
                    ? 'bg-orange-500 text-white'
                    : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {type.replace('_', '-')}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-extrabold text-zinc-900 font-display mb-4">Menu ({filteredMenu.length} items)</h2>
        {filteredMenu.length === 0 ? (
          <EmptyState title="No menu items match this filter" description="Try switching back to All items." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredMenu.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                onAddToCart={handleAdd}
                detailBasePath={foodDetailBase}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

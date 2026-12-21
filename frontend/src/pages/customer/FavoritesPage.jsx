import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import FoodCard from '../../components/common/FoodCard';
import EmptyState from '../../components/common/EmptyState';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import { customerService } from '../../services/customerService';
import { addToCart } from '../../redux/slices/cartSlice';
import { extractApiError } from '../../utils/formatters';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const res = await customerService.getFavorites();
      setFavorites(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const handleToggle = async (item) => {
    try {
      await customerService.toggleFavorite(item.id);
      setFavorites((prev) => prev.filter((f) => f.id !== item.id));
      toast.success('Removed from favorites');
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to update favorites.'));
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Saved Favorites</h2>
      {loading ? (
        <SkeletonLoader count={4} />
      ) : favorites.length === 0 ? (
        <EmptyState icon={Heart} title="No favorite dishes yet" description="Tap the heart icon on any dish to save it here." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {favorites.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              isFavorite
              onToggleFavorite={handleToggle}
              onAddToCart={(f) => {
                dispatch(addToCart(f));
                toast.success(`${f.name} added to cart`);
              }}
              detailBasePath="/customer/foods"
            />
          ))}
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import SearchBar from '../../components/common/SearchBar';
import FoodCard from '../../components/common/FoodCard';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import { foodService } from '../../services/foodService';
import { addToCart } from '../../redux/slices/cartSlice';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiError } from '../../utils/formatters';

export default function CustomerMenuPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const dispatch = useDispatch();
  const debouncedSearch = useDebounce(search, 300);

  const loadMenu = async () => {
    setLoading(true);
    setError('');
    try {
      const [foodsRes, catsRes] = await Promise.all([
        foodService.listFoods({ search: debouncedSearch || undefined, category: category || undefined }),
        foodService.getCategories(),
      ]);
      setFoods(Array.isArray(foodsRes.data) ? foodsRes.data : foodsRes.data?.results || []);
      setCategories(Array.isArray(catsRes.data) ? catsRes.data : catsRes.data?.results || []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load food menu.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, [debouncedSearch, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Food Menu</h2>
          <p className="text-sm text-zinc-500">Browse all available dishes across restaurants</p>
        </div>
        <SearchBar value={search} onChange={setSearch} placeholder="Search dishes..." className="w-full sm:w-72" />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
            !category ? 'bg-orange-500 text-white' : 'bg-white border border-zinc-200 text-zinc-700'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.name)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              category === cat.name ? 'bg-orange-500 text-white' : 'bg-white border border-zinc-200 text-zinc-700'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {error && <ErrorMessage message={error} onRetry={loadMenu} />}

      {loading ? (
        <SkeletonLoader count={8} />
      ) : foods.length === 0 ? (
        <EmptyState title="No dishes found" description="Try another category or search term." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {foods.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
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

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import SearchBar from '../../components/common/SearchBar';
import RestaurantCard from '../../components/common/RestaurantCard';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import { restaurantService } from '../../services/restaurantService';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiError } from '../../utils/formatters';

export default function RestaurantListPage({ basePath = '/restaurants' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { city } = useSelector((state) => state.location);
  const debouncedSearch = useDebounce(search, 300);

  const loadRestaurants = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await restaurantService.listRestaurants({
        city,
        search: debouncedSearch || undefined,
        category: category || undefined,
      });
      setRestaurants(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to fetch restaurants.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, [city, debouncedSearch, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">
            Restaurants in {city}
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Discover curated kitchens, menus, and fast delivery options</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setSearchParams(val ? { search: val } : {});
            }}
            placeholder="Search restaurants or cuisines..."
            className="w-full sm:w-72"
          />
          {category && (
            <button
              type="button"
              onClick={() => setCategory('')}
              className="px-4 py-2 rounded-xl bg-orange-100 text-orange-700 text-xs font-bold cursor-pointer"
            >
              Filter: {category} ×
            </button>
          )}
        </div>
      </div>

      {error && <ErrorMessage message={error} onRetry={loadRestaurants} />}

      {loading ? (
        <SkeletonLoader count={6} />
      ) : restaurants.length === 0 ? (
        <EmptyState
          title="No restaurants found"
          description="Try clearing your search or switching your delivery city."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setCategory('');
            setSearchParams({});
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} basePath={basePath} />
          ))}
        </div>
      )}
    </div>
  );
}

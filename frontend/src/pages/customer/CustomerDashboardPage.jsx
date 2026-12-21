import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { MapPin, Tag, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import SearchBar from '../../components/common/SearchBar';
import RestaurantCard from '../../components/common/RestaurantCard';
import FoodCard from '../../components/common/FoodCard';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import ErrorMessage from '../../components/common/ErrorMessage';
import { customerService } from '../../services/customerService';
import { addToCart } from '../../redux/slices/cartSlice';
import { extractApiError } from '../../utils/formatters';

export default function CustomerDashboardPage() {
  const { user } = useSelector((state) => state.auth);
  const { city, area } = useSelector((state) => state.location);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [data, setData] = useState({
    featured_restaurants: [],
    categories: [],
    recommended_dishes: [],
    offers: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await customerService.getDashboard();
      setData(res.data || {});
    } catch (err) {
      setError(extractApiError(err, 'Unable to load your dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [city]);

  const handleAdd = (item) => {
    dispatch(addToCart(item));
    toast.success(`${item.name} added to cart`);
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-zinc-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold text-orange-400 inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" /> Delivering to {area}, {city}
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold font-display">
            Welcome back, {user?.full_name || 'Foodie'}!
          </h2>
          <p className="text-sm text-zinc-300 mt-1">Explore top restaurants, curated dishes, and live offers.</p>
        </div>

        <SearchBar
          value={search}
          onChange={setSearch}
          onSubmit={(val) => navigate(`/customer/restaurants?search=${encodeURIComponent(val)}`)}
          placeholder="Search food or restaurants..."
          className="w-full lg:w-80"
        />
      </div>

      {error && <ErrorMessage message={error} onRetry={loadDashboard} />}

      {loading ? (
        <SkeletonLoader count={6} />
      ) : (
        <>
          {/* Categories */}
          {data.categories?.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-extrabold text-zinc-900 font-display">Categories</h3>
                <Link to="/customer/menu" className="text-xs font-bold text-orange-600 inline-flex items-center gap-1">
                  Full Menu <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {data.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/customer/menu?category=${encodeURIComponent(cat.name)}`}
                    className="bg-white rounded-2xl border border-zinc-200 p-3 text-center hover:border-orange-400 transition-colors"
                  >
                    <img
                      src={
                        cat.image ||
                        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80'
                      }
                      alt={cat.name}
                      className="w-14 h-14 rounded-full object-cover mx-auto"
                    />
                    <p className="mt-2 text-xs font-bold text-zinc-800">{cat.name}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Special Offers */}
          {data.offers?.length > 0 && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.offers.map((offer) => (
                <div key={offer.id || offer.code} className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center">
                      <Tag className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-zinc-900">Code: {offer.code}</p>
                      <p className="text-xs text-zinc-600">
                        {offer.discount_type === 'percentage' ? `${offer.discount_value}% off` : `₹${offer.discount_value} off`} above ₹{offer.min_order_amount}
                      </p>
                    </div>
                  </div>
                  <Link to="/customer/cart" className="text-xs font-bold text-orange-600 hover:underline">
                    Apply in Cart
                  </Link>
                </div>
              ))}
            </section>
          )}

          {/* Featured Restaurants */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-zinc-900 font-display">Featured Restaurants</h3>
              <Link to="/customer/restaurants" className="text-xs font-bold text-orange-600 inline-flex items-center gap-1">
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(data.featured_restaurants || []).map((r) => (
                <RestaurantCard key={r.id} restaurant={r} basePath="/customer/restaurants" />
              ))}
            </div>
          </section>

          {/* Recommended Dishes */}
          <section>
            <h3 className="text-lg font-extrabold text-zinc-900 font-display mb-4">Recommended Dishes</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {(data.recommended_dishes || []).map((item) => (
                <FoodCard
                  key={item.id}
                  item={item}
                  onAddToCart={handleAdd}
                  detailBasePath="/customer/foods"
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

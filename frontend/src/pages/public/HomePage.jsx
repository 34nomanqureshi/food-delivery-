import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { MapPin, Search, Sparkles, ShieldCheck, Clock, ArrowRight, Quote, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import RestaurantCard from '../../components/common/RestaurantCard';
import FoodCard from '../../components/common/FoodCard';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import ErrorMessage from '../../components/common/ErrorMessage';
import { restaurantService } from '../../services/restaurantService';
import { foodService } from '../../services/foodService';
import { couponService } from '../../services/couponService';
import { addToCart } from '../../redux/slices/cartSlice';
import { setLocation } from '../../redux/slices/locationSlice';
import { DEFAULT_CITIES } from '../../utils/constants';
import { extractApiError } from '../../utils/formatters';

const TESTIMONIALS = [
  {
    name: 'Ananya Verma',
    city: 'Bengaluru',
    quote: 'Live tracking is super accurate and the restaurant variety in Indiranagar is unmatched!',
  },
  {
    name: 'Rohan Mehta',
    city: 'Mumbai',
    quote: 'Checkout takes seconds, coupons apply cleanly, and OTP handoff gives real peace of mind.',
  },
  {
    name: 'Karthik Nair',
    city: 'Hyderabad',
    quote: 'My go-to app for late-night biryani cravings. Always hot and on time.',
  },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { city } = useSelector((state) => state.location);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [restRes, foodRes, catRes, couponRes] = await Promise.all([
        restaurantService.listRestaurants({ city }),
        foodService.listFoods({ limit: 8 }),
        foodService.getCategories(),
        couponService.getActiveCoupons().catch(() => ({ data: [] })),
      ]);
      setRestaurants(Array.isArray(restRes.data) ? restRes.data : restRes.data?.results || []);
      setFoods(Array.isArray(foodRes.data) ? foodRes.data : foodRes.data?.results || []);
      setCategories(Array.isArray(catRes.data) ? catRes.data : catRes.data?.results || []);
      setCoupons(Array.isArray(couponRes.data) ? couponRes.data : couponRes.data?.results || []);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load restaurants and dishes from backend.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [city]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/restaurants?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleAdd = (item) => {
    dispatch(addToCart(item));
    toast.success(`${item.name} added to cart`);
  };

  const featuredRestaurants = restaurants.filter((r) => r.is_featured).length > 0
    ? restaurants.filter((r) => r.is_featured)
    : restaurants.slice(0, 3);
  const topRated = [...restaurants].sort((a, b) => Number(b.rating) - Number(a.rating)).slice(0, 3);

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Section */}
      <section className="bg-zinc-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(249,115,22,0.22),_transparent_55%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 relative grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold mb-4">
              <Sparkles className="h-3.5 w-3.5" /> Fast, Fresh & Live-Tracked Delivery
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight leading-tight">
              Craving something delicious in <span className="text-orange-500">{city}</span>?
            </h1>
            <p className="mt-4 text-zinc-300 text-base sm:text-lg max-w-xl">
              Order from top-rated local restaurants, apply instant offers, and track your meal from kitchen to doorstep in real time.
            </p>

            {/* Location + Search Bar */}
            <form onSubmit={handleSearch} className="mt-8 bg-white rounded-2xl p-2 shadow-xl flex flex-col sm:flex-row gap-2">
              <div className="flex items-center gap-2 px-3 py-2 border-b sm:border-b-0 sm:border-r border-zinc-200 sm:w-44">
                <MapPin className="h-4 w-4 text-orange-500 shrink-0" />
                <select
                  value={city}
                  onChange={(e) => dispatch(setLocation({ city: e.target.value, area: 'Central' }))}
                  className="w-full text-sm font-semibold text-zinc-800 bg-transparent focus:outline-none cursor-pointer"
                >
                  {DEFAULT_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1 flex items-center gap-2 px-3">
                <Search className="h-4 w-4 text-zinc-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for restaurants, biryani, pizza, dosa..."
                  className="w-full py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Find Food
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-orange-400" /> 25-min avg delivery</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-400" /> OTP verified handoff</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80"
              alt="Gourmet spread"
              className="rounded-2xl h-56 w-full object-cover shadow-lg"
            />
            <img
              src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80"
              alt="Artisan pizza"
              className="rounded-2xl h-56 w-full object-cover shadow-lg mt-6"
            />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {error && <ErrorMessage message={error} onRetry={loadData} />}

        {/* Promotional Banners / Offers */}
        {coupons.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {coupons.slice(0, 2).map((c, idx) => (
              <div
                key={c.id || c.code}
                className={`rounded-2xl p-6 text-white flex items-center justify-between gap-4 ${
                  idx === 0 ? 'bg-gradient-to-r from-orange-500 to-amber-500' : 'bg-gradient-to-r from-zinc-800 to-zinc-900'
                }`}
              >
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">
                    <Tag className="h-3 w-3" /> Special Offer
                  </span>
                  <h3 className="text-xl font-extrabold mt-2 font-display">
                    {c.discount_type === 'percentage' ? `${c.discount_value}% OFF` : `FLAT ₹${c.discount_value} OFF`}
                  </h3>
                  <p className="text-xs text-white/90 mt-1">Use code <span className="font-bold underline">{c.code}</span> on orders above ₹{c.min_order_amount}</p>
                </div>
                <Link
                  to="/restaurants"
                  className="px-4 py-2 rounded-xl bg-white text-zinc-900 text-xs font-bold shrink-0 hover:bg-zinc-100"
                >
                  Order Now
                </Link>
              </div>
            ))}
          </section>
        )}

        {/* Categories */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Popular Food Categories</h2>
              <p className="text-sm text-zinc-500">Explore dishes by your favorite cuisine</p>
            </div>
            <Link to="/restaurants" className="text-sm font-bold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <SkeletonLoader count={3} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/restaurants?category=${encodeURIComponent(cat.name)}`}
                  className="group bg-white rounded-2xl border border-zinc-200 p-3 text-center hover:border-orange-400 hover:shadow-md transition-all"
                >
                  <img
                    src={
                      cat.image ||
                      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80'
                    }
                    alt={cat.name}
                    className="w-20 h-20 rounded-full object-cover mx-auto group-hover:scale-105 transition-transform"
                  />
                  <p className="mt-2.5 text-sm font-bold text-zinc-800 group-hover:text-orange-600">{cat.name}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Featured Restaurants */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Featured Restaurants</h2>
              <p className="text-sm text-zinc-500">Handpicked kitchens delivering fast near {city}</p>
            </div>
            <Link to="/restaurants" className="text-sm font-bold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1">
              Explore All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <SkeletonLoader count={3} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredRestaurants.map((r) => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </div>
          )}
        </section>

        {/* Top Rated */}
        <section>
          <h2 className="text-2xl font-extrabold text-zinc-900 font-display mb-6">Top-Rated Near You</h2>
          {loading ? (
            <SkeletonLoader count={3} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {topRated.map((r) => (
                <RestaurantCard key={`top-${r.id}`} restaurant={r} />
              ))}
            </div>
          )}
        </section>

        {/* Popular Dishes */}
        <section>
          <h2 className="text-2xl font-extrabold text-zinc-900 font-display mb-6">Popular Dishes</h2>
          {loading ? (
            <SkeletonLoader count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {foods.slice(0, 8).map((item) => (
                <FoodCard key={item.id} item={item} onAddToCart={handleAdd} />
              ))}
            </div>
          )}
        </section>

        {/* Testimonials */}
        <section className="bg-white rounded-3xl border border-zinc-200 p-8 sm:p-10">
          <h2 className="text-2xl font-extrabold text-zinc-900 font-display text-center">Loved by Foodies Across India</h2>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="bg-slate-50 rounded-2xl p-6 border border-zinc-100">
                <Quote className="h-6 w-6 text-orange-500 mb-3" />
                <p className="text-sm text-zinc-700 leading-relaxed">"{t.quote}"</p>
                <p className="mt-4 text-sm font-bold text-zinc-900">{t.name}</p>
                <p className="text-xs text-zinc-500">{t.city}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { MapPin, ShoppingCart, Menu, X, Flame, LogOut, User, ChevronDown } from 'lucide-react';
import { DEFAULT_CITIES, ROLE_DASHBOARD_PATHS } from '../../utils/constants';
import { setLocation } from '../../redux/slices/locationSlice';
import { logoutUser } from '../../redux/slices/authSlice';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { items: cartItems } = useSelector((state) => state.cart);
  const { city } = useSelector((state) => state.location);

  const cartCount = cartItems.reduce((sum, i) => sum + (i.quantity || 1), 0);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  const dashboardPath = user?.role ? ROLE_DASHBOARD_PATHS[user.role] : '/customer/dashboard';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-sm shadow-orange-500/30">
              <Flame className="h-5 w-5" />
            </div>
            <span className="text-xl font-extrabold font-display tracking-tight text-zinc-900">
              Crave<span className="text-orange-500">Dash</span>
            </span>
          </Link>

          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setLocOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/70 text-sm font-semibold text-zinc-800 cursor-pointer"
            >
              <MapPin className="h-4 w-4 text-orange-500" />
              <span>{city}</span>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
            </button>
            {locOpen && (
              <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-zinc-200 py-1.5 z-50">
                {DEFAULT_CITIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      dispatch(setLocation({ city: c, area: 'Central' }));
                      setLocOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-orange-50 hover:text-orange-600 cursor-pointer ${
                      c === city ? 'font-bold text-orange-600 bg-orange-50/50' : 'text-zinc-700'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-zinc-600">
          <Link to="/" className="hover:text-orange-600 transition-colors">
            Home
          </Link>
          <Link to="/restaurants" className="hover:text-orange-600 transition-colors">
            Restaurants
          </Link>
          <Link to="/about" className="hover:text-orange-600 transition-colors">
            About Us
          </Link>
          <Link to="/contact" className="hover:text-orange-600 transition-colors">
            Contact
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/customer/cart"
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-zinc-200 hover:border-orange-300 hover:bg-orange-50/50 text-sm font-semibold text-zinc-800 transition-colors"
          >
            <ShoppingCart className="h-4 w-4 text-orange-500" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-orange-500 text-white text-xs font-bold leading-none">
                {cartCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold transition-colors"
              >
                <User className="h-4 w-4" />
                {user?.full_name?.split(' ')[0] || 'Dashboard'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-xl border border-zinc-200 text-zinc-600 hover:text-red-600 hover:border-red-200 cursor-pointer"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold shadow-sm shadow-orange-500/20 transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          className="md:hidden p-2 rounded-xl text-zinc-700 hover:bg-zinc-100 cursor-pointer"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2 text-sm font-semibold text-zinc-700">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-2">
              Home
            </Link>
            <Link to="/restaurants" onClick={() => setMobileOpen(false)} className="py-2">
              Restaurants
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="py-2">
              About Us
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="py-2">
              Contact
            </Link>
            <Link to="/customer/cart" onClick={() => setMobileOpen(false)} className="py-2 text-orange-600">
              Cart ({cartCount})
            </Link>
          </div>
          <div className="pt-3 border-t border-zinc-100 flex gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-zinc-900 text-white text-sm font-semibold"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl border border-zinc-300 text-zinc-800 text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-orange-500 text-white text-sm font-semibold"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

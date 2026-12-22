import React, { useState, useEffect } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  Home,
  Store,
  UtensilsCrossed,
  ShoppingCart,
  Package,
  MapPin,
  User,
  Star,
  Bell,
  Heart,
} from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';
import SupportChatbot from '../components/customer/SupportChatbot';
import { useAuth } from '../hooks/useAuth';
import { fetchNotifications, markAllNotificationsRead } from '../redux/slices/notificationSlice';

const CUSTOMER_NAV = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customer/home', label: 'Discover Food', icon: Home },
  { to: '/customer/restaurants', label: 'Browse Restaurants', icon: Store },
  { to: '/customer/menu', label: 'Food Menu', icon: UtensilsCrossed },
  { to: '/customer/cart', label: 'Shopping Cart', icon: ShoppingCart },
  { to: '/customer/orders', label: 'My Orders', icon: Package },
  { to: '/customer/addresses', label: 'Manage Addresses', icon: MapPin },
  { to: '/customer/favorites', label: 'Favorites', icon: Heart },
  { to: '/customer/reviews', label: 'My Reviews', icon: Star },
  { to: '/customer/notifications', label: 'Notifications', icon: Bell },
  { to: '/customer/profile', label: 'My Profile', icon: User },
];

export default function CustomerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const dispatch = useDispatch();
  const { items: notifications } = useSelector((state) => state.notifications);
  const { items: cartItems } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const cartCount = cartItems.reduce((sum, i) => sum + (i.quantity || 1), 0);

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        brandSubtitle="Customer Panel"
        navItems={CUSTOMER_NAV}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={() => logout('/login')}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title="Customer Portal"
          user={user}
          onMenuClick={() => setSidebarOpen(true)}
          notifications={notifications}
          onMarkAllRead={() => dispatch(markAllNotificationsRead())}
          notificationPath="/customer/notifications"
          rightSlot={
            <Link
              to="/customer/cart"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 text-orange-600 text-xs font-bold hover:bg-orange-100"
            >
              <ShoppingCart className="h-4 w-4" />
              Cart ({cartCount})
            </Link>
          }
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
      <SupportChatbot />
    </div>
  );
}

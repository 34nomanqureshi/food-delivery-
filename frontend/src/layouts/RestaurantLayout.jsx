import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  Store,
  Utensils,
  PlusCircle,
  Tags,
  ClipboardList,
  BarChart3,
  Wallet,
  Star,
  Bell,
  Settings,
} from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../hooks/useAuth';
import { fetchNotifications, markAllNotificationsRead } from '../redux/slices/notificationSlice';

const RESTAURANT_NAV = [
  { to: '/restaurant/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/restaurant/orders', label: 'Manage Orders', icon: ClipboardList },
  { to: '/restaurant/foods', label: 'Manage Food Items', icon: Utensils, end: true },
  { to: '/restaurant/foods/add', label: 'Add Food Item', icon: PlusCircle },
  { to: '/restaurant/categories', label: 'Food Categories', icon: Tags },
  { to: '/restaurant/reports', label: 'Sales Reports', icon: BarChart3 },
  { to: '/restaurant/earnings', label: 'Earnings', icon: Wallet },
  { to: '/restaurant/reviews', label: 'Restaurant Reviews', icon: Star },
  { to: '/restaurant/notifications', label: 'Notifications', icon: Bell },
  { to: '/restaurant/profile', label: 'Restaurant Profile', icon: Store },
  { to: '/restaurant/settings', label: 'Settings', icon: Settings },
];

export default function RestaurantLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const dispatch = useDispatch();
  const { items: notifications } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        brandSubtitle="Restaurant Partner"
        navItems={RESTAURANT_NAV}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={() => logout('/restaurant/login')}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title="Restaurant Management"
          user={user}
          onMenuClick={() => setSidebarOpen(true)}
          notifications={notifications}
          onMarkAllRead={() => dispatch(markAllNotificationsRead())}
          notificationPath="/restaurant/notifications"
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

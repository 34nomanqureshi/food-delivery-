import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  Radar,
  Bike,
  History,
  Wallet,
  User,
  Bell,
  Settings,
} from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../hooks/useAuth';
import { fetchNotifications, markAllNotificationsRead } from '../redux/slices/notificationSlice';

const DELIVERY_NAV = [
  { to: '/delivery/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/delivery/available', label: 'Available Orders', icon: Radar },
  { to: '/delivery/assigned', label: 'Assigned Deliveries', icon: Bike },
  { to: '/delivery/history', label: 'Delivery History', icon: History },
  { to: '/delivery/earnings', label: 'Earnings', icon: Wallet },
  { to: '/delivery/notifications', label: 'Notifications', icon: Bell },
  { to: '/delivery/profile', label: 'Profile', icon: User },
  { to: '/delivery/settings', label: 'Settings', icon: Settings },
];

export default function DeliveryLayout() {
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
        brandSubtitle="Delivery Partner"
        navItems={DELIVERY_NAV}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={() => logout('/delivery/login')}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title="Delivery Partner Hub"
          user={user}
          onMenuClick={() => setSidebarOpen(true)}
          notifications={notifications}
          onMarkAllRead={() => dispatch(markAllNotificationsRead())}
          notificationPath="/delivery/notifications"
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

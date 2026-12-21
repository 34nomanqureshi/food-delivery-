import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  Users,
  Store,
  CheckSquare,
  Bike,
  ClipboardList,
  Tags,
  UtensilsCrossed,
  Ticket,
  Percent,
  CreditCard,
  RotateCcw,
  Landmark,
  Star,
  LifeBuoy,
  BarChart3,
  User,
  Settings,
} from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../hooks/useAuth';
import { fetchNotifications, markAllNotificationsRead } from '../redux/slices/notificationSlice';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/customers', label: 'Manage Customers', icon: Users },
  { to: '/admin/restaurants', label: 'Manage Restaurants', icon: Store, end: true },
  { to: '/admin/restaurants/approvals', label: 'Restaurant Approvals', icon: CheckSquare },
  { to: '/admin/delivery-partners', label: 'Delivery Partners', icon: Bike, end: true },
  { to: '/admin/delivery-partners/approvals', label: 'Delivery Approvals', icon: CheckSquare },
  { to: '/admin/orders', label: 'Manage Orders', icon: ClipboardList },
  { to: '/admin/categories', label: 'Food Categories', icon: Tags },
  { to: '/admin/cuisines', label: 'Manage Cuisines', icon: UtensilsCrossed },
  { to: '/admin/coupons', label: 'Manage Coupons', icon: Ticket },
  { to: '/admin/offers', label: 'Manage Offers', icon: Percent },
  { to: '/admin/payments', label: 'Manage Payments', icon: CreditCard },
  { to: '/admin/refunds', label: 'Manage Refunds', icon: RotateCcw },
  { to: '/admin/settlements/restaurants', label: 'Restaurant Settlements', icon: Landmark },
  { to: '/admin/settlements/delivery', label: 'Delivery Settlements', icon: Landmark },
  { to: '/admin/reviews', label: 'Reviews Management', icon: Star },
  { to: '/admin/support', label: 'Support Tickets', icon: LifeBuoy },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/profile', label: 'Admin Profile', icon: User },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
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
        brandSubtitle="Super Admin"
        navItems={ADMIN_NAV}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={() => logout('/admin/login')}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title="Platform Administration"
          user={user}
          onMenuClick={() => setSidebarOpen(true)}
          notifications={notifications}
          onMarkAllRead={() => dispatch(markAllNotificationsRead())}
          notificationPath="/admin/settings"
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDateTime } from '../../utils/formatters';

export default function NotificationDropdown({
  notifications = [],
  onMarkAllRead,
  viewAllPath = '/customer/notifications',
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2 rounded-xl text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-zinc-200 z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
            <span className="text-sm font-bold text-zinc-900">Notifications</span>
            {unreadCount > 0 && onMarkAllRead && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs font-semibold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-zinc-100">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-xs text-zinc-500">No notifications yet</p>
            ) : (
              notifications.slice(0, 5).map((item) => (
                <div key={item.id} className={`px-4 py-3 text-xs ${!item.is_read ? 'bg-orange-50/40' : ''}`}>
                  <p className="font-semibold text-zinc-800">{item.title}</p>
                  <p className="text-zinc-600 mt-0.5">{item.message}</p>
                  <p className="text-zinc-400 mt-1 text-[11px]">{formatDateTime(item.created_at)}</p>
                </div>
              ))
            )}
          </div>
          <Link
            to={viewAllPath}
            onClick={() => setOpen(false)}
            className="block text-center py-2.5 text-xs font-semibold text-orange-600 bg-zinc-50 hover:bg-zinc-100 border-t border-zinc-100"
          >
            View All Notifications
          </Link>
        </div>
      )}
    </div>
  );
}

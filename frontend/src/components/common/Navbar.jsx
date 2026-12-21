import React from 'react';
import { Menu } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';

export default function Navbar({
  title,
  user,
  onMenuClick,
  notifications = [],
  onMarkAllRead,
  notificationPath,
  rightSlot,
}) {
  return (
    <header className="h-16 bg-white border-b border-zinc-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl text-zinc-600 hover:bg-zinc-100 cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-zinc-900 font-display truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {rightSlot}
        <NotificationDropdown
          notifications={notifications}
          onMarkAllRead={onMarkAllRead}
          viewAllPath={notificationPath}
        />
        <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-zinc-200">
          <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center uppercase">
            {(user?.full_name || user?.email || 'U').slice(0, 2)}
          </div>
          <div className="text-xs leading-tight">
            <p className="font-bold text-zinc-900">{user?.full_name || 'User'}</p>
            <p className="text-zinc-500 capitalize">{user?.role || 'Member'}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

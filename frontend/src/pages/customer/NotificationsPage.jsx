import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Bell, CheckCheck } from 'lucide-react';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import { fetchNotifications, markAllNotificationsRead } from '../../redux/slices/notificationSlice';
import { formatDateTime } from '../../utils/formatters';

export default function NotificationsPage() {
  const { items } = useSelector((state) => state.notifications);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Notifications</h2>
          <p className="text-sm text-zinc-500">Real-time updates for orders, offers, and account activity</p>
        </div>
        {items.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => dispatch(markAllNotificationsRead())}>
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Bell} title="All caught up" description="You have no new notifications." />
      ) : (
        <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100">
          {items.map((n) => (
            <div key={n.id} className={`p-5 ${!n.is_read ? 'bg-orange-50/40' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-zinc-900">{n.title}</h4>
                <span className="text-xs text-zinc-400">{formatDateTime(n.created_at)}</span>
              </div>
              <p className="text-sm text-zinc-600 mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

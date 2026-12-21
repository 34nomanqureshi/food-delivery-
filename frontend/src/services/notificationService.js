import api, { USE_MOCK_API } from './api';
import { mockStore, mockSuccess } from './mock/mockHandler';

export const notificationService = {
  getNotifications: () => {
    if (USE_MOCK_API) return mockSuccess(mockStore.notifications);
    return api.get('/notifications/');
  },
  markAllRead: () => {
    if (USE_MOCK_API) {
      mockStore.notifications = mockStore.notifications.map((n) => ({ ...n, is_read: true }));
      return mockSuccess({ updated: true });
    }
    return api.post('/notifications/mark-all-read/');
  },
  markRead: (id) => api.post(`/notifications/${id}/read/`),
};

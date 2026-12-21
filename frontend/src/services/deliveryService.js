import api, { USE_MOCK_API } from './api';
import { mockStore, mockSuccess } from './mock/mockHandler';

export const deliveryService = {
  getDashboard: () => {
    if (USE_MOCK_API) {
      return mockSuccess({
        is_online: true,
        total_deliveries: 342,
        today_deliveries: 9,
        pending_deliveries: 1,
        completed_deliveries: 341,
        today_earnings: 765,
        total_earnings: 48290,
      });
    }
    return api.get('/delivery/dashboard/');
  },
  toggleAvailability: (isOnline) => api.post('/delivery/availability/', { is_online: isOnline }),
  updateLocation: (lat, lng) => api.post('/delivery/location/', { latitude: lat, longitude: lng }),
  getAvailableOrders: () => {
    if (USE_MOCK_API) return mockSuccess(mockStore.orders);
    return api.get('/delivery/available/');
  },
  getAssignedDeliveries: () => {
    if (USE_MOCK_API) return mockSuccess(mockStore.orders);
    return api.get('/delivery/assigned/');
  },
  getDeliveryDetail: (id) => {
    if (USE_MOCK_API) return mockSuccess(mockStore.orders[0]);
    return api.get(`/delivery/assignments/${id}/`);
  },
  respondToAssignment: (id, action, reason = '') =>
    api.post(`/delivery/assignments/${id}/${action}/`, { reason }),
  confirmPickup: (id) => api.post(`/delivery/assignments/${id}/pickup/`),
  markOutForDelivery: (id) => api.post(`/delivery/assignments/${id}/out-for-delivery/`),
  verifyOtpAndComplete: (id, otp) => api.post(`/delivery/assignments/${id}/complete/`, { otp }),
  getHistory: () => {
    if (USE_MOCK_API) return mockSuccess(mockStore.orders);
    return api.get('/delivery/history/');
  },
  getEarnings: () => api.get('/delivery/earnings/'),
  getProfile: () => api.get('/delivery/profile/'),
  updateProfile: (payload) => api.patch('/delivery/profile/', payload),
};

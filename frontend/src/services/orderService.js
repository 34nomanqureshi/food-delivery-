import api, { USE_MOCK_API } from './api';
import { mockStore, mockSuccess } from './mock/mockHandler';

export const orderService = {
  createOrder: (payload) => api.post('/orders/checkout/', payload),
  getMyOrders: (params = {}) => {
    if (USE_MOCK_API) return mockSuccess(mockStore.orders);
    return api.get('/orders/', { params });
  },
  getOrderDetail: (orderId) => {
    if (USE_MOCK_API) {
      const order = mockStore.orders.find((o) => String(o.id) === String(orderId)) || mockStore.orders[0];
      return mockSuccess(order);
    }
    return api.get(`/orders/${orderId}/`);
  },
  cancelOrder: (orderId, reason) => api.post(`/orders/${orderId}/cancel/`, { reason }),
  reorder: (orderId) => api.post(`/orders/${orderId}/reorder/`),
  getTrackingStatus: (orderId) => api.get(`/orders/${orderId}/track/`),
};

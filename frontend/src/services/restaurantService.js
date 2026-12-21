import api, { USE_MOCK_API } from './api';
import { mockStore, mockSuccess } from './mock/mockHandler';

export const restaurantService = {
  listRestaurants: (params = {}) => {
    if (USE_MOCK_API) {
      let list = [...mockStore.restaurants];
      if (params.search) {
        const q = params.search.toLowerCase();
        list = list.filter((r) => r.name.toLowerCase().includes(q) || r.cuisines.join(',').toLowerCase().includes(q));
      }
      return mockSuccess(list);
    }
    return api.get('/restaurants/', { params });
  },
  getRestaurantDetail: (slugOrId) => {
    if (USE_MOCK_API) {
      const found = mockStore.restaurants.find(
        (r) => String(r.id) === String(slugOrId) || r.slug === slugOrId
      ) || mockStore.restaurants[0];
      const menu = mockStore.foods.filter((f) => f.restaurant_id === found?.id);
      return mockSuccess({ ...found, menu });
    }
    return api.get(`/restaurants/${slugOrId}/`);
  },
  getOwnerDashboard: () => {
    if (USE_MOCK_API) {
      return mockSuccess({
        total_orders: 1248,
        today_orders: 38,
        pending_orders: 6,
        completed_orders: 1190,
        cancelled_orders: 52,
        total_sales: 482500,
        monthly_revenue: [
          { month: 'Jul', revenue: 54000 },
          { month: 'Aug', revenue: 62000 },
          { month: 'Sep', revenue: 59000 },
          { month: 'Oct', revenue: 74000 },
          { month: 'Nov', revenue: 81000 },
          { month: 'Dec', revenue: 92500 },
        ],
        recent_orders: mockStore.orders,
      });
    }
    return api.get('/restaurants/owner/dashboard/');
  },
  getOwnerProfile: () => api.get('/restaurants/owner/profile/'),
  updateOwnerProfile: (payload) => api.patch('/restaurants/owner/profile/', payload),
  getOwnerOrders: (params = {}) => {
    if (USE_MOCK_API) return mockSuccess(mockStore.orders);
    return api.get('/restaurants/owner/orders/', { params });
  },
  updateOrderStatus: (orderId, action, reason = '') =>
    api.post(`/restaurants/owner/orders/${orderId}/${action}/`, { reason }),
  getSalesReports: (params = {}) => api.get('/restaurants/owner/reports/', { params }),
  getEarnings: () => api.get('/restaurants/owner/earnings/'),
};

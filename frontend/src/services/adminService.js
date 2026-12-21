import api, { USE_MOCK_API } from './api';
import { mockStore, mockSuccess } from './mock/mockHandler';

export const adminService = {
  getDashboard: () => {
    if (USE_MOCK_API) {
      return mockSuccess({
        total_customers: 4820,
        total_restaurants: 186,
        total_delivery_partners: 312,
        total_orders: 19450,
        total_revenue: 6850400,
        platform_commission: 1027560,
        pending_restaurant_approvals: 7,
        pending_delivery_approvals: 14,
        monthly_revenue: [
          { month: 'Jul', revenue: 720000 },
          { month: 'Aug', revenue: 845000 },
          { month: 'Sep', revenue: 910000 },
          { month: 'Oct', revenue: 1120000 },
          { month: 'Nov', revenue: 1290000 },
          { month: 'Dec', revenue: 1465400 },
        ],
        daily_orders: [
          { day: 'Mon', orders: 420 },
          { day: 'Tue', orders: 495 },
          { day: 'Wed', orders: 510 },
          { day: 'Thu', orders: 560 },
          { day: 'Fri', orders: 740 },
          { day: 'Sat', orders: 920 },
          { day: 'Sun', orders: 880 },
        ],
      });
    }
    return api.get('/admin/dashboard/');
  },
  getCustomers: (params) => api.get('/admin/customers/', { params }),
  toggleCustomerStatus: (id, active) => api.patch(`/admin/customers/${id}/`, { is_active: active }),
  getRestaurants: (params) => api.get('/admin/restaurants/', { params }),
  approveRestaurant: (id, approved, reason = '') =>
    api.post(`/admin/restaurants/${id}/${approved ? 'approve' : 'reject'}/`, { reason }),
  getDeliveryPartners: (params) => api.get('/admin/delivery-partners/', { params }),
  approveDeliveryPartner: (id, approved, reason = '') =>
    api.post(`/admin/delivery-partners/${id}/${approved ? 'approve' : 'reject'}/`, { reason }),
  getOrders: (params) => {
    if (USE_MOCK_API) return mockSuccess(mockStore.orders);
    return api.get('/admin/orders/', { params });
  },
  getOrderDetail: (orderId) => api.get(`/admin/orders/${orderId}/`),
  getCuisines: () => api.get('/admin/cuisines/'),
  createCuisine: (payload) => api.post('/admin/cuisines/', payload),
  deleteCuisine: (id) => api.delete(`/admin/cuisines/${id}/`),
  getOffers: () => api.get('/admin/offers/'),
  createOffer: (payload) => api.post('/admin/offers/', payload),
  getPayments: () => api.get('/admin/payments/'),
  getRefunds: () => api.get('/admin/refunds/'),
  processRefund: (id, action) => api.post(`/admin/refunds/${id}/${action}/`),
  getRestaurantSettlements: () => api.get('/admin/settlements/restaurants/'),
  getDeliverySettlements: () => api.get('/admin/settlements/delivery/'),
  settlePayout: (type, id) => api.post(`/admin/settlements/${type}/${id}/settle/`),
  getSupportTickets: () => api.get('/admin/support-tickets/'),
  resolveTicket: (id, reply) => api.post(`/admin/support-tickets/${id}/resolve/`, { reply }),
  getSettings: () => api.get('/admin/settings/'),
  updateSettings: (payload) => api.patch('/admin/settings/', payload),
};

import api, { USE_MOCK_API } from './api';
import { mockStore, mockSuccess } from './mock/mockHandler';

export const customerService = {
  getDashboard: () => {
    if (USE_MOCK_API) {
      return mockSuccess({
        featured_restaurants: mockStore.restaurants,
        categories: mockStore.categories,
        recommended_dishes: mockStore.foods,
        offers: mockStore.coupons,
      });
    }
    return api.get('/customers/dashboard/');
  },
  getProfile: () => api.get('/customers/profile/'),
  updateProfile: (payload) => api.patch('/customers/profile/', payload),
  getAddresses: () => {
    if (USE_MOCK_API) return mockSuccess(mockStore.addresses);
    return api.get('/customers/addresses/');
  },
  addAddress: (payload) => {
    if (USE_MOCK_API) {
      const created = { id: Date.now(), ...payload };
      mockStore.addresses.push(created);
      return mockSuccess(created);
    }
    return api.post('/customers/addresses/', payload);
  },
  updateAddress: (id, payload) => {
    if (USE_MOCK_API) return mockSuccess({ id, ...payload });
    return api.patch(`/customers/addresses/${id}/`, payload);
  },
  deleteAddress: (id) => {
    if (USE_MOCK_API) {
      mockStore.addresses = mockStore.addresses.filter((a) => a.id !== id);
      return mockSuccess({ deleted: true });
    }
    return api.delete(`/customers/addresses/${id}/`);
  },
  setDefaultAddress: (id) => api.post(`/customers/addresses/${id}/set-default/`),
  getFavorites: () => {
    if (USE_MOCK_API) return mockSuccess(mockStore.foods.slice(0, 2));
    return api.get('/customers/favorites/');
  },
  toggleFavorite: (foodId) => api.post('/customers/favorites/toggle/', { food_id: foodId }),
  sendContactMessage: (payload) => api.post('/public/contact/', payload),
};

import api, { USE_MOCK_API } from './api';
import { mockStore, mockSuccess } from './mock/mockHandler';

export const foodService = {
  getCategories: () => {
    if (USE_MOCK_API) return mockSuccess(mockStore.categories);
    return api.get('/foods/categories/');
  },
  createCategory: (payload) => api.post('/foods/categories/', payload),
  updateCategory: (id, payload) => api.patch(`/foods/categories/${id}/`, payload),
  deleteCategory: (id) => api.delete(`/foods/categories/${id}/`),

  listFoods: (params = {}) => {
    if (USE_MOCK_API) {
      let items = [...mockStore.foods];
      if (params.search) {
        const q = params.search.toLowerCase();
        items = items.filter((f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q));
      }
      if (params.category) {
        items = items.filter((f) => f.category.toLowerCase() === params.category.toLowerCase());
      }
      return mockSuccess(items);
    }
    return api.get('/foods/', { params });
  },
  getFoodDetail: (id) => {
    if (USE_MOCK_API) {
      const item = mockStore.foods.find((f) => String(f.id) === String(id)) || mockStore.foods[0];
      return mockSuccess(item);
    }
    return api.get(`/foods/${id}/`);
  },
  getOwnerFoods: () => {
    if (USE_MOCK_API) return mockSuccess(mockStore.foods);
    return api.get('/restaurants/owner/foods/');
  },
  createFood: (formData) => api.post('/restaurants/owner/foods/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateFood: (id, formData) => api.patch(`/restaurants/owner/foods/${id}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteFood: (id) => api.delete(`/restaurants/owner/foods/${id}/`),
  toggleAvailability: (id, isAvailable) => api.patch(`/restaurants/owner/foods/${id}/`, { is_available: isAvailable }),
};

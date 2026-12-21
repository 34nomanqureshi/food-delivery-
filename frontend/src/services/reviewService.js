import api from './api';

export const reviewService = {
  getRestaurantReviews: (restaurantId) => api.get(`/reviews/restaurants/${restaurantId}/`),
  getMyReviews: () => api.get('/reviews/my/'),
  submitReview: (payload) => api.post('/reviews/', payload),
  getAdminReviews: () => api.get('/admin/reviews/'),
  moderateReview: (id, action) => api.post(`/admin/reviews/${id}/${action}/`),
};

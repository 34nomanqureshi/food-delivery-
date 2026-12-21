import api from './api';

export const cartService = {
  getCart: () => api.get('/cart/'),
  addItem: (payload) => api.post('/cart/items/', payload),
  updateItemQuantity: (itemId, quantity) => api.patch(`/cart/items/${itemId}/`, { quantity }),
  removeItem: (itemId) => api.delete(`/cart/items/${itemId}/`),
  clearCart: () => api.delete('/cart/clear/'),
  applyCoupon: (code) => api.post('/cart/apply-coupon/', { code }),
};

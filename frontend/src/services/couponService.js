import api, { USE_MOCK_API } from './api';
import { mockStore, mockSuccess } from './mock/mockHandler';

export const couponService = {
  getActiveCoupons: () => {
    if (USE_MOCK_API) return mockSuccess(mockStore.coupons);
    return api.get('/coupons/active/');
  },
  getAdminCoupons: () => {
    if (USE_MOCK_API) return mockSuccess(mockStore.coupons);
    return api.get('/admin/coupons/');
  },
  createCoupon: (payload) => api.post('/admin/coupons/', payload),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}/`),
  validateCoupon: (code, subtotal) => api.post('/coupons/validate/', { code, subtotal }),
};

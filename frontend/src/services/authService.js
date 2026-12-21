import api, { USE_MOCK_API } from './api';
import { mockSuccess } from './mock/mockHandler';

export const authService = {
  login: (credentials) => {
    if (USE_MOCK_API) {
      const role = credentials.role || 'customer';
      return mockSuccess({
        access: `mock-access-${role}-token`,
        refresh: `mock-refresh-${role}-token`,
        user: {
          id: 1,
          full_name: credentials.email.split('@')[0],
          email: credentials.email,
          phone: '9876543210',
          role,
        },
      });
    }
    return api.post('/auth/login/', credentials);
  },

  registerCustomer: (payload) => {
    if (USE_MOCK_API) {
      return mockSuccess({ message: 'Registration successful. Please verify your email/OTP.' });
    }
    return api.post('/auth/register/customer/', payload);
  },

  registerRestaurant: (payload) => {
    if (USE_MOCK_API) {
      return mockSuccess({ message: 'Restaurant application submitted for admin approval.' });
    }
    return api.post('/auth/register/restaurant/', payload);
  },

  registerDelivery: (payload) => {
    if (USE_MOCK_API) {
      return mockSuccess({ message: 'Delivery partner application submitted for verification.' });
    }
    return api.post('/auth/register/delivery/', payload);
  },

  logout: (refresh) => {
    if (USE_MOCK_API) return mockSuccess({ detail: 'Logged out' });
    return api.post('/auth/logout/', { refresh });
  },

  forgotPassword: (email) => {
    if (USE_MOCK_API) return mockSuccess({ message: 'Reset OTP sent to email.' });
    return api.post('/auth/forgot-password/', { email });
  },

  resetPassword: (payload) => {
    if (USE_MOCK_API) return mockSuccess({ message: 'Password updated successfully.' });
    return api.post('/auth/reset-password/', payload);
  },

  getMe: () => api.get('/auth/me/'),
  changePassword: (payload) => api.post('/auth/change-password/', payload),
};

import api from './api';

export const paymentService = {
  initiateRazorpayOrder: (orderId) => api.post('/payments/razorpay/initiate/', { order_id: orderId }),
  verifyRazorpayPayment: (payload) => api.post('/payments/razorpay/verify/', payload),
  confirmCashOnDelivery: (orderId) => api.post('/payments/cod/confirm/', { order_id: orderId }),
  getPaymentStatus: (orderId) => api.get(`/payments/status/${orderId}/`),
  getTransactions: () => api.get('/payments/transactions/'),
};

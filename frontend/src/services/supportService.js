import api, { USE_MOCK_API } from './api';
import { mockSuccess } from './mock/mockHandler';

const COMPANY_INFO = {
  name: 'CraveDash Technologies Pvt. Ltd.',
  address: '42, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038, India',
  helpline: '+91 80 4567 8900',
  email: 'support@cravedash.in',
  hours: '24/7 Customer Support',
};

export const supportService = {
  sendChatMessage: (message) => {
    if (USE_MOCK_API) {
      const q = String(message || '').toLowerCase();
      let reply = `Hi! I am the CraveDash Assistant. Helpline: ${COMPANY_INFO.helpline} | Address: ${COMPANY_INFO.address}`;
      if (q.includes('address') || q.includes('helpline') || q.includes('number')) {
        reply = `${COMPANY_INFO.name}\n• Address: ${COMPANY_INFO.address}\n• Helpline: ${COMPANY_INFO.helpline}\n• Email: ${COMPANY_INFO.email}`;
      } else if (q.includes('refund') || q.includes('cancel')) {
        reply = 'Orders can be cancelled before preparation starts. Razorpay refunds reflect in 5–7 business days.';
      }
      return mockSuccess({
        reply,
        quick_replies: ['Company address & helpline', 'Where is my order?', 'Refund & cancellation policy', 'Create support ticket'],
        suggest_ticket: true,
        company_info: COMPANY_INFO,
      });
    }
    return api.post('/public/chatbot/', { message });
  },

  createSupportTicket: (payload) => api.post('/public/contact/', payload),
};

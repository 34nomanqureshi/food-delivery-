import { mockCategories, mockRestaurants, mockFoods, mockOrders, mockCoupons } from './mockData';

export const mockSuccess = (data) => Promise.resolve({ data });

export const mockStore = {
  categories: [...mockCategories],
  restaurants: [...mockRestaurants],
  foods: [...mockFoods],
  orders: [...mockOrders],
  coupons: [...mockCoupons],
  addresses: [
    {
      id: 1,
      label: 'home',
      address_line_1: '42, 12th Main Road, HAL 2nd Stage, Indiranagar',
      landmark: 'Near Metro Station',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      is_default: true,
    },
  ],
  notifications: [
    {
      id: 1,
      title: 'Welcome to CraveDash (Dev Mock Mode)',
      message: 'Connect the Django backend at http://localhost:8000/api/v1/ for live persistence.',
      is_read: false,
      created_at: new Date().toISOString(),
    },
  ],
};

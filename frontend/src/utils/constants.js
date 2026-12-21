export const ROLES = {
  CUSTOMER: 'customer',
  RESTAURANT: 'restaurant',
  DELIVERY: 'delivery',
  ADMIN: 'admin',
};

export function normalizeRole(role) {
  if (!role) return '';
  const map = {
    CUSTOMER: ROLES.CUSTOMER,
    customer: ROLES.CUSTOMER,
    RESTAURANT: ROLES.RESTAURANT,
    restaurant: ROLES.RESTAURANT,
    DELIVERY_PARTNER: ROLES.DELIVERY,
    DELIVERY: ROLES.DELIVERY,
    delivery: ROLES.DELIVERY,
    ADMIN: ROLES.ADMIN,
    admin: ROLES.ADMIN,
  };
  return map[role] || String(role).toLowerCase();
}

export const ROLE_DASHBOARD_PATHS = {
  [ROLES.CUSTOMER]: '/customer/dashboard',
  [ROLES.RESTAURANT]: '/restaurant/dashboard',
  [ROLES.DELIVERY]: '/delivery/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
};

export const ROLE_LOGIN_PATHS = {
  [ROLES.CUSTOMER]: '/login',
  [ROLES.RESTAURANT]: '/restaurant/login',
  [ROLES.DELIVERY]: '/delivery/login',
  [ROLES.ADMIN]: '/admin/login',
};

export const ORDER_TRACKING_STAGES = [
  { key: 'ORDER_PLACED', label: 'Order Placed', description: 'Waiting for restaurant confirmation' },
  { key: 'RESTAURANT_ACCEPTED', label: 'Restaurant Accepted', description: 'Restaurant confirmed your order' },
  { key: 'PREPARING', label: 'Food Preparation', description: 'Chef is preparing your meal' },
  { key: 'READY_FOR_PICKUP', label: 'Ready for Pickup', description: 'Packed and awaiting delivery partner' },
  { key: 'DELIVERY_ASSIGNED', label: 'Partner Assigned', description: 'Delivery partner is heading to restaurant' },
  { key: 'PICKED_UP', label: 'Picked Up', description: 'Order collected from restaurant' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', description: 'On the way to your location' },
  { key: 'DELIVERED', label: 'Delivered', description: 'Order delivered and verified via OTP' },
];

export const ORDER_STATUS_CONFIG = {
  PENDING: { label: 'Order Placed', variant: 'warning' },
  ORDER_PLACED: { label: 'Order Placed', variant: 'warning' },
  CONFIRMED: { label: 'Accepted', variant: 'info' },
  RESTAURANT_ACCEPTED: { label: 'Accepted', variant: 'info' },
  PREPARING: { label: 'Preparing', variant: 'info' },
  READY_FOR_PICKUP: { label: 'Ready for Pickup', variant: 'primary' },
  OFFERED: { label: 'Delivery Requested', variant: 'warning' },
  ACCEPTED: { label: 'Delivery Accepted', variant: 'info' },
  DELIVERY_ASSIGNED: { label: 'Partner Assigned', variant: 'primary' },
  PICKED_UP: { label: 'Picked Up', variant: 'primary' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', variant: 'primary' },
  DELIVERED: { label: 'Delivered', variant: 'success' },
  COMPLETED: { label: 'Completed', variant: 'success' },
  CANCELLED: { label: 'Cancelled', variant: 'danger' },
  REJECTED: { label: 'Rejected', variant: 'danger' },
  PAYMENT_FAILED: { label: 'Payment Failed', variant: 'danger' },
};

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export const DEFAULT_CITIES = [
  'Bengaluru',
  'Mumbai',
  'Delhi NCR',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Kolkata',
];

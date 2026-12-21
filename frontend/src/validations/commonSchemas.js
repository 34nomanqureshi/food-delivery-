import * as yup from 'yup';

export const addressSchema = yup.object({
  label: yup.string().oneOf(['home', 'office', 'other']).required('Address label is required'),
  address_line_1: yup.string().min(5, 'Enter street address').required('Street address is required'),
  landmark: yup.string().optional(),
  city: yup.string().required('City is required'),
  state: yup.string().required('State is required'),
  pincode: yup.string().matches(/^[0-9]{6}$/, 'Enter a valid 6-digit pincode').required('Pincode is required'),
  is_default: yup.boolean().optional(),
});

export const foodItemSchema = yup.object({
  name: yup.string().min(2, 'Item name is required').required('Item name is required'),
  category: yup.string().required('Category is required'),
  description: yup.string().min(10, 'Provide a short description').required('Description is required'),
  price: yup.number().typeError('Enter valid price').positive('Price must be positive').required('Price is required'),
  discounted_price: yup
    .number()
    .nullable()
    .transform((v, o) => (o === '' ? null : v))
    .typeError('Enter valid discounted price')
    .min(0, 'Cannot be negative')
    .max(yup.ref('price'), 'Discounted price must not exceed regular price'),
  food_type: yup.string().oneOf(['veg', 'non_veg', 'egg']).required('Food type is required'),
  preparation_time_mins: yup
    .number()
    .typeError('Enter minutes')
    .integer()
    .min(5, 'Minimum 5 mins')
    .max(120, 'Maximum 120 mins')
    .required('Preparation time is required'),
  is_available: yup.boolean().required(),
});

export const contactSchema = yup.object({
  name: yup.string().min(2, 'Name is required').required('Name is required'),
  email: yup.string().email('Valid email required').required('Email is required'),
  subject: yup.string().min(4, 'Subject is required').required('Subject is required'),
  message: yup.string().min(10, 'Please describe your inquiry').required('Message is required'),
});

export const reviewSchema = yup.object({
  rating: yup.number().min(1, 'Select a rating').max(5).required('Rating is required'),
  comment: yup.string().min(5, 'Write at least 5 characters').required('Review comment is required'),
});

export const profileSchema = yup.object({
  full_name: yup.string().min(2, 'Name is required').required('Name is required'),
  phone: yup.string().matches(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number').required('Phone is required'),
});

export const couponSchema = yup.object({
  code: yup.string().min(3, 'Code min 3 chars').uppercase().required('Coupon code is required'),
  discount_type: yup.string().oneOf(['percentage', 'flat']).required('Discount type is required'),
  discount_value: yup.number().typeError('Enter number').positive().required('Discount value is required'),
  min_order_amount: yup.number().typeError('Enter number').min(0).required('Minimum order amount is required'),
  max_discount: yup.number().typeError('Enter number').min(0).nullable(),
  valid_until: yup.string().required('Expiry date is required'),
});

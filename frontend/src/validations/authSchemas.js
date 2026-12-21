import * as yup from 'yup';

export const loginSchema = yup.object({
  email: yup.string().email('Enter a valid email address').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

export const customerRegisterSchema = yup.object({
  full_name: yup.string().min(2, 'Full name is too short').required('Full name is required'),
  email: yup.string().email('Enter a valid email').required('Email is required'),
  phone: yup
    .string()
    .matches(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number')
    .required('Mobile number is required'),
  password: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[A-Z]/, 'Must contain at least one uppercase letter')
    .matches(/[0-9]/, 'Must contain at least one number')
    .required('Password is required'),
  confirm_password: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Confirm your password'),
});

export const restaurantRegisterSchema = yup.object({
  owner_name: yup.string().min(2, 'Owner name is required').required('Owner name is required'),
  restaurant_name: yup.string().min(2, 'Restaurant name is required').required('Restaurant name is required'),
  email: yup.string().email('Enter a valid email').required('Email is required'),
  phone: yup
    .string()
    .matches(/^[0-9]{10}$/, 'Enter a valid 10-digit phone number')
    .required('Phone number is required'),
  city: yup.string().required('City is required'),
  address: yup.string().min(8, 'Enter full street address').required('Address is required'),
  fssai_license: yup.string().min(6, 'Valid FSSAI license number required').required('FSSAI license is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
  confirm_password: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Confirm your password'),
});

export const deliveryRegisterSchema = yup.object({
  full_name: yup.string().min(2, 'Full name is required').required('Full name is required'),
  email: yup.string().email('Enter a valid email').required('Email is required'),
  phone: yup
    .string()
    .matches(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number')
    .required('Mobile number is required'),
  city: yup.string().required('City is required'),
  vehicle_type: yup.string().oneOf(['bike', 'scooter', 'bicycle', 'ev']).required('Vehicle type is required'),
  vehicle_number: yup.string().required('Vehicle registration number is required'),
  driving_license: yup.string().required('Driving license number is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
  confirm_password: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Confirm your password'),
});

export const forgotPasswordSchema = yup.object({
  email: yup.string().email('Enter a valid email address').required('Email is required'),
});

export const resetPasswordSchema = yup.object({
  otp: yup.string().min(4, 'Enter the verification code').required('Verification code is required'),
  new_password: yup.string().min(8, 'Minimum 8 characters').required('New password is required'),
  confirm_password: yup
    .string()
    .oneOf([yup.ref('new_password')], 'Passwords must match')
    .required('Confirm your new password'),
});

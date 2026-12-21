import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../redux/slices/authSlice';
import cartReducer from '../redux/slices/cartSlice';
import locationReducer from '../redux/slices/locationSlice';
import notificationReducer from '../redux/slices/notificationSlice';
import ErrorBoundary from '../components/common/ErrorBoundary';
import CheckoutPage from '../pages/customer/CheckoutPage';
import api from '../services/api';
import { customerService } from '../services/customerService';

function BrokenComponent() {
  throw new Error('Boom test error');
}

describe('API Interceptor, ErrorBoundary & Checkout', () => {
  it('unwraps standardized backend { success, data } envelope in Axios response interceptor', () => {
    const fulfilledHandler = api.interceptors.response.handlers[0].fulfilled;
    const rawResponse = {
      status: 200,
      data: {
        success: true,
        message: 'Login successful',
        data: { access: 'tok123', user: { id: 1, role: 'CUSTOMER' } },
      },
    };
    const unwrapped = fulfilledHandler(rawResponse);
    expect(unwrapped.data.access).toBe('tok123');
    expect(unwrapped.data.user.role).toBe('CUSTOMER');
  });

  it('catches runtime render errors in ErrorBoundary', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );
    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
    expect(screen.getByText(/Boom test error/i)).toBeInTheDocument();
    spy.mockRestore();
  });

  it('renders CheckoutPage with saved addresses and payment options', async () => {
    vi.spyOn(customerService, 'getAddresses').mockResolvedValue({
      data: [
        {
          id: 1,
          label: 'home',
          address_line_1: '100 Feet Road, Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
          is_default: true,
        },
      ],
    });

    const store = configureStore({
      reducer: {
        auth: authReducer,
        cart: cartReducer,
        location: locationReducer,
        notifications: notificationReducer,
      },
      preloadedState: {
        auth: {
          user: { id: 1, full_name: 'Aarav', email: 'a@b.com', role: 'customer' },
          isAuthenticated: true,
          loading: false,
          error: null,
        },
        cart: {
          items: [{ id: 101, name: 'Biryani', price: 299, quantity: 1 }],
          restaurantId: 1,
          restaurantName: 'Spice Route',
          coupon: null,
        },
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <CheckoutPage />
        </MemoryRouter>
      </Provider>
    );

    expect(await screen.findByText(/100 Feet Road, Indiranagar/i)).toBeInTheDocument();
    expect(screen.getByText(/Online Payment \(Razorpay\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Cash on Delivery/i)).toBeInTheDocument();
  });
});

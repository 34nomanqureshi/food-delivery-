import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../redux/slices/authSlice';
import cartReducer from '../redux/slices/cartSlice';
import locationReducer from '../redux/slices/locationSlice';
import notificationReducer from '../redux/slices/notificationSlice';
import ProtectedRoute from '../routes/ProtectedRoute';
import RoleBasedRoute from '../routes/RoleBasedRoute';
import LoginPage from '../pages/public/LoginPage';
import { UnauthorizedPage, ForbiddenPage } from '../pages/public/StatusErrorPages';
import { normalizeRole } from '../utils/constants';

function renderWithAuth(initialEntries, authState) {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      cart: cartReducer,
      location: locationReducer,
      notifications: notificationReducer,
    },
    preloadedState: {
      auth: authState,
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/forbidden" element={<ForbiddenPage />} />
          <Route element={<ProtectedRoute loginPath="/login" />}>
            <Route element={<RoleBasedRoute allowedRoles={['admin']} />}>
              <Route path="/admin/dashboard" element={<div>Admin Dashboard Secret</div>} />
            </Route>
            <Route element={<RoleBasedRoute allowedRoles={['customer']} />}>
              <Route path="/customer/dashboard" element={<div>Customer Dashboard Home</div>} />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

describe('Role-Based Routing, Normalization & Form Validation', () => {
  it('normalizes backend role constants accurately', () => {
    expect(normalizeRole('CUSTOMER')).toBe('customer');
    expect(normalizeRole('RESTAURANT')).toBe('restaurant');
    expect(normalizeRole('DELIVERY_PARTNER')).toBe('delivery');
    expect(normalizeRole('ADMIN')).toBe('admin');
  });

  it('redirects unauthenticated users away from protected routes to login', async () => {
    renderWithAuth(['/admin/dashboard'], { user: null, isAuthenticated: false, loading: false, error: null });
    expect(await screen.findByText(/Customer Login/i)).toBeInTheDocument();
  });

  it('blocks customer role from accessing admin dashboard with 403 Forbidden', async () => {
    renderWithAuth(['/admin/dashboard'], {
      user: { id: 1, email: 'cust@example.com', role: 'customer' },
      isAuthenticated: true,
      loading: false,
      error: null,
    });
    expect(await screen.findByText(/Access Forbidden/i)).toBeInTheDocument();
    expect(screen.queryByText('Admin Dashboard Secret')).not.toBeInTheDocument();
  });

  it('allows customer role into customer dashboard', async () => {
    renderWithAuth(['/customer/dashboard'], {
      user: { id: 1, email: 'cust@example.com', role: 'customer' },
      isAuthenticated: true,
      loading: false,
      error: null,
    });
    expect(await screen.findByText('Customer Dashboard Home')).toBeInTheDocument();
  });

  it('validates login form inputs on submit', async () => {
    renderWithAuth(['/login'], { user: null, isAuthenticated: false, loading: false, error: null });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument();
      expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument();
    });
  });
});

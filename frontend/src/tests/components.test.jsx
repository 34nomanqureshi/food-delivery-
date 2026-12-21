import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../redux/slices/authSlice';
import cartReducer, { addToCart, updateQuantity, removeFromCart, clearCartState } from '../redux/slices/cartSlice';
import locationReducer from '../redux/slices/locationSlice';
import notificationReducer from '../redux/slices/notificationSlice';
import RestaurantCard from '../components/common/RestaurantCard';
import FoodCard from '../components/common/FoodCard';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import CartPage from '../pages/customer/CartPage';

function makeStore(preloadedState = {}) {
  return configureStore({
    reducer: {
      auth: authReducer,
      cart: cartReducer,
      location: locationReducer,
      notifications: notificationReducer,
    },
    preloadedState,
  });
}

describe('Reusable UI Components', () => {
  it('renders RestaurantCard with rating, delivery time, fee, and discount', () => {
    render(
      <MemoryRouter>
        <RestaurantCard
          restaurant={{
            id: 1,
            slug: 'spice-route',
            name: 'Spice Route Kitchen',
            cuisines: ['North Indian', 'Biryani'],
            rating: 4.7,
            delivery_time_mins: 25,
            delivery_fee: 29,
            discount_text: '20% OFF',
          }}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('Spice Route Kitchen')).toBeInTheDocument();
    expect(screen.getByText('4.7')).toBeInTheDocument();
    expect(screen.getByText('25 mins')).toBeInTheDocument();
    expect(screen.getByText('20% OFF')).toBeInTheDocument();
  });

  it('renders FoodCard and fires addToCart callback', () => {
    const onAdd = vi.fn();
    render(
      <MemoryRouter>
        <FoodCard
          item={{
            id: 10,
            name: 'Paneer Tikka',
            restaurant_name: 'Spice Route',
            price: 280,
            discounted_price: 240,
            food_type: 'veg',
            rating: 4.6,
            is_available: true,
          }}
          onAddToCart={onAdd}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('Paneer Tikka')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('supports search and filtering in DataTable', () => {
    const columns = [
      { header: 'Name', accessor: 'name', sortable: true },
      { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
    ];
    const rows = [
      { id: 1, name: 'Spice Route', status: 'PENDING' },
      { id: 2, name: 'Crust & Ember', status: 'DELIVERED' },
    ];
    render(<DataTable columns={columns} data={rows} searchPlaceholder="Search items..." />);
    expect(screen.getByText('Spice Route')).toBeInTheDocument();
    expect(screen.getByText('Crust & Ember')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Search items...'), { target: { value: 'Crust' } });
    expect(screen.queryByText('Spice Route')).not.toBeInTheDocument();
    expect(screen.getByText('Crust & Ember')).toBeInTheDocument();
  });
});

describe('Redux Cart & CartPage Integration', () => {
  it('enforces single-restaurant cart, updates quantities, and renders totals in CartPage', () => {
    const store = makeStore();
    store.dispatch(
      addToCart({
        id: 101,
        name: 'Biryani',
        price: 300,
        discounted_price: 250,
        food_type: 'non_veg',
        restaurant_id: 1,
        restaurant_name: 'Spice Route',
      })
    );
    expect(store.getState().cart.items).toHaveLength(1);
    store.dispatch(updateQuantity({ id: 101, quantity: 2 }));
    expect(store.getState().cart.items[0].quantity).toBe(2);

    // Adding item from restaurant 2 clears previous restaurant 1 items
    store.dispatch(
      addToCart({
        id: 202,
        name: 'Pizza',
        price: 400,
        food_type: 'veg',
        restaurant_id: 2,
        restaurant_name: 'Crust & Ember',
      })
    );
    expect(store.getState().cart.restaurantId).toBe(2);
    expect(store.getState().cart.items).toHaveLength(1);

    render(
      <Provider store={store}>
        <MemoryRouter>
          <CartPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByText('Pizza')).toBeInTheDocument();
    expect(screen.getByText(/Ordering from Crust & Ember/i)).toBeInTheDocument();

    act(() => {
      store.dispatch(removeFromCart(202));
      store.dispatch(clearCartState());
    });
    expect(store.getState().cart.items).toHaveLength(0);
  });
});

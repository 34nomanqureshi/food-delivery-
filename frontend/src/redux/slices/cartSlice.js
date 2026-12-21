import { createSlice } from '@reduxjs/toolkit';

const CART_STORAGE_KEY = 'cravedash_cart';

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : { items: [], restaurantId: null, restaurantName: '', coupon: null };
  } catch {
    return { items: [], restaurantId: null, restaurantName: '', coupon: null };
  }
}

function persistCart(state) {
  localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify({
      items: state.items,
      restaurantId: state.restaurantId,
      restaurantName: state.restaurantName,
      coupon: state.coupon,
    })
  );
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCart(),
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      const itemRestaurantId = item.restaurant_id || item.restaurantId;
      // Enforce single-restaurant cart rule cleanly
      if (state.restaurantId && itemRestaurantId && state.restaurantId !== itemRestaurantId) {
        state.items = [];
        state.coupon = null;
      }
      state.restaurantId = itemRestaurantId || state.restaurantId;
      state.restaurantName = item.restaurant_name || state.restaurantName;

      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        const unitPrice =
          item.discounted_price && Number(item.discounted_price) < Number(item.price)
            ? Number(item.discounted_price)
            : Number(item.price);
        state.items.push({
          id: item.id,
          name: item.name,
          image: item.image,
          price: unitPrice,
          original_price: Number(item.price),
          food_type: item.food_type,
          restaurant_id: itemRestaurantId,
          restaurant_name: item.restaurant_name,
          quantity: 1,
        });
      }
      persistCart(state);
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((i) => i.id !== id);
      } else {
        const target = state.items.find((i) => i.id === id);
        if (target) target.quantity = quantity;
      }
      if (state.items.length === 0) {
        state.restaurantId = null;
        state.restaurantName = '';
        state.coupon = null;
      }
      persistCart(state);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
      if (state.items.length === 0) {
        state.restaurantId = null;
        state.restaurantName = '';
        state.coupon = null;
      }
      persistCart(state);
    },
    applyCouponState: (state, action) => {
      state.coupon = action.payload;
      persistCart(state);
    },
    clearCartState: (state) => {
      state.items = [];
      state.restaurantId = null;
      state.restaurantName = '';
      state.coupon = null;
      persistCart(state);
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, applyCouponState, clearCartState } = cartSlice.actions;
export default cartSlice.reducer;

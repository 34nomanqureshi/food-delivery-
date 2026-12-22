import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../redux/slices/authSlice';
import cartReducer from '../redux/slices/cartSlice';
import locationReducer from '../redux/slices/locationSlice';
import notificationReducer from '../redux/slices/notificationSlice';
import SupportChatbot from '../components/customer/SupportChatbot';
import { supportService } from '../services/supportService';

describe('Customer SupportChatbot Widget', () => {
  it('opens chat drawer, sends a query, and renders company helpline & address response', async () => {
    vi.spyOn(supportService, 'sendChatMessage').mockResolvedValue({
      data: {
        reply: '**CraveDash Technologies Pvt. Ltd.**\n• **24/7 Helpline Number:** +91 80 4567 8900',
        quick_replies: ['Where is my order?'],
        suggest_ticket: false,
      },
    });

    const store = configureStore({
      reducer: {
        auth: authReducer,
        cart: cartReducer,
        location: locationReducer,
        notifications: notificationReducer,
      },
    });

    render(
      <Provider store={store}>
        <SupportChatbot />
      </Provider>
    );

    fireEvent.click(screen.getByRole('button', { name: /open customer support chat/i }));
    expect(screen.getByText('CraveDash Support Bot')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Company address & helpline/i }));
    expect(await screen.findByText(/CraveDash Technologies Pvt\. Ltd\./i)).toBeInTheDocument();
  });
});

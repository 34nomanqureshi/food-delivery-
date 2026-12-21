import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import websocketService from '../services/websocketService';
import { pushNotification } from '../redux/slices/notificationSlice';

const SocketContext = createContext({ status: 'disconnected', lastEvent: null });

export function SocketProvider({ children }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [status, setStatus] = useState('disconnected');
  const [lastEvent, setLastEvent] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !user?.role) {
      setStatus('disconnected');
      return;
    }

    const channelMap = {
      customer: '/notifications/customer/',
      restaurant: '/notifications/restaurant/',
      delivery: '/notifications/delivery/',
      admin: '/notifications/admin/',
    };

    const channel = channelMap[user.role] || '/notifications/';
    const disconnect = websocketService.connect(
      channel,
      (payload) => {
        setLastEvent(payload);
        if (payload?.title || payload?.message) {
          dispatch(pushNotification(payload));
          toast(payload.message || payload.title, { icon: '🔔' });
        }
      },
      setStatus
    );

    return () => disconnect();
  }, [isAuthenticated, user?.role, dispatch]);

  return <SocketContext.Provider value={{ status, lastEvent }}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  return useContext(SocketContext);
}

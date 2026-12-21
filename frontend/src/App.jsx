import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes';
import ErrorBoundary from './components/common/ErrorBoundary';
import { SocketProvider } from './context/SocketContext';
import { forceLogout } from './redux/slices/authSlice';

function SessionListener() {
  const dispatch = useDispatch();

  useEffect(() => {
    const handleExpired = () => {
      dispatch(forceLogout());
      toast.error('Session expired. Please login again.');
    };
    window.addEventListener('auth:session-expired', handleExpired);
    return () => window.removeEventListener('auth:session-expired', handleExpired);
  }, [dispatch]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <SocketProvider>
          <SessionListener />
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3200,
              style: { borderRadius: '12px', fontSize: '13px', fontWeight: 600 },
            }}
          />
        </SocketProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

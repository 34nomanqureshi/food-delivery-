import { tokenStorage } from '../utils/storage';

const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8000/ws';

/**
 * Manages Django Channels WebSocket connections for live order tracking,
 * restaurant order alerts, delivery assignments, and admin monitoring.
 */
class WebSocketService {
  constructor() {
    this.connections = new Map();
  }

  connect(channelPath, onMessage, onStatusChange) {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      onStatusChange?.('unauthenticated');
      return () => {};
    }

    const cleanPath = channelPath.startsWith('/') ? channelPath : `/${channelPath}`;
    const url = `${WS_BASE_URL}${cleanPath}?token=${encodeURIComponent(token)}`;

    let socket = null;
    let reconnectTimer = null;
    let manuallyClosed = false;

    const openSocket = () => {
      onStatusChange?.('connecting');
      socket = new WebSocket(url);

      socket.onopen = () => {
        onStatusChange?.('connected');
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          onMessage?.(payload);
        } catch {
          onMessage?.({ raw: event.data });
        }
      };

      socket.onerror = () => {
        onStatusChange?.('error');
      };

      socket.onclose = () => {
        onStatusChange?.('disconnected');
        if (!manuallyClosed) {
          reconnectTimer = setTimeout(openSocket, 4000);
        }
      };

      this.connections.set(channelPath, socket);
    };

    openSocket();

    return () => {
      manuallyClosed = true;
      clearTimeout(reconnectTimer);
      if (socket && socket.readyState <= WebSocket.OPEN) {
        socket.close();
      }
      this.connections.delete(channelPath);
    };
  }

  send(channelPath, data) {
    const socket = this.connections.get(channelPath);
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(data));
      return true;
    }
    return false;
  }
}

export const websocketService = new WebSocketService();
export default websocketService;

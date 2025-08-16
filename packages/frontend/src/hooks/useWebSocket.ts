import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface WebSocketConfig {
  url?: string;
  namespace?: string;
  autoConnect?: boolean;
  reconnectionAttempts?: number;
  reconnectionDelay?: number;
}

interface WebSocketState {
  connected: boolean;
  connecting: boolean;
  error: string | null;
  reconnectAttempt: number;
}

interface UseWebSocketReturn {
  socket: Socket | null;
  state: WebSocketState;
  connect: () => void;
  disconnect: () => void;
  emit: (event: string, data?: any) => void;
  on: (event: string, callback: (...args: any[]) => void) => void;
  off: (event: string, callback?: (...args: any[]) => void) => void;
}

export const useWebSocket = (config: WebSocketConfig = {}): UseWebSocketReturn => {
  const {
    url = import.meta.env.VITE_API_URL || 'http://localhost:3000',
    namespace = '/ordering',
    autoConnect = true,
    reconnectionAttempts = 5,
    reconnectionDelay = 1000,
  } = config;

  const socketRef = useRef<Socket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const eventListenersRef = useRef<Map<string, Set<(...args: any[]) => void>>>(new Map());

  const [state, setState] = useState<WebSocketState>({
    connected: false,
    connecting: false,
    error: null,
    reconnectAttempt: 0,
  });

  const clearReconnectTimeout = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  }, []);

  const setupSocketListeners = useCallback((socket: Socket) => {
    socket.on('connect', () => {
      console.log('WebSocket connected:', socket.id);
      setState(prev => ({
        ...prev,
        connected: true,
        connecting: false,
        error: null,
        reconnectAttempt: 0,
      }));
      clearReconnectTimeout();
    });

    socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      setState(prev => ({
        ...prev,
        connected: false,
        connecting: false,
        error: `Disconnected: ${reason}`,
      }));

      // Attempt reconnection for certain disconnect reasons
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, don't reconnect automatically
        return;
      }

      // Client-side disconnect or network issues, attempt reconnection
      attemptReconnection();
    });

    socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      setState(prev => ({
        ...prev,
        connected: false,
        connecting: false,
        error: `Connection error: ${error.message}`,
      }));
      attemptReconnection();
    });

    // Re-attach all existing event listeners
    eventListenersRef.current.forEach((callbacks, event) => {
      callbacks.forEach(callback => {
        socket.on(event, callback);
      });
    });
  }, []);

  const attemptReconnection = useCallback(() => {
    setState(prev => {
      if (prev.reconnectAttempt >= reconnectionAttempts) {
        return {
          ...prev,
          connecting: false,
          error: `Failed to reconnect after ${reconnectionAttempts} attempts`,
        };
      }

      const nextAttempt = prev.reconnectAttempt + 1;
      const delay = reconnectionDelay * Math.pow(2, nextAttempt - 1); // Exponential backoff

      console.log(`Attempting reconnection ${nextAttempt}/${reconnectionAttempts} in ${delay}ms`);

      clearReconnectTimeout();
      reconnectTimeoutRef.current = setTimeout(() => {
        if (socketRef.current) {
          socketRef.current.connect();
        }
      }, delay);

      return {
        ...prev,
        connecting: true,
        reconnectAttempt: nextAttempt,
        error: `Reconnecting... (${nextAttempt}/${reconnectionAttempts})`,
      };
    });
  }, [reconnectionAttempts, reconnectionDelay, clearReconnectTimeout]);

  const connect = useCallback(() => {
    if (socketRef.current?.connected) {
      return;
    }

    setState(prev => ({ ...prev, connecting: true, error: null }));

    // Disconnect existing socket if any
    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    // Create new socket connection
    const socket = io(`${url}${namespace}`, {
      transports: ['websocket', 'polling'],
      upgrade: true,
      rememberUpgrade: true,
      timeout: 10000,
      forceNew: true,
    });

    socketRef.current = socket;
    setupSocketListeners(socket);
  }, [url, namespace, setupSocketListeners]);

  const disconnect = useCallback(() => {
    clearReconnectTimeout();
    
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    setState({
      connected: false,
      connecting: false,
      error: null,
      reconnectAttempt: 0,
    });
  }, [clearReconnectTimeout]);

  const emit = useCallback((event: string, data?: any) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
    } else {
      console.warn(`Cannot emit ${event}: WebSocket not connected`);
    }
  }, []);

  const on = useCallback((event: string, callback: (...args: any[]) => void) => {
    // Store the callback for re-attachment on reconnection
    if (!eventListenersRef.current.has(event)) {
      eventListenersRef.current.set(event, new Set());
    }
    eventListenersRef.current.get(event)!.add(callback);

    // Attach to current socket if connected
    if (socketRef.current) {
      socketRef.current.on(event, callback);
    }
  }, []);

  const off = useCallback((event: string, callback?: (...args: any[]) => void) => {
    if (callback) {
      // Remove specific callback
      const callbacks = eventListenersRef.current.get(event);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          eventListenersRef.current.delete(event);
        }
      }
    } else {
      // Remove all callbacks for event
      eventListenersRef.current.delete(event);
    }

    // Remove from current socket if connected
    if (socketRef.current) {
      if (callback) {
        socketRef.current.off(event, callback);
      } else {
        socketRef.current.off(event);
      }
    }
  }, []);

  // Auto-connect on mount if enabled
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    // Cleanup on unmount
    return () => {
      clearReconnectTimeout();
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [autoConnect, connect, clearReconnectTimeout]);

  // Handle page visibility changes for better connection management
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !state.connected && !state.connecting) {
        // Page became visible and we're not connected, attempt reconnection
        connect();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [state.connected, state.connecting, connect]);

  return {
    socket: socketRef.current,
    state,
    connect,
    disconnect,
    emit,
    on,
    off,
  };
};
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';

interface TranscriptionUpdate {
  sessionId: string;
  transcript: string;
  isPartial: boolean;
  timestamp: string;
}

interface OrderUpdate {
  sessionId: string;
  order: any;
  timestamp: string;
}

interface WebSocketContextValue {
  // Connection state
  connected: boolean;
  connecting: boolean;
  error: string | null;
  reconnectAttempt: number;

  // Session management
  currentSessionId: string | null;
  joinSession: (sessionId: string, restaurantId: string) => void;
  leaveSession: () => void;

  // Real-time updates
  latestTranscription: TranscriptionUpdate | null;
  latestOrder: OrderUpdate | null;

  // Broadcasting
  broadcastTranscription: (transcript: string, isPartial?: boolean) => void;
  broadcastOrderUpdate: (order: any) => void;

  // Event listeners
  onTranscriptionUpdate: (callback: (update: TranscriptionUpdate) => void) => void;
  onOrderUpdate: (callback: (update: OrderUpdate) => void) => void;
  removeTranscriptionListener: (callback: (update: TranscriptionUpdate) => void) => void;
  removeOrderListener: (callback: (update: OrderUpdate) => void) => void;
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null);

interface WebSocketProviderProps {
  children: React.ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ 
  children
}) => {
  const { socket, state, emit, on, off } = useWebSocket({
    autoConnect: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [latestTranscription, setLatestTranscription] = useState<TranscriptionUpdate | null>(null);
  const [latestOrder, setLatestOrder] = useState<OrderUpdate | null>(null);

  // Session management
  const joinSession = useCallback((sessionId: string, restaurantId: string) => {
    if (!socket || !state.connected) {
      console.warn('Cannot join session: WebSocket not connected');
      return;
    }

    emit('join-session', { sessionId, restaurantId });
    setCurrentSessionId(sessionId);
    console.log(`Joining session: ${sessionId}`);
  }, [socket, state.connected, emit]);

  const leaveSession = useCallback(() => {
    if (!socket || !currentSessionId) {
      return;
    }

    emit('leave-session', { sessionId: currentSessionId });
    setCurrentSessionId(null);
    setLatestTranscription(null);
    setLatestOrder(null);
    console.log(`Leaving session: ${currentSessionId}`);
  }, [socket, currentSessionId, emit]);

  // Broadcasting functions
  const broadcastTranscription = useCallback((transcript: string, isPartial: boolean = false) => {
    if (!currentSessionId || !socket || !state.connected) {
      console.warn('Cannot broadcast transcription: No active session or WebSocket not connected');
      return;
    }

    emit('transcription-update', {
      sessionId: currentSessionId,
      transcript,
      isPartial,
    });
  }, [currentSessionId, socket, state.connected, emit]);

  const broadcastOrderUpdate = useCallback((order: any) => {
    if (!currentSessionId || !socket || !state.connected) {
      console.warn('Cannot broadcast order update: No active session or WebSocket not connected');
      return;
    }

    emit('order-update', {
      sessionId: currentSessionId,
      order,
    });
  }, [currentSessionId, socket, state.connected, emit]);

  // Event listener management
  const onTranscriptionUpdate = useCallback((callback: (update: TranscriptionUpdate) => void) => {
    on('transcription-update', callback);
  }, [on]);

  const onOrderUpdate = useCallback((callback: (update: OrderUpdate) => void) => {
    on('order-update', callback);
  }, [on]);

  const removeTranscriptionListener = useCallback((callback: (update: TranscriptionUpdate) => void) => {
    off('transcription-update', callback);
  }, [off]);

  const removeOrderListener = useCallback((callback: (update: OrderUpdate) => void) => {
    off('order-update', callback);
  }, [off]);

  // Set up default event listeners
  useEffect(() => {
    if (!socket) return;

    const handleTranscriptionUpdate = (update: TranscriptionUpdate) => {
      console.log('Received transcription update:', update);
      setLatestTranscription(update);
    };

    const handleOrderUpdate = (update: OrderUpdate) => {
      console.log('Received order update:', update);
      setLatestOrder(update);
    };

    const handleSessionJoined = (data: { sessionId: string }) => {
      console.log('Session joined successfully:', data.sessionId);
    };

    const handleSessionLeft = (data: { sessionId: string }) => {
      console.log('Session left successfully:', data.sessionId);
    };

    // Register event listeners
    on('transcription-update', handleTranscriptionUpdate);
    on('order-update', handleOrderUpdate);
    on('session-joined', handleSessionJoined);
    on('session-left', handleSessionLeft);

    // Cleanup on unmount or socket change
    return () => {
      off('transcription-update', handleTranscriptionUpdate);
      off('order-update', handleOrderUpdate);
      off('session-joined', handleSessionJoined);
      off('session-left', handleSessionLeft);
    };
  }, [socket, on, off]);

  // Auto-leave session on disconnect
  useEffect(() => {
    if (!state.connected && currentSessionId) {
      console.log('WebSocket disconnected, clearing session state');
      setCurrentSessionId(null);
      setLatestTranscription(null);
      setLatestOrder(null);
    }
  }, [state.connected, currentSessionId]);

  const contextValue: WebSocketContextValue = {
    // Connection state
    connected: state.connected,
    connecting: state.connecting,
    error: state.error,
    reconnectAttempt: state.reconnectAttempt,

    // Session management
    currentSessionId,
    joinSession,
    leaveSession,

    // Real-time updates
    latestTranscription,
    latestOrder,

    // Broadcasting
    broadcastTranscription,
    broadcastOrderUpdate,

    // Event listeners
    onTranscriptionUpdate,
    onOrderUpdate,
    removeTranscriptionListener,
    removeOrderListener,
  };

  return (
    <WebSocketContext.Provider value={contextValue}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocketContext = (): WebSocketContextValue => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocketContext must be used within a WebSocketProvider');
  }
  return context;
};
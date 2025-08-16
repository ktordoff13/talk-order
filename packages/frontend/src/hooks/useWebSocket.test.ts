import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useWebSocket } from './useWebSocket';

// Mock socket.io-client
vi.mock('socket.io-client', () => ({
  io: vi.fn(() => ({
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    connect: vi.fn(),
    disconnect: vi.fn(),
    connected: false,
    id: 'mock-socket-id',
    join: vi.fn(),
  })),
}));

describe('useWebSocket', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }));

    expect(result.current.socket).toBeNull();
    expect(result.current.state.connected).toBe(false);
    expect(result.current.state.connecting).toBe(false);
    expect(result.current.state.error).toBeNull();
    expect(result.current.state.reconnectAttempt).toBe(0);
  });

  it('should provide connect and disconnect functions', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }));

    expect(typeof result.current.connect).toBe('function');
    expect(typeof result.current.disconnect).toBe('function');
    expect(typeof result.current.emit).toBe('function');
    expect(typeof result.current.on).toBe('function');
    expect(typeof result.current.off).toBe('function');
  });

  it('should handle connection attempt', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }));

    act(() => {
      result.current.connect();
    });

    expect(result.current.state.connecting).toBe(true);
  });

  it('should handle emit when not connected', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }));
    
    // Should not throw error when emitting without connection
    expect(() => {
      act(() => {
        result.current.emit('test-event', { data: 'test' });
      });
    }).not.toThrow();
  });
});
/**
 * Manual WebSocket Test Script
 * 
 * This script demonstrates how to test WebSocket functionality manually.
 * Run this after starting the backend server to verify WebSocket connections work.
 */

import { io } from 'socket.io-client';

const BACKEND_URL = 'http://localhost:3000';
const NAMESPACE = '/ordering';

async function testWebSocketConnection() {
  console.log('🚀 Starting WebSocket connection test...');
  
  // Create socket connection
  const socket = io(`${BACKEND_URL}${NAMESPACE}`, {
    transports: ['websocket', 'polling'],
  });

  // Connection events
  socket.on('connect', () => {
    console.log('✅ Connected to WebSocket server:', socket.id);
    
    // Test joining a session
    const testSessionId = 'test-session-' + Date.now();
    const testRestaurantId = 'restaurant-123';
    
    console.log(`📝 Joining session: ${testSessionId}`);
    socket.emit('join-session', { sessionId: testSessionId, restaurantId: testRestaurantId });
  });

  socket.on('session-joined', (data) => {
    console.log('✅ Session joined successfully:', data);
    
    // Test broadcasting transcription
    const testTranscript = 'I would like a large coffee with milk please';
    console.log(`🎤 Broadcasting transcription: "${testTranscript}"`);
    socket.emit('transcription-update', {
      sessionId: data.sessionId,
      transcript: testTranscript,
      isPartial: false,
    });
    
    // Test broadcasting order update
    const testOrder = {
      id: 'order-' + Date.now(),
      items: [
        {
          id: 'item-1',
          name: 'Large Coffee',
          modifications: ['Extra milk'],
          price: 4.50,
          quantity: 1,
        }
      ],
      total: 4.50,
      status: 'in_progress',
    };
    
    console.log('📋 Broadcasting order update:', testOrder);
    socket.emit('order-update', {
      sessionId: data.sessionId,
      order: testOrder,
    });
    
    // Leave session after 2 seconds
    setTimeout(() => {
      console.log('👋 Leaving session...');
      socket.emit('leave-session', { sessionId: data.sessionId });
    }, 2000);
  });

  socket.on('session-left', (data) => {
    console.log('✅ Session left successfully:', data);
    socket.disconnect();
  });

  socket.on('transcription-update', (data) => {
    console.log('📨 Received transcription update:', data);
  });

  socket.on('order-update', (data) => {
    console.log('📨 Received order update:', data);
  });

  socket.on('connect_error', (error) => {
    console.error('❌ Connection error:', error.message);
  });

  socket.on('disconnect', (reason) => {
    console.log('🔌 Disconnected:', reason);
    console.log('✅ WebSocket test completed!');
    process.exit(0);
  });

  // Timeout after 10 seconds
  setTimeout(() => {
    console.log('⏰ Test timeout - disconnecting...');
    socket.disconnect();
  }, 10000);
}

// Run the test
testWebSocketConnection().catch(console.error);

export {};
import React, { useState, useEffect } from 'react';
import { useWebSocketContext } from '../../contexts/WebSocketContext';
import { WebSocketStatus } from '../common/WebSocketStatus';

export const WebSocketTest: React.FC = () => {
  const {
    connected,
    currentSessionId,
    joinSession,
    leaveSession,
    broadcastTranscription,
    broadcastOrderUpdate,
    latestTranscription,
    latestOrder,
    onTranscriptionUpdate,
    onOrderUpdate,
    removeTranscriptionListener,
    removeOrderListener,
  } = useWebSocketContext();

  const [testSessionId, setTestSessionId] = useState('test-session-123');
  const [testRestaurantId, setTestRestaurantId] = useState('restaurant-456');
  const [testTranscript, setTestTranscript] = useState('I would like a large coffee with milk');
  const [testOrder, setTestOrder] = useState({
    id: 'order-789',
    items: [
      { id: 'item-1', name: 'Large Coffee', modifications: ['Extra milk'], price: 4.50 }
    ],
    total: 4.50
  });

  const [receivedMessages, setReceivedMessages] = useState<any[]>([]);
  const [sendingTranscript, setSendingTranscript] = useState(false);
  const [sendingOrder, setSendingOrder] = useState(false);
  const [lastSentMessage, setLastSentMessage] = useState<string | null>(null);

  // Set up message listeners
  useEffect(() => {
    const handleTranscription = (update: any) => {
      setReceivedMessages(prev => [...prev, { type: 'transcription', data: update, timestamp: new Date() }]);
    };

    const handleOrder = (update: any) => {
      setReceivedMessages(prev => [...prev, { type: 'order', data: update, timestamp: new Date() }]);
    };

    onTranscriptionUpdate(handleTranscription);
    onOrderUpdate(handleOrder);

    return () => {
      removeTranscriptionListener(handleTranscription);
      removeOrderListener(handleOrder);
    };
  }, [onTranscriptionUpdate, onOrderUpdate, removeTranscriptionListener, removeOrderListener]);

  const handleJoinSession = () => {
    joinSession(testSessionId, testRestaurantId);
  };

  const handleLeaveSession = () => {
    leaveSession();
  };

  const handleSendTranscription = () => {
    setSendingTranscript(true);
    broadcastTranscription(testTranscript, false);
    setLastSentMessage(`Final transcript: "${testTranscript}"`);
    setTimeout(() => setSendingTranscript(false), 1000);
  };

  const handleSendPartialTranscription = () => {
    setSendingTranscript(true);
    broadcastTranscription(testTranscript, true);
    setLastSentMessage(`Partial transcript: "${testTranscript}"`);
    setTimeout(() => setSendingTranscript(false), 1000);
  };

  const handleSendOrder = () => {
    setSendingOrder(true);
    broadcastOrderUpdate(testOrder);
    setLastSentMessage(`Order update: ${testOrder.items.length} items, $${testOrder.total}`);
    setTimeout(() => setSendingOrder(false), 1000);
  };

  const clearMessages = () => {
    setReceivedMessages([]);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">WebSocket Test Interface</h2>

      {/* Connection Status */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
        <h3 className="text-lg font-semibold mb-2 text-gray-900">Connection Status</h3>
        <WebSocketStatus showDetails={true} />
      </div>

      {/* Session Management */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 text-gray-900">Session Management</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-800">Session ID</label>
            <input
              type="text"
              value={testSessionId}
              onChange={(e) => setTestSessionId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              placeholder="Enter session ID"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-800">Restaurant ID</label>
            <input
              type="text"
              value={testRestaurantId}
              onChange={(e) => setTestRestaurantId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              placeholder="Enter restaurant ID"
            />
          </div>
        </div>

        <div className="flex space-x-4">
          <button
            onClick={handleJoinSession}
            disabled={!connected || !!currentSessionId}
            className="px-4 py-2 bg-blue-600 text-white rounded-md disabled:bg-gray-400 disabled:text-gray-200 font-medium"
          >
            Join Session
          </button>
          <button
            onClick={handleLeaveSession}
            disabled={!connected || !currentSessionId}
            className="px-4 py-2 bg-red-600 text-white rounded-md disabled:bg-gray-400 disabled:text-gray-200 font-medium"
          >
            Leave Session
          </button>
        </div>

        {currentSessionId && (
          <div className="mt-2 text-sm text-green-700 font-semibold">
            Current Session: {currentSessionId}
          </div>
        )}
      </div>

      {/* Message Broadcasting */}
      <div className="mb-6 p-4 bg-green-50 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 text-gray-900">Broadcast Messages</h3>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1 text-gray-800">Test Transcript</label>
          <textarea
            value={testTranscript}
            onChange={(e) => setTestTranscript(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
            rows={2}
            placeholder="Enter test transcript"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1 text-gray-800">Test Order (JSON)</label>
          <textarea
            value={JSON.stringify(testOrder, null, 2)}
            onChange={(e) => {
              try {
                setTestOrder(JSON.parse(e.target.value));
              } catch (error) {
                // Invalid JSON, ignore
              }
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md font-mono text-sm text-gray-900 bg-white"
            rows={6}
          />
        </div>

        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleSendTranscription}
            disabled={!connected || !currentSessionId || sendingTranscript}
            className={`px-4 py-2 text-white rounded-md font-medium transition-colors ${
              sendingTranscript 
                ? 'bg-green-400 animate-pulse' 
                : 'bg-green-600 hover:bg-green-700'
            } disabled:bg-gray-400 disabled:text-gray-200`}
          >
            {sendingTranscript ? 'Sending...' : 'Send Final Transcript'}
          </button>
          <button
            onClick={handleSendPartialTranscription}
            disabled={!connected || !currentSessionId || sendingTranscript}
            className={`px-4 py-2 text-white rounded-md font-medium transition-colors ${
              sendingTranscript 
                ? 'bg-yellow-400 animate-pulse' 
                : 'bg-yellow-600 hover:bg-yellow-700'
            } disabled:bg-gray-400 disabled:text-gray-200`}
          >
            {sendingTranscript ? 'Sending...' : 'Send Partial Transcript'}
          </button>
          <button
            onClick={handleSendOrder}
            disabled={!connected || !currentSessionId || sendingOrder}
            className={`px-4 py-2 text-white rounded-md font-medium transition-colors ${
              sendingOrder 
                ? 'bg-purple-400 animate-pulse' 
                : 'bg-purple-600 hover:bg-purple-700'
            } disabled:bg-gray-400 disabled:text-gray-200`}
          >
            {sendingOrder ? 'Sending...' : 'Send Order Update'}
          </button>
        </div>

        {/* Success feedback */}
        {lastSentMessage && (
          <div className="mt-4 p-3 bg-green-100 border border-green-300 rounded-md">
            <div className="flex items-center">
              <span className="text-green-600 mr-2">✓</span>
              <span className="text-green-800 text-sm font-medium">
                Sent: {lastSentMessage}
              </span>
              <button
                onClick={() => setLastSentMessage(null)}
                className="ml-auto text-green-600 hover:text-green-800"
              >
                ×
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Latest Updates Display */}
      <div className="mb-6 p-4 bg-yellow-50 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 text-gray-900">Latest Updates</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium mb-2 text-gray-800">Latest Transcription</h4>
            {latestTranscription ? (
              <div className="p-3 bg-white rounded border text-sm">
                <div className="text-gray-900"><strong className="text-gray-800">Transcript:</strong> {latestTranscription.transcript}</div>
                <div className="text-gray-900"><strong className="text-gray-800">Partial:</strong> {latestTranscription.isPartial ? 'Yes' : 'No'}</div>
                <div className="text-gray-900"><strong className="text-gray-800">Time:</strong> {new Date(latestTranscription.timestamp).toLocaleTimeString()}</div>
              </div>
            ) : (
              <div className="p-3 bg-white rounded border text-sm text-gray-600">
                No transcription received
              </div>
            )}
          </div>

          <div>
            <h4 className="font-medium mb-2 text-gray-800">Latest Order</h4>
            {latestOrder ? (
              <div className="p-3 bg-white rounded border text-sm">
                <div className="text-gray-900"><strong className="text-gray-800">Order ID:</strong> {latestOrder.order.id}</div>
                <div className="text-gray-900"><strong className="text-gray-800">Items:</strong> {latestOrder.order.items.length}</div>
                <div className="text-gray-900"><strong className="text-gray-800">Total:</strong> ${latestOrder.order.total}</div>
                <div className="text-gray-900"><strong className="text-gray-800">Time:</strong> {new Date(latestOrder.timestamp).toLocaleTimeString()}</div>
              </div>
            ) : (
              <div className="p-3 bg-white rounded border text-sm text-gray-600">
                No order received
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Message History */}
      <div className="p-4 bg-gray-50 rounded-lg border">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Message History</h3>
          <button
            onClick={clearMessages}
            className="px-3 py-1 bg-gray-700 text-white rounded text-sm font-medium hover:bg-gray-800"
          >
            Clear History
          </button>
        </div>

        <div className="max-h-64 overflow-y-auto space-y-2">
          {receivedMessages.length === 0 ? (
            <div className="text-gray-600 text-sm">No messages received</div>
          ) : (
            receivedMessages.map((message, index) => (
              <div key={index} className="p-3 bg-white rounded border text-sm">
                <div className="flex justify-between items-start mb-2">
                  <span className={`font-semibold text-sm ${message.type === 'transcription' ? 'text-blue-700' : 'text-purple-700'
                    }`}>
                    {message.type.toUpperCase()}
                  </span>
                  <span className="text-gray-600 text-xs font-medium">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <pre className="text-xs text-gray-800 whitespace-pre-wrap bg-gray-50 p-2 rounded">
                  {JSON.stringify(message.data, null, 2)}
                </pre>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
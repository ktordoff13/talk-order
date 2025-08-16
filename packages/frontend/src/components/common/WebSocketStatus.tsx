import React from 'react';
import { useWebSocketContext } from '../../contexts/WebSocketContext';

interface WebSocketStatusProps {
  showDetails?: boolean;
  className?: string;
}

export const WebSocketStatus: React.FC<WebSocketStatusProps> = ({ 
  showDetails = false, 
  className = '' 
}) => {
  const { connected, connecting, error, reconnectAttempt, currentSessionId } = useWebSocketContext();

  const getStatusColor = () => {
    if (connected) return 'bg-green-500';
    if (connecting) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getStatusText = () => {
    if (connected) return 'Connected';
    if (connecting) return 'Connecting...';
    return 'Disconnected';
  };

  const getStatusIcon = () => {
    if (connected) return '●';
    if (connecting) return '◐';
    return '○';
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {/* Status indicator */}
      <div className="flex items-center space-x-1">
        <div 
          className={`w-3 h-3 rounded-full ${getStatusColor()} ${connecting ? 'animate-pulse' : ''}`}
          title={getStatusText()}
        />
        <span className="text-sm font-medium text-gray-900">
          {getStatusIcon()} {getStatusText()}
        </span>
      </div>

      {/* Session info */}
      {connected && currentSessionId && (
        <div className="text-xs text-gray-700 font-medium">
          Session: {currentSessionId.substring(0, 8)}...
        </div>
      )}

      {/* Error or reconnection info */}
      {(error || reconnectAttempt > 0) && showDetails && (
        <div className="text-xs text-red-700 font-medium">
          {error && <div>Error: {error}</div>}
          {reconnectAttempt > 0 && (
            <div>Reconnect attempt: {reconnectAttempt}</div>
          )}
        </div>
      )}
    </div>
  );
};
import React from 'react';
import { OrderWithItems, getConfidenceIndicator } from '../../types';
import { OrderItemDisplay } from './OrderItemDisplay';
import { OrderSummary } from './OrderSummary';

interface CurrentOrderPanelProps {
  order: OrderWithItems | null;
  isRecording: boolean;
  currentTranscript: string;
  onEditItem: (itemId: string) => void;
  onRemoveItem: (itemId: string) => void;
  onConfirmOrder: () => void;
  onEditOrder: () => void;
}

/**
 * Left panel component for displaying current order with real-time updates
 */
export const CurrentOrderPanel: React.FC<CurrentOrderPanelProps> = ({
  order,
  isRecording,
  currentTranscript,
  onEditItem,
  onRemoveItem,
  onConfirmOrder,
  onEditOrder,
}) => {


  const getOverallConfidence = () => {
    if (!order?.items || order.items.length === 0) return 1;
    const avgConfidence = order.items.reduce((sum, item) => sum + item.confidenceScore, 0) / order.items.length;
    return avgConfidence;
  };

  const overallConfidenceIndicator = getConfidenceIndicator(getOverallConfidence());

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Current Order</h2>
          <div className="flex items-center space-x-3">
            {/* Recording Indicator */}
            {isRecording && (
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-red-600 font-medium">Recording</span>
              </div>
            )}
            
            {/* Overall Confidence Indicator */}
            {order && order.items && order.items.length > 0 && (
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full bg-${overallConfidenceIndicator.color}-500`}></div>
                <span className={`text-sm font-medium text-${overallConfidenceIndicator.color}-600`}>
                  {Math.round(getOverallConfidence() * 100)}% confidence
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Transcript */}
      {currentTranscript && (
        <div className="p-4 bg-blue-50 border-b border-blue-200">
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
            <div>
              <p className="text-sm font-medium text-blue-800 mb-1">Customer is saying:</p>
              <p className="text-blue-700 italic">"{currentTranscript}"</p>
            </div>
          </div>
        </div>
      )}

      {/* Order Items */}
      <div className="flex-1 overflow-y-auto">
        {!order || !order.items || order.items.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-lg font-medium mb-2">No items in order</p>
              <p className="text-sm">Start speaking to add items to the order</p>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {order.items.map((item) => (
              <OrderItemDisplay
                key={item.id}
                item={item}
                onEdit={onEditItem}
                onRemove={onRemoveItem}
              />
            ))}
          </div>
        )}
      </div>

      {/* Order Summary and Actions */}
      {order && order.items && order.items.length > 0 && (
        <div className="border-t border-gray-200 bg-white">
          <OrderSummary
            order={order}
            onConfirm={onConfirmOrder}
            onEdit={onEditOrder}
            readableFormat={false}
          />
        </div>
      )}
    </div>
  );
};
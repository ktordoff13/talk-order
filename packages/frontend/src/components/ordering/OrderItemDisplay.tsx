import React from 'react';
import { OrderItemWithMenuItem, getConfidenceLevel } from '../../types';

interface OrderItemDisplayProps {
  item: OrderItemWithMenuItem;
  onEdit: (itemId: string) => void;
  onRemove: (itemId: string) => void;
}

/**
 * Component for displaying individual order items with confidence indicators
 */
export const OrderItemDisplay: React.FC<OrderItemDisplayProps> = ({
  item,
  onEdit,
  onRemove,
}) => {

  const confidenceLevel = getConfidenceLevel(item.confidenceScore);

  const getConfidenceColorClasses = () => {
    switch (confidenceLevel) {
      case 'high':
        return {
          border: 'border-green-200',
          bg: 'bg-green-50',
          indicator: 'bg-green-500',
          text: 'text-green-800',
          badge: 'bg-green-100 text-green-800',
        };
      case 'medium':
        return {
          border: 'border-yellow-200',
          bg: 'bg-yellow-50',
          indicator: 'bg-yellow-500',
          text: 'text-yellow-800',
          badge: 'bg-yellow-100 text-yellow-800',
        };
      case 'low':
        return {
          border: 'border-red-200',
          bg: 'bg-red-50',
          indicator: 'bg-red-500',
          text: 'text-red-800',
          badge: 'bg-red-100 text-red-800',
        };
    }
  };

  const colorClasses = getConfidenceColorClasses();

  return (
    <div className={`border rounded-lg p-4 ${colorClasses.border} ${colorClasses.bg}`}>
      {/* Item Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="font-medium text-gray-900">{item.menuItem.name}</h3>
            {item.quantity > 1 && (
              <span className="text-sm text-gray-600">x{item.quantity}</span>
            )}
          </div>
          
          {/* Confidence Indicator */}
          <div className="flex items-center space-x-2 mb-2">
            <div className={`w-2 h-2 rounded-full ${colorClasses.indicator}`}></div>
            <span className={`text-xs font-medium ${colorClasses.text}`}>
              {Math.round(item.confidenceScore * 100)}% confidence
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${colorClasses.badge}`}>
              {confidenceLevel.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Price */}
        <div className="text-right">
          <p className="font-semibold text-gray-900">
            ${(item.price * item.quantity).toFixed(2)}
          </p>
          {item.quantity > 1 && (
            <p className="text-sm text-gray-600">
              ${item.price.toFixed(2)} each
            </p>
          )}
        </div>
      </div>

      {/* Modifications */}
      {item.modifications && item.modifications.length > 0 && (
        <div className="mb-3">
          <p className="text-sm font-medium text-gray-700 mb-1">Modifications:</p>
          <ul className="text-sm text-gray-600 space-y-1">
            {item.modifications.map((mod, index) => (
              <li key={index} className="flex items-center space-x-2">
                <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                <span>{mod.value}</span>
                {mod.priceAdjustment !== 0 && (
                  <span className="text-xs text-gray-500">
                    ({mod.priceAdjustment > 0 ? '+' : ''}${mod.priceAdjustment.toFixed(2)})
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Original Transcript */}
      {item.originalTranscript && (
        <div className="mb-3">
          <p className="text-xs text-gray-500 italic">
            Heard: "{item.originalTranscript}"
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-end space-x-2">
        <button
          onClick={() => onEdit(item.id)}
          className="px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
        >
          Edit
        </button>
        <button
          onClick={() => onRemove(item.id)}
          className="px-3 py-1 text-sm font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
        >
          Remove
        </button>
      </div>

      {/* Low Confidence Warning */}
      {confidenceLevel === 'low' && (
        <div className="mt-3 p-2 bg-red-100 border border-red-200 rounded-md">
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p className="text-sm text-red-800">
              Please verify this item with the customer
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
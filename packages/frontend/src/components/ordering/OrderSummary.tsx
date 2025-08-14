import React from 'react';
import { OrderSummaryProps } from '../../types';

/**
 * Order summary component with readable bullet-list format for staff
 */
export const OrderSummary: React.FC<OrderSummaryProps> = ({
  order,
  onConfirm,
  onEdit,
  readableFormat,
}) => {
  const calculateTotal = () => {
    if (!order.items) return 0;
    return order.items.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const total = calculateTotal();
  const tax = total * 0.08; // 8% tax rate
  const finalTotal = total + tax;

  const hasLowConfidenceItems = order.items?.some(item => item.confidenceScore < 0.7) || false;
  const hasMediumConfidenceItems = order.items?.some(item => item.confidenceScore >= 0.7 && item.confidenceScore < 0.9) || false;

  if (readableFormat) {
    // Staff-readable format for customer confirmation
    return (
      <div className="p-4 bg-white rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary (Read to Customer)</h3>
        
        <div className="space-y-2 mb-4">
          {order.items?.map((item) => (
            <div key={item.id} className="text-gray-800">
              <p className="font-medium">
                • {item.quantity > 1 ? `${item.quantity} ` : ''}{item.menuItem.name}
              </p>
              {item.modifications && item.modifications.length > 0 && (
                <ul className="ml-4 text-sm text-gray-600">
                  {item.modifications.map((mod, modIndex) => (
                    <li key={modIndex}>- {mod.value}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        {order.specialInstructions && order.specialInstructions.length > 0 && (
          <div className="mb-4">
            <p className="font-medium text-gray-800 mb-1">Special Instructions:</p>
            <ul className="text-gray-600">
              {order.specialInstructions.map((instruction, index) => (
                <li key={index}>• {instruction}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="border-t pt-3">
          <p className="text-lg font-semibold text-gray-900">
            Total: ${finalTotal.toFixed(2)} (including tax)
          </p>
        </div>
      </div>
    );
  }

  // Regular summary format for staff interface
  return (
    <div className="p-4">
      {/* Confidence Warnings */}
      {(hasLowConfidenceItems || hasMediumConfidenceItems) && (
        <div className="mb-4 space-y-2">
          {hasLowConfidenceItems && (
            <div className="flex items-center space-x-2 p-2 bg-red-50 border border-red-200 rounded-md">
              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <p className="text-sm text-red-800 font-medium">
                Some items need verification before confirming
              </p>
            </div>
          )}
          {hasMediumConfidenceItems && !hasLowConfidenceItems && (
            <div className="flex items-center space-x-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
              <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-yellow-800 font-medium">
                Please review items marked in yellow
              </p>
            </div>
          )}
        </div>
      )}

      {/* Order Totals */}
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal:</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Tax (8%):</span>
          <span>${tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-lg font-semibold text-gray-900 pt-2 border-t">
          <span>Total:</span>
          <span>${finalTotal.toFixed(2)}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <button
          onClick={onEdit}
          className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          Edit Order
        </button>
        <button
          onClick={onConfirm}
          disabled={hasLowConfidenceItems}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${
            hasLowConfidenceItems
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'
          }`}
        >
          {hasLowConfidenceItems ? 'Fix Items First' : 'Confirm Order'}
        </button>
      </div>

      {/* Item Count */}
      <div className="mt-3 text-center">
        <p className="text-sm text-gray-500">
          {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''} in order
        </p>
      </div>
    </div>
  );
};
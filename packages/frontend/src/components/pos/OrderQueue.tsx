import React, { useState } from 'react';
import { Restaurant, OrderWithItems, OrderStatus } from '../../types';

interface OrderQueueProps {
  restaurant: Restaurant;
  orders: OrderWithItems[];
  onOrderUpdated: () => void;
}

export const OrderQueue: React.FC<OrderQueueProps> = ({
  restaurant,
  orders,
  onOrderUpdated,
}) => {
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();
      if (data.success) {
        onOrderUpdated();
      }
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.IN_PROGRESS:
        return 'bg-yellow-100 text-yellow-800';
      case OrderStatus.PENDING_REVIEW:
        return 'bg-orange-100 text-orange-800';
      case OrderStatus.CONFIRMED:
        return 'bg-blue-100 text-blue-800';
      case OrderStatus.COMPLETED:
        return 'bg-green-100 text-green-800';
      case OrderStatus.CANCELLED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusActions = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.IN_PROGRESS:
        return [
          { label: 'Review', status: OrderStatus.PENDING_REVIEW, color: 'orange' },
          { label: 'Confirm', status: OrderStatus.CONFIRMED, color: 'blue' },
        ];
      case OrderStatus.PENDING_REVIEW:
        return [
          { label: 'Confirm', status: OrderStatus.CONFIRMED, color: 'blue' },
          { label: 'Cancel', status: OrderStatus.CANCELLED, color: 'red' },
        ];
      case OrderStatus.CONFIRMED:
        return [
          { label: 'Complete', status: OrderStatus.COMPLETED, color: 'green' },
          { label: 'Cancel', status: OrderStatus.CANCELLED, color: 'red' },
        ];
      default:
        return [];
    }
  };

  const formatOrderTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculateOrderTotal = (order: OrderWithItems) => {
    return order.items?.reduce((total, item) => total + item.price, 0) || 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Order Queue</h2>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-600">
            {orders.length} active orders
          </div>
          <button
            onClick={onOrderUpdated}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Order Grid */}
      {orders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white shadow rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
            >
              {/* Order Header */}
              <div className="px-4 py-3 border-b border-gray-200">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">
                      Order #{order.id.slice(-6)}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {formatOrderTime(order.createdAt)}
                    </p>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="px-4 py-3">
                <div className="space-y-2">
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900">
                            {item.quantity}x {item.menuItem?.name}
                          </span>
                          {item.confidenceScore < 0.9 && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              Review
                            </span>
                          )}
                        </div>
                        {item.modifications && item.modifications.length > 0 && (
                          <div className="text-sm text-gray-600 mt-1">
                            {item.modifications.map((mod, idx) => (
                              <span key={idx} className="mr-2">
                                {mod.type}: {mod.value}
                              </span>
                            ))}
                          </div>
                        )}
                        {item.originalTranscript && (
                          <div className="text-xs text-gray-500 mt-1 italic">
                            "{item.originalTranscript}"
                          </div>
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        ${item.price.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Special Instructions */}
                {order.specialInstructions && order.specialInstructions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-sm font-medium text-gray-900">Special Instructions:</p>
                    <ul className="text-sm text-gray-600 mt-1">
                      {order.specialInstructions.map((instruction, idx) => (
                        <li key={idx}>• {instruction}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Order Total */}
                <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
                  <span className="font-medium text-gray-900">Total:</span>
                  <span className="text-lg font-bold text-gray-900">
                    ${calculateOrderTotal(order).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Order Actions */}
              <div className="px-4 py-3 border-t border-gray-200">
                <div className="flex space-x-2">
                  {getStatusActions(order.status).map((action) => (
                    <button
                      key={action.status}
                      onClick={() => handleStatusChange(order.id, action.status)}
                      className={`flex-1 px-3 py-2 text-sm font-medium rounded-md ${
                        action.color === 'blue'
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : action.color === 'green'
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : action.color === 'orange'
                          ? 'bg-orange-600 text-white hover:bg-orange-700'
                          : action.color === 'red'
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-gray-600 text-white hover:bg-gray-700'
                      }`}
                    >
                      {action.label}
                    </button>
                  ))}
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📦</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No active orders</h3>
          <p className="text-gray-500">Orders will appear here when customers start placing them.</p>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};

// Order Details Modal Component
const OrderDetailsModal: React.FC<{
  order: OrderWithItems;
  onClose: () => void;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
}> = ({ order, onClose, onStatusChange }) => {
  const formatDateTime = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculateOrderTotal = (order: OrderWithItems) => {
    return order.items?.reduce((total, item) => total + item.price, 0) || 0;
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">
              Order #{order.id.slice(-6)} Details
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-6">
          {/* Order Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Order Time</label>
              <p className="mt-1 text-sm text-gray-900">{formatDateTime(order.createdAt)}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <p className="mt-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  order.status === OrderStatus.IN_PROGRESS ? 'bg-yellow-100 text-yellow-800' :
                  order.status === OrderStatus.PENDING_REVIEW ? 'bg-orange-100 text-orange-800' :
                  order.status === OrderStatus.CONFIRMED ? 'bg-blue-100 text-blue-800' :
                  order.status === OrderStatus.COMPLETED ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {order.status.replace('_', ' ')}
                </span>
              </p>
            </div>
          </div>

          {/* Transcript */}
          {order.transcript && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Original Transcript</label>
              <div className="mt-1 p-3 bg-gray-50 rounded-md">
                <p className="text-sm text-gray-900 italic">"{order.transcript}"</p>
              </div>
            </div>
          )}

          {/* Order Items */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Order Items</label>
            <div className="space-y-3">
              {order.items?.map((item) => (
                <div key={item.id} className="border border-gray-200 rounded-md p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-gray-900">
                          {item.quantity}x {item.menuItem?.name}
                        </h4>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          item.confidenceScore >= 0.9 ? 'bg-green-100 text-green-800' :
                          item.confidenceScore >= 0.7 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {Math.round(item.confidenceScore * 100)}% confidence
                        </span>
                      </div>
                      
                      {item.menuItem?.description && (
                        <p className="text-sm text-gray-600 mt-1">{item.menuItem.description}</p>
                      )}
                      
                      {item.modifications && item.modifications.length > 0 && (
                        <div className="mt-2">
                          <p className="text-sm font-medium text-gray-700">Modifications:</p>
                          <ul className="text-sm text-gray-600 mt-1">
                            {item.modifications.map((mod, idx) => (
                              <li key={idx}>
                                • {mod.type}: {mod.value}
                                {mod.priceAdjustment !== 0 && (
                                  <span className="ml-1">
                                    ({mod.priceAdjustment > 0 ? '+' : ''}${mod.priceAdjustment.toFixed(2)})
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {item.originalTranscript && (
                        <div className="mt-2">
                          <p className="text-sm font-medium text-gray-700">Original text:</p>
                          <p className="text-sm text-gray-600 italic">"{item.originalTranscript}"</p>
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">${item.price.toFixed(2)}</p>
                      <p className="text-sm text-gray-600">
                        ${(item.price / item.quantity).toFixed(2)} each
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Special Instructions */}
          {order.specialInstructions && order.specialInstructions.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Special Instructions</label>
              <ul className="mt-1 text-sm text-gray-900">
                {order.specialInstructions.map((instruction, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>{instruction}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Order Total */}
          <div className="border-t border-gray-200 pt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-medium text-gray-900">Total:</span>
              <span className="text-2xl font-bold text-gray-900">
                ${calculateOrderTotal(order).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            Close
          </button>
          {order.status !== OrderStatus.COMPLETED && order.status !== OrderStatus.CANCELLED && (
            <>
              {order.status === OrderStatus.IN_PROGRESS && (
                <button
                  onClick={() => {
                    onStatusChange(order.id, OrderStatus.CONFIRMED);
                    onClose();
                  }}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  Confirm Order
                </button>
              )}
              {order.status === OrderStatus.CONFIRMED && (
                <button
                  onClick={() => {
                    onStatusChange(order.id, OrderStatus.COMPLETED);
                    onClose();
                  }}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  Mark Complete
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { OrderingInterfaceProps, OrderWithItems, MenuItemWithModifiers, OrderStatus } from '../../types';
import { SplitScreenLayout } from './SplitScreenLayout';
import { CurrentOrderPanel } from './CurrentOrderPanel';
import { MenuReferencePanel } from './MenuReferencePanel';
import { OrderSummary } from './OrderSummary';

/**
 * Main ordering interface component that combines all UI elements
 * Implements tablet-optimized split-screen layout with real-time updates
 */
export const OrderingInterface: React.FC<OrderingInterfaceProps> = ({
  restaurantId,
  menuData,
  onOrderComplete,
}) => {
  const [currentOrder, setCurrentOrder] = useState<OrderWithItems | null>(null);
  const [isRecording] = useState(false);
  const [currentTranscript] = useState('');
  const [showReadableSummary, setShowReadableSummary] = useState(false);

  // Initialize empty order
  useEffect(() => {
    const initializeOrder = () => {
      const newOrder: OrderWithItems = {
        id: `temp-${Date.now()}`,
        restaurantId,
        sessionId: null,
        status: OrderStatus.IN_PROGRESS,
        totalAmount: 0,
        specialInstructions: [],
        audioLogUrl: null,
        transcript: null,
        createdAt: new Date(),
        completedAt: null,
        items: [],
      };
      setCurrentOrder(newOrder);
    };

    initializeOrder();
  }, [restaurantId]);

  const handleEditItem = (itemId: string) => {
    // TODO: Implement item editing modal/interface
    console.log('Edit item:', itemId);
  };

  const handleRemoveItem = (itemId: string) => {
    if (!currentOrder) return;

    const updatedOrder = {
      ...currentOrder,
      items: currentOrder.items?.filter(item => item.id !== itemId) || [],
    };
    
    setCurrentOrder(updatedOrder);
  };

  const handleConfirmOrder = () => {
    if (!currentOrder) return;

    // Calculate final total
    const subtotal = currentOrder.items?.reduce((total, item) => total + item.price * item.quantity, 0) || 0;
    const tax = subtotal * 0.08;
    const finalTotal = subtotal + tax;

    const finalOrder = {
      ...currentOrder,
      totalAmount: finalTotal,
      status: OrderStatus.CONFIRMED,
      completedAt: new Date(),
    };

    onOrderComplete(finalOrder);
  };

  const handleEditOrder = () => {
    setShowReadableSummary(false);
    // Additional edit logic can be added here
  };

  const handleMenuItemSelect = (item: MenuItemWithModifiers) => {
    if (!currentOrder) return;

    // Create a new order item
    const newOrderItem = {
      id: `item-${Date.now()}-${Math.random()}`,
      orderId: currentOrder.id,
      menuItemId: item.id,
      quantity: 1,
      modifications: [],
      confidenceScore: 1.0, // Manual selection has high confidence
      originalTranscript: null,
      price: item.price,
      menuItem: item,
    };

    const updatedOrder = {
      ...currentOrder,
      items: [...(currentOrder.items || []), newOrderItem],
    };

    setCurrentOrder(updatedOrder);
  };

  // TODO: These will be used when voice recording is implemented
  // const handleTranscriptionUpdate = (transcript: string) => {
  //   setCurrentTranscript(transcript);
  // };

  // const handleRecordingStateChange = (recording: boolean) => {
  //   setIsRecording(recording);
  //   if (!recording) {
  //     setCurrentTranscript('');
  //   }
  // };

  const leftPanel = (
    <CurrentOrderPanel
      order={currentOrder}
      isRecording={isRecording}
      currentTranscript={currentTranscript}
      onEditItem={handleEditItem}
      onRemoveItem={handleRemoveItem}
      onConfirmOrder={() => setShowReadableSummary(true)}
      onEditOrder={handleEditOrder}
    />
  );

  const rightPanel = (
    <MenuReferencePanel
      menuData={menuData}
      onItemSelect={handleMenuItemSelect}
    />
  );

  // Show readable summary modal when confirming order
  if (showReadableSummary && currentOrder) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Confirm Order</h2>
              <button
                onClick={() => setShowReadableSummary(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <div className="flex items-start space-x-3">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-blue-800 font-medium mb-1">Read this order to the customer:</p>
                    <p className="text-blue-700 text-sm">
                      Please confirm each item and any modifications before finalizing the order.
                    </p>
                  </div>
                </div>
              </div>

              <OrderSummary
                order={currentOrder}
                onConfirm={handleConfirmOrder}
                onEdit={handleEditOrder}
                readableFormat={true}
              />
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setShowReadableSummary(false)}
                className="flex-1 px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Back to Edit
              </button>
              <button
                onClick={handleConfirmOrder}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
              >
                Confirm & Complete Order
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <SplitScreenLayout leftPanel={leftPanel} rightPanel={rightPanel} />;
};
import React, { useState, useEffect } from 'react';
import { Restaurant, MenuWithCategories, OrderWithItems } from '../../types';
import { RestaurantSetup } from './RestaurantSetup';
import { MenuManagement } from './MenuManagement';
import { OrderQueue } from './OrderQueue';
import { Settings } from './Settings';

interface POSDashboardProps {
  restaurantId?: string;
}

type ActiveTab = 'setup' | 'menu' | 'orders' | 'settings';

export const POSDashboard: React.FC<POSDashboardProps> = ({ restaurantId }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('setup');
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menus, setMenus] = useState<MenuWithCategories[]>([]);
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (restaurantId) {
      loadRestaurantData();
    }
  }, [restaurantId]);

  const loadRestaurantData = async () => {
    if (!restaurantId) return;
    
    setLoading(true);
    try {
      // Load restaurant data
      const restaurantResponse = await fetch(`/api/restaurants/${restaurantId}`);
      const restaurantData = await restaurantResponse.json();
      
      if (restaurantData.success) {
        setRestaurant(restaurantData.data);
      }

      // Load menus
      const menusResponse = await fetch(`/api/menus/restaurant/${restaurantId}`);
      const menusData = await menusResponse.json();
      
      if (menusData.success) {
        setMenus(menusData.data);
      }

      // Load order queue
      const ordersResponse = await fetch(`/api/orders/queue/${restaurantId}`);
      const ordersData = await ordersResponse.json();
      
      if (ordersData.success) {
        setOrders(ordersData.data);
      }
    } catch (error) {
      console.error('Error loading restaurant data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestaurantCreated = (newRestaurant: Restaurant) => {
    setRestaurant(newRestaurant);
    setActiveTab('menu');
  };

  const handleMenuUpdated = () => {
    loadRestaurantData();
  };

  const handleOrderUpdated = () => {
    loadRestaurantData();
  };

  const tabs = [
    { id: 'setup' as ActiveTab, label: 'Restaurant Setup', icon: '🏪' },
    { id: 'menu' as ActiveTab, label: 'Menu Management', icon: '📋' },
    { id: 'orders' as ActiveTab, label: 'Order Queue', icon: '📦' },
    { id: 'settings' as ActiveTab, label: 'Settings', icon: '⚙️' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading restaurant data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Talk-Order POS</h1>
              {restaurant && (
                <p className="text-sm text-gray-600">{restaurant.name}</p>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">System Online</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {activeTab === 'setup' && (
          <RestaurantSetup
            restaurant={restaurant}
            onRestaurantCreated={handleRestaurantCreated}
            onRestaurantUpdated={loadRestaurantData}
          />
        )}
        
        {activeTab === 'menu' && restaurant && (
          <MenuManagement
            restaurant={restaurant}
            menus={menus}
            onMenuUpdated={handleMenuUpdated}
          />
        )}
        
        {activeTab === 'orders' && restaurant && (
          <OrderQueue
            restaurant={restaurant}
            orders={orders}
            onOrderUpdated={handleOrderUpdated}
          />
        )}
        
        {activeTab === 'settings' && restaurant && (
          <Settings
            restaurant={restaurant}
            onSettingsUpdated={loadRestaurantData}
          />
        )}
      </main>
    </div>
  );
};
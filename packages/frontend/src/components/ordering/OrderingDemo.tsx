import React from 'react';
import { OrderingInterface } from './OrderingInterface';
import { MenuData, OrderWithItems, ModifierType } from '../../types';

/**
 * Demo component showcasing the ordering interface with sample McDonald's data
 */
export const OrderingDemo: React.FC = () => {
  // Sample McDonald's menu data based on the seed file
  const sampleMenuData: MenuData = {
    id: 'demo-menu-1',
    name: "McDonald's All Day Menu",
    categories: [
      {
        id: 'burgers',
        menuId: 'demo-menu-1',
        name: 'Burgers & Sandwiches',
        displayOrder: 1,
        items: [
          {
            id: 'big-mac',
            categoryId: 'burgers',
            name: 'Big Mac',
            description: 'Two all-beef patties, special sauce, lettuce, cheese, pickles, onions on a sesame seed bun',
            price: 5.99,
            inStock: true,
            aliases: ['big mac', 'bigmac', 'big mack', 'signature burger'],
            modifiers: [
              {
                id: 'no-pickles',
                itemId: 'big-mac',
                name: 'No Pickles',
                priceAdjustment: 0,
                type: ModifierType.REMOVAL,
                required: false,
              },
              {
                id: 'no-onions',
                itemId: 'big-mac',
                name: 'No Onions',
                priceAdjustment: 0,
                type: ModifierType.REMOVAL,
                required: false,
              },
              {
                id: 'extra-sauce',
                itemId: 'big-mac',
                name: 'Extra Sauce',
                priceAdjustment: 0.50,
                type: ModifierType.ADDITION,
                required: false,
              },
              {
                id: 'no-middle-bun',
                itemId: 'big-mac',
                name: 'No Middle Bun',
                priceAdjustment: 0,
                type: ModifierType.REMOVAL,
                required: false,
              },
            ],
          },
          {
            id: 'quarter-pounder',
            categoryId: 'burgers',
            name: 'Quarter Pounder with Cheese',
            description: 'Quarter pound of 100% fresh beef with cheese',
            price: 6.49,
            inStock: true,
            aliases: ['quarter pounder', 'qpc', 'quarter pounder with cheese', 'quarter pound'],
            modifiers: [
              {
                id: 'no-cheese',
                itemId: 'quarter-pounder',
                name: 'No Cheese',
                priceAdjustment: -0.50,
                type: ModifierType.REMOVAL,
                required: false,
              },
              {
                id: 'extra-cheese',
                itemId: 'quarter-pounder',
                name: 'Extra Cheese',
                priceAdjustment: 0.50,
                type: ModifierType.ADDITION,
                required: false,
              },
              {
                id: 'well-done',
                itemId: 'quarter-pounder',
                name: 'Well Done',
                priceAdjustment: 0,
                type: ModifierType.COOKING_STYLE,
                required: false,
              },
            ],
          },
        ],
      },
      {
        id: 'chicken',
        menuId: 'demo-menu-1',
        name: 'Chicken & Fish',
        displayOrder: 2,
        items: [
          {
            id: 'mcchicken',
            categoryId: 'chicken',
            name: 'McChicken',
            description: 'Crispy chicken sandwich with lettuce and mayo',
            price: 3.99,
            inStock: true,
            aliases: ['mcchicken', 'mc chicken', 'chicken sandwich', 'crispy chicken'],
            modifiers: [],
          },
          {
            id: 'mcnuggets',
            categoryId: 'chicken',
            name: 'Chicken McNuggets',
            description: 'Tender white meat chicken nuggets',
            price: 4.99,
            inStock: true,
            aliases: ['nuggets', 'chicken nuggets', 'mcnuggets', 'mc nuggets', 'chicken mcnuggets'],
            modifiers: [
              {
                id: '4-piece',
                itemId: 'mcnuggets',
                name: '4 Piece',
                priceAdjustment: -1.50,
                type: ModifierType.SUBSTITUTION,
                required: false,
              },
              {
                id: '6-piece',
                itemId: 'mcnuggets',
                name: '6 Piece',
                priceAdjustment: -1.00,
                type: ModifierType.SUBSTITUTION,
                required: false,
              },
              {
                id: '10-piece',
                itemId: 'mcnuggets',
                name: '10 Piece',
                priceAdjustment: 0,
                type: ModifierType.SUBSTITUTION,
                required: false,
              },
              {
                id: '20-piece',
                itemId: 'mcnuggets',
                name: '20 Piece',
                priceAdjustment: 4.00,
                type: ModifierType.SUBSTITUTION,
                required: false,
              },
            ],
          },
        ],
      },
      {
        id: 'sides',
        menuId: 'demo-menu-1',
        name: 'Sides',
        displayOrder: 3,
        items: [
          {
            id: 'fries',
            categoryId: 'sides',
            name: 'French Fries',
            description: 'Golden crispy fries',
            price: 2.49,
            inStock: true,
            aliases: ['fries', 'french fries', 'small fries', 'medium fries', 'large fries'],
            modifiers: [
              {
                id: 'small-fries',
                itemId: 'fries',
                name: 'Small',
                priceAdjustment: 0,
                type: ModifierType.SUBSTITUTION,
                required: false,
              },
              {
                id: 'medium-fries',
                itemId: 'fries',
                name: 'Medium',
                priceAdjustment: 0.50,
                type: ModifierType.SUBSTITUTION,
                required: false,
              },
              {
                id: 'large-fries',
                itemId: 'fries',
                name: 'Large',
                priceAdjustment: 1.00,
                type: ModifierType.SUBSTITUTION,
                required: false,
              },
              {
                id: 'no-salt',
                itemId: 'fries',
                name: 'No Salt',
                priceAdjustment: 0,
                type: ModifierType.COOKING_STYLE,
                required: false,
              },
            ],
          },
        ],
      },
      {
        id: 'beverages',
        menuId: 'demo-menu-1',
        name: 'Beverages',
        displayOrder: 4,
        items: [
          {
            id: 'coke',
            categoryId: 'beverages',
            name: 'Coca-Cola',
            description: 'Classic Coca-Cola',
            price: 1.99,
            inStock: true,
            aliases: ['coke', 'coca cola', 'cola', 'soft drink', 'soda'],
            modifiers: [
              {
                id: 'small-drink',
                itemId: 'coke',
                name: 'Small',
                priceAdjustment: 0,
                type: ModifierType.SUBSTITUTION,
                required: false,
              },
              {
                id: 'medium-drink',
                itemId: 'coke',
                name: 'Medium',
                priceAdjustment: 0.30,
                type: ModifierType.SUBSTITUTION,
                required: false,
              },
              {
                id: 'large-drink',
                itemId: 'coke',
                name: 'Large',
                priceAdjustment: 0.60,
                type: ModifierType.SUBSTITUTION,
                required: false,
              },
              {
                id: 'no-ice',
                itemId: 'coke',
                name: 'No Ice',
                priceAdjustment: 0,
                type: ModifierType.COOKING_STYLE,
                required: false,
              },
            ],
          },
        ],
      },
      {
        id: 'desserts',
        menuId: 'demo-menu-1',
        name: 'Desserts',
        displayOrder: 5,
        items: [
          {
            id: 'mcflurry',
            categoryId: 'desserts',
            name: 'Oreo McFlurry',
            description: 'Vanilla soft serve with Oreo cookie pieces',
            price: 3.49,
            inStock: false, // Out of stock for demo
            aliases: ['mcflurry', 'oreo mcflurry', 'ice cream', 'oreo ice cream'],
            modifiers: [],
          },
        ],
      },
    ],
  };

  const handleOrderComplete = (order: OrderWithItems) => {
    console.log('Order completed:', order);
    alert(`Order completed! Total: $${order.totalAmount.toFixed(2)}\n\nItems:\n${
      order.items?.map(item => `- ${item.quantity}x ${item.menuItem.name}`).join('\n') || 'No items'
    }`);
  };

  return (
    <div className="h-screen bg-gray-50">
      {/* Demo Header */}
      <div className="bg-blue-600 text-white p-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-2">Talk-Order Demo - Ordering Interface</h1>
          <p className="text-blue-100">
            This demo showcases the tablet-optimized ordering interface with split-screen layout, 
            confidence indicators, and real-time order updates.
          </p>
        </div>
      </div>

      {/* Demo Instructions */}
      <div className="bg-yellow-50 border-b border-yellow-200 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-start space-x-3">
            <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-yellow-800 font-medium mb-1">Demo Instructions:</p>
              <ul className="text-yellow-700 text-sm space-y-1">
                <li>• Click menu items on the right to add them to the order</li>
                <li>• Notice the confidence indicators (green = high, yellow = medium, red = low)</li>
                <li>• Try the "Confirm Order" button to see the staff-readable summary</li>
                <li>• The Oreo McFlurry is out of stock to demonstrate unavailable items</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Ordering Interface */}
      <div className="h-full">
        <OrderingInterface
          restaurantId="demo-restaurant-1"
          menuData={sampleMenuData}
          onOrderComplete={handleOrderComplete}
        />
      </div>
    </div>
  );
};
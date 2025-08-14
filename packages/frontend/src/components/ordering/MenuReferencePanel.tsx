import React, { useState } from 'react';
import { MenuData, MenuItemWithModifiers } from '../../types';

interface MenuReferencePanelProps {
  menuData: MenuData;
  onItemSelect?: (item: MenuItemWithModifiers) => void;
  selectedCategoryId?: string;
}

/**
 * Right panel component for menu reference with category navigation
 */
export const MenuReferencePanel: React.FC<MenuReferencePanelProps> = ({
  menuData,
  onItemSelect,
  selectedCategoryId,
}) => {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    selectedCategoryId || menuData.categories[0]?.id || ''
  );

  const activeCategory = menuData.categories.find(cat => cat.id === activeCategoryId);

  const handleCategorySelect = (categoryId: string) => {
    setActiveCategoryId(categoryId);
  };

  const handleItemClick = (item: MenuItemWithModifiers) => {
    if (onItemSelect) {
      onItemSelect(item);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="p-6 bg-white border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Menu Reference</h2>
        <p className="text-sm text-gray-600 mt-1">{menuData.name}</p>
      </div>

      {/* Category Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex flex-wrap gap-2">
            {menuData.categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategorySelect(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeCategoryId === category.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.name}
                <span className="ml-2 text-xs opacity-75">
                  ({category.items?.length || 0})
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeCategory ? (
          <div className="space-y-4">
            {activeCategory.items && activeCategory.items.length > 0 ? (
              activeCategory.items.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white rounded-lg border border-gray-200 p-4 transition-all hover:shadow-md ${
                    onItemSelect ? 'cursor-pointer hover:border-blue-300' : ''
                  } ${!item.inStock ? 'opacity-50' : ''}`}
                  onClick={() => item.inStock && handleItemClick(item)}
                >
                  {/* Item Header */}
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        {!item.inStock && (
                          <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                            Out of Stock
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">${item.price.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Aliases */}
                  {item.aliases && item.aliases.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-gray-500 mb-1">Also known as:</p>
                      <div className="flex flex-wrap gap-1">
                        {item.aliases.map((alias, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                          >
                            {alias}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Modifiers */}
                  {item.modifiers && item.modifiers.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-2">Available modifications:</p>
                      <div className="grid grid-cols-1 gap-1">
                        {item.modifiers.slice(0, 4).map((modifier) => (
                          <div
                            key={modifier.id}
                            className="flex items-center justify-between text-xs text-gray-600"
                          >
                            <span className="flex items-center space-x-1">
                              <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                              <span>{modifier.name}</span>
                              {modifier.required && (
                                <span className="text-red-500">*</span>
                              )}
                            </span>
                            {modifier.priceAdjustment !== 0 && (
                              <span className="text-gray-500">
                                {modifier.priceAdjustment > 0 ? '+' : ''}${modifier.priceAdjustment.toFixed(2)}
                              </span>
                            )}
                          </div>
                        ))}
                        {item.modifiers.length > 4 && (
                          <p className="text-xs text-gray-500 italic">
                            +{item.modifiers.length - 4} more options
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Click hint */}
                  {onItemSelect && item.inStock && (
                    <div className="mt-3 pt-2 border-t border-gray-100">
                      <p className="text-xs text-blue-600 font-medium">
                        Click to add to order
                      </p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.562M15 6.306a7.962 7.962 0 00-6 0m6 0V5a2 2 0 00-2-2H9a2 2 0 00-2 2v1.306" />
                  </svg>
                </div>
                <p className="text-gray-500">No items in this category</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-gray-500">No categories available</p>
          </div>
        )}
      </div>

      {/* Footer with quick stats */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>
            {menuData.categories.length} categories
          </span>
          <span>
            {menuData.categories.reduce((total, cat) => total + (cat.items?.length || 0), 0)} total items
          </span>
          <span>
            {menuData.categories.reduce((total, cat) => 
              total + (cat.items?.filter(item => item.inStock).length || 0), 0
            )} available
          </span>
        </div>
      </div>
    </div>
  );
};
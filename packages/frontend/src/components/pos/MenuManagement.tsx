import React, { useState } from 'react';
import { Restaurant, MenuWithCategories, CategoryWithItems, MenuItemWithModifiers, ModifierType } from '../../types';

interface MenuManagementProps {
  restaurant: Restaurant;
  menus: MenuWithCategories[];
  onMenuUpdated: () => void;
}

export const MenuManagement: React.FC<MenuManagementProps> = ({
  restaurant,
  menus,
  onMenuUpdated,
}) => {
  const [activeMenu, setActiveMenu] = useState<MenuWithCategories | null>(menus[0] || null);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showCreateCategory, setShowCreateCategory] = useState(false);
  const [showCreateItem, setShowCreateItem] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CategoryWithItems | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItemWithModifiers | null>(null);

  const handleCreateMenu = async (name: string) => {
    try {
      const response = await fetch('/api/menus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: restaurant.id,
          name,
          active: true,
        }),
      });

      const data = await response.json();
      if (data.success) {
        onMenuUpdated();
        setShowCreateMenu(false);
      }
    } catch (error) {
      console.error('Error creating menu:', error);
    }
  };

  const handleCreateCategory = async (name: string, displayOrder: number) => {
    if (!activeMenu) return;

    try {
      const response = await fetch('/api/menus/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          menuId: activeMenu.id,
          name,
          displayOrder,
        }),
      });

      const data = await response.json();
      if (data.success) {
        onMenuUpdated();
        setShowCreateCategory(false);
      }
    } catch (error) {
      console.error('Error creating category:', error);
    }
  };

  const handleCreateItem = async (itemData: any) => {
    if (!selectedCategory) return;

    try {
      const response = await fetch('/api/menus/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: selectedCategory.id,
          ...itemData,
        }),
      });

      const data = await response.json();
      if (data.success) {
        onMenuUpdated();
        setShowCreateItem(false);
        setSelectedCategory(null);
      }
    } catch (error) {
      console.error('Error creating item:', error);
    }
  };

  const handleToggleStock = async (itemId: string) => {
    try {
      const response = await fetch(`/api/menus/items/${itemId}/toggle-stock`, {
        method: 'PATCH',
      });

      const data = await response.json();
      if (data.success) {
        onMenuUpdated();
      }
    } catch (error) {
      console.error('Error toggling stock:', error);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      const response = await fetch(`/api/menus/items/${itemId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        onMenuUpdated();
      }
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Menu Management</h2>
        <button
          onClick={() => setShowCreateMenu(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
        >
          Create New Menu
        </button>
      </div>

      {/* Menu Selector */}
      {menus.length > 0 && (
        <div className="bg-white shadow rounded-lg p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Active Menu
          </label>
          <select
            value={activeMenu?.id || ''}
            onChange={(e) => {
              const menu = menus.find(m => m.id === e.target.value);
              setActiveMenu(menu || null);
            }}
            className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 bg-white"
          >
            {menus.map((menu) => (
              <option key={menu.id} value={menu.id}>
                {menu.name} {menu.active ? '(Active)' : '(Inactive)'}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Menu Content */}
      {activeMenu ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Categories */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Categories</h3>
              <button
                onClick={() => setShowCreateCategory(true)}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                + Add Category
              </button>
            </div>
            <div className="p-4 space-y-2">
              {activeMenu.categories?.map((category) => (
                <div
                  key={category.id}
                  onClick={() => setSelectedCategory(category)}
                  className={`p-3 rounded-md cursor-pointer transition-colors ${
                    selectedCategory?.id === category.id
                      ? 'bg-blue-50 border border-blue-200'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-900">{category.name}</span>
                    <span className="text-sm text-gray-500">
                      {category.items?.length || 0} items
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Items */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">
                {selectedCategory ? `${selectedCategory.name} Items` : 'Select a Category'}
              </h3>
              {selectedCategory && (
                <button
                  onClick={() => setShowCreateItem(true)}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  + Add Item
                </button>
              )}
            </div>
            <div className="p-4 space-y-2">
              {selectedCategory?.items?.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-md border border-gray-200 hover:border-gray-300"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">{item.name}</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          item.inStock 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {item.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">
                        ${item.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleToggleStock(item.id)}
                        className={`text-xs px-2 py-1 rounded ${
                          item.inStock
                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {item.inStock ? 'Mark Out' : 'Mark In'}
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="text-xs px-2 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Item Details */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Item Details</h3>
            </div>
            <div className="p-4">
              {selectedItem ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{selectedItem.name}</h4>
                    <p className="text-sm text-gray-600">{selectedItem.description}</p>
                    <p className="text-lg font-bold text-gray-900">${selectedItem.price.toFixed(2)}</p>
                  </div>
                  
                  {selectedItem.modifiers && selectedItem.modifiers.length > 0 && (
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Modifiers</h5>
                      <div className="space-y-2">
                        {selectedItem.modifiers.map((modifier) => (
                          <div key={modifier.id} className="text-sm">
                            <span className="font-medium">{modifier.name}</span>
                            <span className="text-gray-500 ml-2">
                              ({modifier.type}) {modifier.priceAdjustment !== 0 && `$${modifier.priceAdjustment.toFixed(2)}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-center">Select an item to view details</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500">No menus found. Create your first menu to get started.</p>
        </div>
      )}

      {/* Modals */}
      {showCreateMenu && (
        <CreateMenuModal
          onClose={() => setShowCreateMenu(false)}
          onSubmit={handleCreateMenu}
        />
      )}

      {showCreateCategory && activeMenu && (
        <CreateCategoryModal
          onClose={() => setShowCreateCategory(false)}
          onSubmit={handleCreateCategory}
          existingCategories={activeMenu.categories || []}
        />
      )}

      {showCreateItem && selectedCategory && (
        <CreateItemModal
          onClose={() => {
            setShowCreateItem(false);
            setSelectedCategory(null);
          }}
          onSubmit={handleCreateItem}
        />
      )}
    </div>
  );
};

// Modal Components
const CreateMenuModal: React.FC<{
  onClose: () => void;
  onSubmit: (name: string) => void;
}> = ({ onClose, onSubmit }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Menu</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Menu name"
            className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 bg-white"
            autoFocus
          />
          <div className="mt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const CreateCategoryModal: React.FC<{
  onClose: () => void;
  onSubmit: (name: string, displayOrder: number) => void;
  existingCategories: CategoryWithItems[];
}> = ({ onClose, onSubmit, existingCategories }) => {
  const [name, setName] = useState('');
  const [displayOrder, setDisplayOrder] = useState(existingCategories.length);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name.trim(), displayOrder);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Category</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Category Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 bg-white"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Display Order</label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(parseInt(e.target.value))}
              className="mt-1 w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 bg-white"
            />
          </div>
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const CreateItemModal: React.FC<{
  onClose: () => void;
  onSubmit: (data: any) => void;
}> = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    aliases: '',
    inStock: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      aliases: formData.aliases.split(',').map(a => a.trim()).filter(a => a),
    });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Item</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Item Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="mt-1 w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 bg-white"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="mt-1 w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 bg-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Price</label>
            <input
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
              className="mt-1 w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Aliases (comma-separated)</label>
            <input
              type="text"
              value={formData.aliases}
              onChange={(e) => setFormData(prev => ({ ...prev, aliases: e.target.value }))}
              placeholder="burger, hamburger, beef burger"
              className="mt-1 w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 bg-white"
            />
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={formData.inStock}
              onChange={(e) => setFormData(prev => ({ ...prev, inStock: e.target.checked }))}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label className="ml-2 block text-sm text-gray-900">In Stock</label>
          </div>
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
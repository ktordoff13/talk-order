import React, { useState } from 'react';
import { Restaurant, RestaurantSettings } from '../../types';

interface RestaurantSetupProps {
  restaurant: Restaurant | null;
  onRestaurantCreated: (restaurant: Restaurant) => void;
  onRestaurantUpdated: () => void;
}

export const RestaurantSetup: React.FC<RestaurantSetupProps> = ({
  restaurant,
  onRestaurantCreated,
  onRestaurantUpdated,
}) => {
  const [formData, setFormData] = useState({
    name: restaurant?.name || '',
    wakeWord: restaurant?.settings?.wakeWord || 'Talk-Order',
    confidenceThreshold: restaurant?.settings?.confidenceThreshold || 0.8,
    autoConfirmHighConfidence: restaurant?.settings?.autoConfirmHighConfidence || false,
    enableAudioLogging: restaurant?.settings?.enableAudioLogging || true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const settings: RestaurantSettings = {
        wakeWord: formData.wakeWord,
        confidenceThreshold: formData.confidenceThreshold,
        autoConfirmHighConfidence: formData.autoConfirmHighConfidence,
        enableAudioLogging: formData.enableAudioLogging,
      };

      if (restaurant) {
        // Update existing restaurant
        const response = await fetch(`/api/restaurants/${restaurant.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            settings,
          }),
        });

        const data = await response.json();
        if (data.success) {
          onRestaurantUpdated();
        } else {
          setError(data.error || 'Failed to update restaurant');
        }
      } else {
        // Create new restaurant
        const response = await fetch('/api/restaurants', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            settings,
          }),
        });

        const data = await response.json();
        if (data.success) {
          onRestaurantCreated(data.data);
        } else {
          setError(data.error || 'Failed to create restaurant');
        }
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) : value,
    }));
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            {restaurant ? 'Update Restaurant' : 'Restaurant Setup'}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {restaurant 
              ? 'Update your restaurant information and voice ordering settings.'
              : 'Set up your restaurant and configure voice ordering settings.'
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">{error}</div>
                </div>
              </div>
            </div>
          )}

          {/* Restaurant Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Restaurant Name
            </label>
            <input
              type="text"
              name="name"
              id="name"
              required
              value={formData.name}
              onChange={handleInputChange}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 placeholder-gray-500 bg-white"
              placeholder="Enter restaurant name"
            />
          </div>

          {/* Voice Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Voice Ordering Settings</h3>
            
            {/* Wake Word */}
            <div>
              <label htmlFor="wakeWord" className="block text-sm font-medium text-gray-700">
                Wake Word
              </label>
              <input
                type="text"
                name="wakeWord"
                id="wakeWord"
                value={formData.wakeWord}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 placeholder-gray-500 bg-white"
                placeholder="Talk-Order"
              />
              <p className="mt-1 text-xs text-gray-500">
                The phrase that activates voice ordering
              </p>
            </div>

            {/* Confidence Threshold */}
            <div>
              <label htmlFor="confidenceThreshold" className="block text-sm font-medium text-gray-700">
                Confidence Threshold ({Math.round(formData.confidenceThreshold * 100)}%)
              </label>
              <input
                type="range"
                name="confidenceThreshold"
                id="confidenceThreshold"
                min="0.5"
                max="1.0"
                step="0.05"
                value={formData.confidenceThreshold}
                onChange={handleInputChange}
                className="mt-1 block w-full accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>50% (Low)</span>
                <span>100% (High)</span>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Minimum confidence level for automatic order processing
              </p>
            </div>

            {/* Auto Confirm High Confidence */}
            <div className="flex items-center">
              <input
                id="autoConfirmHighConfidence"
                name="autoConfirmHighConfidence"
                type="checkbox"
                checked={formData.autoConfirmHighConfidence}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="autoConfirmHighConfidence" className="ml-2 block text-sm text-gray-900">
                Auto-confirm high confidence orders
              </label>
            </div>

            {/* Enable Audio Logging */}
            <div className="flex items-center">
              <input
                id="enableAudioLogging"
                name="enableAudioLogging"
                type="checkbox"
                checked={formData.enableAudioLogging}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="enableAudioLogging" className="ml-2 block text-sm text-gray-900">
                Enable audio logging for quality assurance
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {restaurant ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                restaurant ? 'Update Restaurant' : 'Create Restaurant'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
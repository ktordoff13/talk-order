import React, { useState } from 'react';
import { Restaurant, RestaurantSettings } from '../../types';

interface SettingsProps {
  restaurant: Restaurant;
  onSettingsUpdated: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  restaurant,
  onSettingsUpdated,
}) => {
  const [formData, setFormData] = useState<RestaurantSettings>({
    wakeWord: restaurant.settings?.wakeWord || 'Talk-Order',
    confidenceThreshold: restaurant.settings?.confidenceThreshold || 0.8,
    autoConfirmHighConfidence: restaurant.settings?.autoConfirmHighConfidence || false,
    enableAudioLogging: restaurant.settings?.enableAudioLogging || true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch(`/api/restaurants/${restaurant.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          settings: formData,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSuccess(true);
        onSettingsUpdated();
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(data.error || 'Failed to update settings');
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

  const handleReset = () => {
    setFormData({
      wakeWord: restaurant.settings?.wakeWord || 'Talk-Order',
      confidenceThreshold: restaurant.settings?.confidenceThreshold || 0.8,
      autoConfirmHighConfidence: restaurant.settings?.autoConfirmHighConfidence || false,
      enableAudioLogging: restaurant.settings?.enableAudioLogging || true,
    });
    setError(null);
    setSuccess(false);
  };

  const testWakeWord = () => {
    // This would integrate with the voice recognition system
    alert(`Testing wake word: "${formData.wakeWord}"\n\nIn a real implementation, this would test the wake word detection.`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="mt-1 text-sm text-gray-600">
          Configure voice ordering settings and system preferences for {restaurant.name}.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Form */}
        <div className="lg:col-span-2">
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Voice Ordering Configuration</h3>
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

              {success && (
                <div className="bg-green-50 border border-green-200 rounded-md p-4">
                  <div className="flex">
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-green-800">Success</h3>
                      <div className="mt-2 text-sm text-green-700">Settings updated successfully!</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Wake Word */}
              <div>
                <label htmlFor="wakeWord" className="block text-sm font-medium text-gray-700">
                  Wake Word
                </label>
                <div className="mt-1 flex rounded-md shadow-sm">
                  <input
                    type="text"
                    name="wakeWord"
                    id="wakeWord"
                    value={formData.wakeWord}
                    onChange={handleInputChange}
                    className="flex-1 block w-full border-gray-300 rounded-l-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 placeholder-gray-500 bg-white"
                    placeholder="Talk-Order"
                  />
                  <button
                    type="button"
                    onClick={testWakeWord}
                    className="inline-flex items-center px-3 py-2 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 text-gray-500 text-sm hover:bg-gray-100"
                  >
                    Test
                  </button>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  The phrase customers say to activate voice ordering. Keep it simple and unique.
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
                  <span>50% (Low - More orders auto-processed)</span>
                  <span>100% (High - More orders need review)</span>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Orders below this confidence level will be flagged for staff review.
                </p>
              </div>

              {/* Auto Confirm High Confidence */}
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="autoConfirmHighConfidence"
                    name="autoConfirmHighConfidence"
                    type="checkbox"
                    checked={formData.autoConfirmHighConfidence}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="autoConfirmHighConfidence" className="font-medium text-gray-700">
                    Auto-confirm high confidence orders
                  </label>
                  <p className="text-gray-500">
                    Automatically confirm orders that exceed the confidence threshold without staff review.
                  </p>
                </div>
              </div>

              {/* Enable Audio Logging */}
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="enableAudioLogging"
                    name="enableAudioLogging"
                    type="checkbox"
                    checked={formData.enableAudioLogging}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="enableAudioLogging" className="font-medium text-gray-700">
                    Enable audio logging
                  </label>
                  <p className="text-gray-500">
                    Store audio recordings for quality assurance and system improvement. 
                    Audio is encrypted and automatically deleted after 30 days.
                  </p>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Reset
                </button>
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
                      Saving...
                    </>
                  ) : (
                    'Save Settings'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Settings Info Panel */}
        <div className="space-y-6">
          {/* Current Settings Summary */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Current Settings</h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Wake Word</dt>
                <dd className="mt-1 text-sm text-gray-900">"{restaurant.settings?.wakeWord || 'Talk-Order'}"</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Confidence Threshold</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {Math.round((restaurant.settings?.confidenceThreshold || 0.8) * 100)}%
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Auto-confirm</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {restaurant.settings?.autoConfirmHighConfidence ? 'Enabled' : 'Disabled'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Audio Logging</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {restaurant.settings?.enableAudioLogging ? 'Enabled' : 'Disabled'}
                </dd>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">System Status</h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-900">Voice Recognition: Online</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-900">AI Processing: Online</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-900">Database: Connected</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-900">Audio Storage: Limited</span>
              </div>
            </div>
          </div>

          {/* Help & Tips */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg">
            <div className="px-6 py-4">
              <h3 className="text-lg font-medium text-blue-900 mb-3">💡 Tips</h3>
              <ul className="text-sm text-blue-800 space-y-2">
                <li>• Lower confidence thresholds process more orders automatically but may have more errors</li>
                <li>• Test your wake word with staff to ensure it's easy to say and remember</li>
                <li>• Enable audio logging to improve system accuracy over time</li>
                <li>• Auto-confirm is recommended only after testing your confidence threshold</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
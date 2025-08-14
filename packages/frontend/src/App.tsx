import { useState } from 'react';
import { POSDashboard } from './components/pos/POSDashboard';
import { OrderingDemo } from './components/ordering/OrderingDemo';

type AppMode = 'pos' | 'ordering';

function App() {
  const [mode, setMode] = useState<AppMode>('ordering');

  return (
    <div className="h-screen">
      {/* Mode Switcher */}
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-2">
          <div className="flex space-x-2">
            <button
              onClick={() => setMode('pos')}
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                mode === 'pos'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              POS Demo
            </button>
            <button
              onClick={() => setMode('ordering')}
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                mode === 'ordering'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              Ordering Interface
            </button>
          </div>
        </div>
      </div>

      {/* App Content */}
      {mode === 'pos' ? <POSDashboard /> : <OrderingDemo />}
    </div>
  );
}

export default App;
import React from 'react';
import { SplitScreenLayoutProps } from '../../types';

/**
 * Tablet-optimized split-screen layout component
 * Left panel: Current order display
 * Right panel: Menu reference
 */
export const SplitScreenLayout: React.FC<SplitScreenLayoutProps> = ({
  leftPanel,
  rightPanel,
}) => {
  return (
    <div className="h-screen flex bg-gray-50">
      {/* Left Panel - Current Order */}
      <div className="w-1/2 bg-white border-r border-gray-200 flex flex-col">
        <div className="flex-1 overflow-hidden">
          {leftPanel}
        </div>
      </div>

      {/* Right Panel - Menu Reference */}
      <div className="w-1/2 bg-gray-50 flex flex-col">
        <div className="flex-1 overflow-hidden">
          {rightPanel}
        </div>
      </div>
    </div>
  );
};
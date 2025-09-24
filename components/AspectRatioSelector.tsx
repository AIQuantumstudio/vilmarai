import React from 'react';
import { ImageIcon } from './icons/ImageIcon';
import { SquareIcon } from './icons/SquareIcon';
import { LandscapeIcon } from './icons/LandscapeIcon';
import { PortraitIcon } from './icons/PortraitIcon';

interface AspectRatioSelectorProps {
  selectedRatio: string;
  onRatioChange: (ratio: string) => void;
}

const ratios = [
  { id: 'original', name: 'Original', icon: ImageIcon },
  { id: '1:1', name: 'Square', icon: SquareIcon },
  { id: '16:9', name: 'Landscape', icon: LandscapeIcon },
  { id: '9:16', name: 'Portrait', icon: PortraitIcon },
];

const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({ selectedRatio, onRatioChange }) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      {ratios.map((ratio) => {
        const isSelected = selectedRatio === ratio.id;
        const Icon = ratio.icon;
        return (
          <button
            key={ratio.id}
            type="button"
            onClick={() => onRatioChange(ratio.id)}
            className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2
              ${
                isSelected
                  ? 'bg-brand-primary border-brand-primary text-white shadow-lg'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-brand-secondary hover:text-brand-secondary'
              }
            `}
            aria-pressed={isSelected}
          >
            <Icon className="w-7 h-7 mb-1" />
            <span className="text-sm font-semibold">{ratio.name}</span>
            <span className="text-xs opacity-75">{ratio.id !== 'original' ? ratio.id : <>&nbsp;</>}</span>
          </button>
        );
      })}
    </div>
  );
};

export default AspectRatioSelector;

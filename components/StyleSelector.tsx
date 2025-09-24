import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';
import { PhotoIcon } from './icons/PhotoIcon';
import { PaintBrushIcon } from './icons/PaintBrushIcon';
import { MinimalistIcon } from './icons/MinimalistIcon';

interface StyleSelectorProps {
  selectedStyle: string;
  onStyleChange: (style: string) => void;
}

const styles = [
  { id: 'default', name: 'Default', icon: SparklesIcon },
  { id: 'photorealistic', name: 'Photo', icon: PhotoIcon },
  { id: 'illustrated', name: 'Illustrated', icon: PaintBrushIcon },
  { id: 'minimalist', name: 'Minimalist', icon: MinimalistIcon },
];

const StyleSelector: React.FC<StyleSelectorProps> = ({ selectedStyle, onStyleChange }) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      {styles.map((style) => {
        const isSelected = selectedStyle === style.id;
        const Icon = style.icon;
        return (
          <button
            key={style.id}
            type="button"
            onClick={() => onStyleChange(style.id)}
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
            <span className="text-sm font-semibold">{style.name}</span>
          </button>
        );
      })}
    </div>
  );
};

export default StyleSelector;

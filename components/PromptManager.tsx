
import React from 'react';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { Prompt } from '../types';

interface PromptManagerProps {
  prompts: Prompt[];
  onPromptsChange: (prompts: Prompt[]) => void;
}

const PromptManager: React.FC<PromptManagerProps> = ({ prompts, onPromptsChange }) => {

  const handlePromptTextChange = (index: number, text: string) => {
    const newPrompts = [...prompts];
    newPrompts[index] = { ...newPrompts[index], text };
    onPromptsChange(newPrompts);
  };

  const handleVariationsChange = (index: number, variations: number) => {
    const newVariations = Math.max(1, Math.min(4, variations)); // Clamp between 1 and 4
    const newPrompts = [...prompts];
    newPrompts[index] = { ...newPrompts[index], variations: newVariations };
    onPromptsChange(newPrompts);
  };

  const addPrompt = () => {
    onPromptsChange([...prompts, { text: '', variations: 1 }]);
  };

  const removePrompt = (index: number) => {
    const newPrompts = prompts.filter((_, i) => i !== index);
    onPromptsChange(newPrompts);
  };

  return (
    <div className="space-y-4">
      {prompts.map((prompt, index) => (
        <div key={index} className="flex items-center space-x-2">
          <textarea
            value={prompt.text}
            onChange={(e) => handlePromptTextChange(index, e.target.value)}
            placeholder={`e.g., Change text to "Summer Sale!"`}
            className="w-full text-sm p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-shadow"
            rows={2}
          />
          <div className="flex-shrink-0 flex items-center">
              <button
                  type="button"
                  onClick={() => handleVariationsChange(index, prompt.variations - 1)}
                  disabled={prompt.variations <= 1}
                  className="w-7 h-7 flex items-center justify-center text-lg font-bold text-gray-500 border border-r-0 border-gray-300 rounded-l-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-1 focus:ring-brand-primary"
                  aria-label="Decrease variations"
              >
                  -
              </button>
              <span
                  className="w-10 h-7 flex items-center justify-center text-sm font-semibold text-gray-700 border-t border-b border-gray-300 bg-white"
                  aria-live="polite"
              >
                  {prompt.variations}x
              </span>
              <button
                  type="button"
                  onClick={() => handleVariationsChange(index, prompt.variations + 1)}
                  disabled={prompt.variations >= 4}
                  className="w-7 h-7 flex items-center justify-center text-lg font-bold text-gray-500 border border-l-0 border-gray-300 rounded-r-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-1 focus:ring-brand-primary"
                  aria-label="Increase variations"
              >
                  +
              </button>
          </div>
          <button 
            onClick={() => removePrompt(index)}
            disabled={prompts.length <= 1}
            className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 disabled:text-gray-300 disabled:hover:bg-transparent transition-colors"
            aria-label="Remove prompt"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      ))}
      <button 
        onClick={addPrompt}
        className="w-full flex items-center justify-center text-sm font-medium text-brand-primary border-2 border-brand-primary hover:bg-brand-light rounded-lg px-4 py-2 transition-colors"
      >
        <PlusIcon className="w-5 h-5 mr-2" />
        Add another prompt
      </button>
    </div>
  );
};

export default PromptManager;
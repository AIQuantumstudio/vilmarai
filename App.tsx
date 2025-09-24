import React, { useState, useCallback, useEffect } from 'react';
import { UploadedImage, GeneratedAd, Prompt } from './types';
import { generateAdVariations } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import PromptManager from './components/PromptManager';
import ResultsDisplay from './components/ResultsDisplay';
import { SparklesIcon } from './components/icons/SparklesIcon';
import AspectRatioSelector from './components/AspectRatioSelector';
import StyleSelector from './components/StyleSelector';
import ImageEditor from './components/ImageEditor';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<UploadedImage | null>(null);
  const [prompts, setPrompts] = useState<Prompt[]>([{ text: 'Place the main subject on a wooden table with a blurred, warm cafe background.', variations: 1 }]);
  const [aspectRatio, setAspectRatio] = useState<string>('original');
  const [style, setStyle] = useState<string>('default');
  const [generatedAds, setGeneratedAds] = useState<GeneratedAd[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);

  // Load prompts from localStorage on initial render
  useEffect(() => {
    try {
      const savedPrompts = localStorage.getItem('adVariatorPrompts');
      if (savedPrompts) {
        const parsedPrompts = JSON.parse(savedPrompts);
        if (Array.isArray(parsedPrompts) && parsedPrompts.length > 0 && parsedPrompts.every(p => 
            typeof p === 'object' && p !== null &&
            typeof p.text === 'string' &&
            typeof p.variations === 'number' &&
            p.variations >= 1 && p.variations <= 4
        )) {
          setPrompts(parsedPrompts);
        }
      }
    } catch (e) {
      console.error("Failed to load prompts from localStorage", e);
    }
  }, []);

  // Save prompts to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('adVariatorPrompts', JSON.stringify(prompts));
    } catch (e) {
      console.error("Failed to save prompts to localStorage", e);
    }
  }, [prompts]);

  const handleImageUpload = (image: UploadedImage) => {
    setOriginalImage(image);
    setGeneratedAds([]);
    setError(null);
  };

  const handleSaveEdits = (editedImage: UploadedImage) => {
    setOriginalImage(editedImage);
    setIsEditorOpen(false);
  };

  const handleGenerateClick = useCallback(async () => {
    if (!originalImage || prompts.filter(p => p.text.trim()).length === 0) {
      setError('Please upload an image and add at least one prompt.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setGeneratedAds([]);

    try {
      const validPrompts = prompts.filter(p => p.text.trim());
      const totalVariations = validPrompts.reduce((sum, p) => sum + p.variations, 0);
      let generatedCount = 0;
      const results: GeneratedAd[] = [];

      for (const prompt of validPrompts) {
        for (let i = 0; i < prompt.variations; i++) {
          generatedCount++;
          setLoadingMessage(`Generating variation ${generatedCount} of ${totalVariations}...`);
          const result = await generateAdVariations(originalImage.base64, originalImage.mimeType, prompt.text, aspectRatio, style);
          if (result) {
              results.push(result);
              setGeneratedAds([...results]);
          }
        }
      }
    } catch (e) {
      console.error(e);
      setError('An error occurred while generating images. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [originalImage, prompts, aspectRatio, style]);

  const totalVariations = prompts
    .filter(p => p.text.trim())
    .reduce((sum, p) => sum + p.variations, 0);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <SparklesIcon className="w-8 h-8 text-brand-primary" />
            <h1 className="text-2xl font-bold text-gray-800">AI Ad Image Editor</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Column */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-semibold mb-1 text-gray-700">1. Upload Your Ad</h2>
              <p className="text-sm text-gray-500 mb-4">Select the base image for your social media ad.</p>
              <ImageUploader
                onImageUpload={handleImageUpload}
                onEditClick={() => setIsEditorOpen(true)}
                hasImage={!!originalImage}
              />
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-semibold mb-1 text-gray-700">2. Describe Your Edits</h2>
              <p className="text-sm text-gray-500 mb-4">Use natural language to edit your image. Be descriptive!</p>
              <PromptManager prompts={prompts} onPromptsChange={setPrompts} />
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-semibold mb-1 text-gray-700">3. Select Aspect Ratio</h2>
              <p className="text-sm text-gray-500 mb-4">Choose the desired shape for your generated ads.</p>
              <AspectRatioSelector selectedRatio={aspectRatio} onRatioChange={setAspectRatio} />
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-semibold mb-1 text-gray-700">4. Select Output Style</h2>
              <p className="text-sm text-gray-500 mb-4">Choose a visual style for the variations.</p>
              <StyleSelector selectedStyle={style} onStyleChange={setStyle} />
            </div>

            <div className="mt-6">
              <button
                onClick={handleGenerateClick}
                disabled={isLoading || !originalImage || totalVariations === 0}
                className="w-full flex items-center justify-center text-lg font-semibold text-white bg-brand-primary hover:bg-brand-dark focus:ring-4 focus:ring-brand-light rounded-xl px-6 py-4 transition-all duration-300 disabled:bg-gray-300 disabled:cursor-not-allowed transform hover:scale-105"
              >
                <SparklesIcon className="w-6 h-6 mr-3" />
                {isLoading ? 'Generating...' : `Generate ${totalVariations} Variation${totalVariations !== 1 ? 's' : ''}`}
              </button>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-8">
             <ResultsDisplay
                originalImage={originalImage}
                generatedAds={generatedAds}
                isLoading={isLoading}
                loadingMessage={loadingMessage}
                error={error}
            />
          </div>
        </div>
      </main>

      <footer className="text-center py-6 mt-8 text-gray-500 text-sm">
        <p>Powered by Gemini API</p>
      </footer>
      
      {originalImage && (
        <ImageEditor
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          image={originalImage}
          onSave={handleSaveEdits}
        />
      )}
    </div>
  );
};

export default App;

import React from 'react';
import type { UploadedImage, GeneratedAd } from '../types';
import Spinner from './Spinner';
import { ImageIcon } from './icons/ImageIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface ResultsDisplayProps {
  originalImage: UploadedImage | null;
  generatedAds: GeneratedAd[];
  isLoading: boolean;
  loadingMessage: string;
  error: string | null;
}

const ResultCard: React.FC<{ ad: GeneratedAd; index: number }> = ({ ad, index }) => {
    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = ad.imageUrl;

        // Create a simple, sanitized filename from the prompt
        const sanitizedPrompt = ad.prompt
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, '') // remove special characters
            .replace(/\s+/g, '-')       // replace spaces with hyphens
            .slice(0, 50);              // limit length

        const mimeTypeMatch = ad.imageUrl.match(/data:(image\/\w+);/);
        const fileExtension = mimeTypeMatch ? mimeTypeMatch[1].split('/')[1] : 'png';

        const fileName = `variation-${index + 1}-${sanitizedPrompt || 'download'}.${fileExtension}`;

        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden transition-transform transform hover:scale-105 hover:shadow-xl group">
            <div className="relative">
                <img src={ad.imageUrl} alt={ad.altText} className="w-full object-cover" />
                 <button
                    onClick={handleDownload}
                    className="absolute top-3 right-3 bg-white bg-opacity-80 hover:bg-opacity-100 text-gray-700 hover:text-brand-primary p-2 rounded-full transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                    aria-label="Download image"
                    title="Download image"
                >
                    <DownloadIcon className="w-5 h-5" />
                </button>
            </div>
            <div className="p-4 bg-gray-50">
                <p className="text-sm text-gray-600 italic">"{ad.prompt}"</p>
            </div>
        </div>
    );
};


const Placeholder: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 bg-gray-100 rounded-2xl p-8">
        <ImageIcon className="w-20 h-20 text-gray-300 mb-4" />
        <h3 className="text-lg font-semibold text-gray-700">Your generated ads will appear here</h3>
        <p className="max-w-md mt-1">Upload an image, add your prompts, and click "Generate Variations" to see the magic happen!</p>
    </div>
);


const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ originalImage, generatedAds, isLoading, loadingMessage, error }) => {
    const hasResults = generatedAds.length > 0;

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg min-h-[600px] flex flex-col">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Generated Variations</h2>
            
            {error && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg" role="alert">
                    <p className="font-bold">Error</p>
                    <p>{error}</p>
                </div>
            )}
            
            {isLoading && (
                <div className="flex flex-col items-center justify-center flex-grow text-center">
                    <Spinner />
                    <p className="mt-4 text-lg font-semibold text-brand-primary">{loadingMessage || 'Generating...'}</p>
                    <p className="text-gray-500 mt-1">This may take a moment. Please wait.</p>
                </div>
            )}

            {!isLoading && !hasResults && !error && <Placeholder />}

            {hasResults && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {generatedAds.map((ad, index) => (
                        <ResultCard key={index} ad={ad} index={index} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ResultsDisplay;

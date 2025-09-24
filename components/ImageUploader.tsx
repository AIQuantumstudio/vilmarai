import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { UploadedImage } from '../types';
import { UploadIcon } from './icons/UploadIcon';
import { AdjustmentsIcon } from './icons/AdjustmentsIcon';

interface ImageUploaderProps {
  onImageUpload: (image: UploadedImage) => void;
  onEditClick: () => void;
  hasImage: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, onEditClick, hasImage }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!hasImage) {
      setPreview(null);
      setFileName(null);
    }
  }, [hasImage]);

  const handleFileChange = useCallback((file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file.');
        return;
    }
    setError(null);
    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      setPreview(reader.result as string);
      onImageUpload({
        file,
        base64: base64String,
        mimeType: file.type,
      });
    };
    reader.onerror = () => {
      setError("Failed to read the file.");
    };
    reader.readAsDataURL(file);
  }, [onImageUpload]);

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileChange(files[0]);
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileChange(files[0]);
    }
  };

  const onBrowseClick = () => {
    fileInputRef.current?.click();
  };
  
  return (
    <div>
        <input 
            type="file" 
            ref={fileInputRef}
            onChange={onFileInputChange}
            accept="image/png, image/jpeg, image/webp"
            className="hidden"
        />
        {preview ? (
            <div>
                <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-2">
                    <img src={preview} alt="Ad Preview" className="mx-auto max-h-48 rounded-md shadow-md"/>
                </div>
                {fileName && <p className="text-xs text-gray-500 mt-2 truncate text-center">File: {fileName}</p>}
                <div className="mt-3 grid grid-cols-2 gap-2">
                    <button 
                        onClick={onBrowseClick}
                        className="w-full text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 focus:ring-2 focus:ring-gray-300 rounded-lg px-4 py-2 transition-colors"
                    >
                        Replace
                    </button>
                    <button 
                        onClick={onEditClick}
                        className="w-full flex items-center justify-center text-sm font-medium text-brand-primary border-2 border-brand-primary hover:bg-brand-light rounded-lg px-4 py-2 transition-colors"
                    >
                        <AdjustmentsIcon className="w-5 h-5 mr-2" />
                        Edit
                    </button>
                </div>
            </div>
        ) : (
            <div 
                className="relative border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-brand-primary transition-colors"
                onDragOver={onDragOver}
                onDrop={onDrop}
                onClick={onBrowseClick}
            >
                <div className="flex flex-col items-center">
                    <UploadIcon className="w-10 h-10 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                        <span className="font-semibold text-brand-primary">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG, or WEBP</p>
                </div>
            </div>
        )}
        {error && <p className="text-xs text-red-500 mt-2 text-center">{error}</p>}
    </div>
  );
};

export default ImageUploader;
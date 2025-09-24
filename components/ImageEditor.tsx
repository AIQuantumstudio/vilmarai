import React, { useState, useRef, useEffect, useCallback } from 'react';
import Modal from './Modal';
import { UploadedImage } from '../types';
import { RotateLeftIcon } from './icons/RotateLeftIcon';
import { RotateRightIcon } from './icons/RotateRightIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface ImageEditorProps {
  isOpen: boolean;
  onClose: () => void;
  image: UploadedImage | null;
  onSave: (newImage: UploadedImage) => void;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ isOpen, onClose, image, onSave }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);
  const [rotation, setRotation] = useState(0); // degrees
  const [brightness, setBrightness] = useState(100); // percentage
  const [contrast, setContrast] = useState(100); // percentage

  useEffect(() => {
    if (image) {
      const img = new Image();
      img.src = `data:${image.mimeType};base64,${image.base64}`;
      img.onload = () => setImageElement(img);
    }
  }, [image]);
  
  const redrawCanvas = useCallback(() => {
    if (!canvasRef.current || !imageElement) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rad = rotation * Math.PI / 180;
    const isSideways = rotation === 90 || rotation === 270;
    const canvasWidth = isSideways ? imageElement.height : imageElement.width;
    const canvasHeight = isSideways ? imageElement.width : imageElement.height;

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);
    ctx.drawImage(imageElement, -imageElement.width / 2, -imageElement.height / 2);
    ctx.restore();
  }, [imageElement, rotation, brightness, contrast]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  const handleRotateLeft = () => setRotation(r => (r - 90 + 360) % 360);
  const handleRotateRight = () => setRotation(r => (r + 90) % 360);
  
  const handleReset = () => {
      setRotation(0);
      setBrightness(100);
      setContrast(100);
  };

  const handleApply = () => {
    if (!canvasRef.current || !image) return;
    const canvas = canvasRef.current;
    const newBase64Url = canvas.toDataURL(image.mimeType);
    const newBase64 = newBase64Url.split(',')[1];
    onSave({ ...image, base64: newBase64 });
  };

  if (!image) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Image">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 flex items-center justify-center bg-gray-100 rounded-lg p-2 max-h-[60vh] overflow-auto">
          <canvas ref={canvasRef} className="max-w-full max-h-full object-contain" />
        </div>
        <div className="md:col-span-1 space-y-6">
          <div>
            <label htmlFor="brightness" className="block text-sm font-medium text-gray-700 mb-2">Brightness</label>
            <input
              type="range"
              id="brightness"
              min="0"
              max="200"
              value={brightness}
              onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div>
            <label htmlFor="contrast" className="block text-sm font-medium text-gray-700 mb-2">Contrast</label>
            <input
              type="range"
              id="contrast"
              min="0"
              max="200"
              value={contrast}
              onChange={(e) => setContrast(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div>
            <p className="block text-sm font-medium text-gray-700 mb-2">Rotate</p>
            <div className="flex space-x-2">
              <button onClick={handleRotateLeft} aria-label="Rotate left" className="flex-1 p-2 border border-gray-300 rounded-md hover:bg-gray-100 flex items-center justify-center">
                <RotateLeftIcon className="w-5 h-5" />
              </button>
              <button onClick={handleRotateRight} aria-label="Rotate right" className="flex-1 p-2 border border-gray-300 rounded-md hover:bg-gray-100 flex items-center justify-center">
                <RotateRightIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="border-t pt-6 space-y-3">
            <button
                onClick={handleApply}
                className="w-full flex items-center justify-center text-md font-semibold text-white bg-brand-primary hover:bg-brand-dark focus:ring-4 focus:ring-brand-light rounded-lg px-5 py-2.5 transition-all duration-300"
            >
                <SparklesIcon className="w-5 h-5 mr-2" />
                Apply Changes
            </button>
             <button
                onClick={handleReset}
                className="w-full text-md font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 focus:ring-4 focus:ring-gray-300 rounded-lg px-5 py-2.5 transition-all duration-300"
            >
                Reset
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ImageEditor;
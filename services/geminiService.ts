import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { GeneratedAd } from '../types';

const MODEL_NAME = 'gemini-2.5-flash-image-preview';
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = (base64: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
};

export const generateAdVariations = async (
  base64Image: string,
  mimeType: string,
  prompt: string,
  aspectRatio: string,
  style: string
): Promise<GeneratedAd | null> => {
  try {
    const imagePart = fileToGenerativePart(base64Image, mimeType);
    
    const promptSegments: string[] = [];

    switch (style) {
      case 'photorealistic':
        promptSegments.push('Generate a hyperrealistic, photorealistic image. The edits should blend seamlessly with the original photo, maintaining consistent lighting, shadows, and textures.');
        break;
      case 'illustrated':
        promptSegments.push('Generate the image in a colorful, artistic, illustrated style.');
        break;
      case 'minimalist':
        promptSegments.push('Generate the image in a clean, modern, minimalist style.');
        break;
    }

    promptSegments.push(prompt);

    if (aspectRatio !== 'original') {
      promptSegments.push(`The final generated image must have an aspect ratio of ${aspectRatio}. Extend the background or crop the image as needed to meet this requirement without distorting the main subject.`);
    }
    
    const fullPrompt = promptSegments.join(' ');
    const textPart = { text: `${fullPrompt} In a single, concise sentence, provide descriptive alt text for the new image you generate.` };

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    let imageUrl: string | null = null;
    let generatedAltText: string | null = null;

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        imageUrl = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
      } else if (part.text) {
        generatedAltText = part.text.trim();
      }
    }

    if (imageUrl) {
        return {
          prompt,
          imageUrl,
          altText: generatedAltText || `AI-generated ad variation for prompt: ${prompt}`,
        };
    }
    
    return null; // No image part found in response
  } catch (error) {
    console.error("Error generating ad variation:", error);
    throw error;
  }
};
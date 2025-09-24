
export interface UploadedImage {
  file: File;
  base64: string;
  mimeType: string;
}

export interface Prompt {
  text: string;
  variations: number;
}

export interface GeneratedAd {
  prompt: string;
  imageUrl: string;
  altText: string;
}
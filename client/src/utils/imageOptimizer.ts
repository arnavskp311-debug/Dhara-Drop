/**
 * Dhara-Drop Client-Side Image Optimizer
 * 
 * Compresses and resizes high-resolution field photos taken on mountain smartphones
 * before transmission over fragile 2G/3G/4G mountain networks in Uttarakhand.
 * 
 * Enforces:
 * 1. Max dimensions 1600x1600 (maintaining aspect ratio).
 * 2. High-quality JPEG re-encoding at 0.82 quality.
 * 3. File type validation (JPEG, PNG, WebP).
 * 4. File size checking (rejects unreadable or >25MB raw inputs).
 * 5. Prevents Vercel 4.5MB serverless payload limit errors.
 */

export interface CompressionResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number; // e.g. 85 = 85% reduction
  previewUrl: string;
  width: number;
  height: number;
}

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/jpg'
];

export async function compressAndResizeImage(
  inputFile: File,
  maxWidth = 1600,
  maxHeight = 1600,
  quality = 0.82
): Promise<CompressionResult> {
  // 1. Validate file type
  const isAllowedType = ALLOWED_MIME_TYPES.includes(inputFile.type) ||
    /\.(jpe?g|png|webp)$/i.test(inputFile.name);
  
  if (!isAllowedType) {
    throw new Error('Unsupported image format. Please upload a JPEG, PNG, or WebP photo.');
  }

  // 2. Validate file size (max 25MB raw before compression)
  if (inputFile.size > 25 * 1024 * 1024) {
    throw new Error('Selected photo exceeds the 25MB upload limit. Please select a smaller photo.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('Failed to read image file from device storage.'));
    };

    reader.onload = (event) => {
      const img = new Image();

      img.onerror = () => {
        reject(new Error('Corrupted or unreadable image file.'));
      };

      img.onload = () => {
        try {
          let { width, height } = img;

          // Compute aspect-ratio-preserving dimensions
          if (width > maxWidth || height > maxHeight) {
            if (width > height) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            } else {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            throw new Error('Failed to initialize 2D canvas for image optimization.');
          }

          // High quality image smoothing
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          // Draw and resize
          ctx.drawImage(img, 0, 0, width, height);

          // Convert canvas to Blob
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Failed to compress image into blob.'));
                return;
              }

              // Build compressed File object
              const baseName = inputFile.name.replace(/\.[^/.]+$/, '');
              const compressedFileName = `${baseName}_optimized.jpg`;
              const compressedFile = new File([blob], compressedFileName, {
                type: 'image/jpeg',
                lastModified: Date.now()
              });

              const originalSize = inputFile.size;
              const compressedSize = compressedFile.size;
              const reductionPercent = Math.max(
                0,
                Math.round(((originalSize - compressedSize) / originalSize) * 100)
              );

              const previewUrl = URL.createObjectURL(blob);

              resolve({
                file: compressedFile,
                originalSize,
                compressedSize,
                compressionRatio: reductionPercent,
                previewUrl,
                width,
                height
              });
            },
            'image/jpeg',
            quality
          );
        } catch (err: any) {
          reject(err);
        }
      };

      img.src = event.target?.result as string;
    };

    reader.readAsDataURL(inputFile);
  });
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

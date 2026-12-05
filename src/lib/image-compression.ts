/**
 * Browser-side image compression and processing.
 * Uses createImageBitmap for efficient resizing with correct EXIF orientation handling.
 */

import { MAX_VEHICLE_PHOTO_BYTES } from "@/lib/vehicle-media-constants";

export interface ImageCompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  targetSizeBytes?: number;
}

const DEFAULTS = {
  maxWidth: 2048,
  maxHeight: 2048,
  quality: 0.85,
  targetSizeBytes: MAX_VEHICLE_PHOTO_BYTES * 0.9,
};

/**
 * Check if createImageBitmap is available (modern browsers, including mobile Safari)
 */
export function isImageProcessingAvailable(): boolean {
  return typeof createImageBitmap !== "undefined";
}

/**
 * Process and compress an image file for vehicle photos.
 * - Resizes if dimensions exceed maxWidth/maxHeight
 * - Compresses to target quality
 * - Preserves EXIF orientation automatically via createImageBitmap
 * - Returns a new File with the same MIME type
 *
 * @param file - The original image File
 * @param options - Compression options
 * @returns Compressed File, or null if processing failed
 */
export async function compressImage(
  file: File,
  options?: ImageCompressionOptions,
): Promise<File | null> {
  if (!isImageProcessingAvailable()) {
    return null;
  }

  try {
    const opts = { ...DEFAULTS, ...options };

    // Create bitmap from file (automatically handles EXIF orientation from metadata)
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
    });

    // Calculate scaled dimensions
    let width = bitmap.width;
    let height = bitmap.height;

    if (width > opts.maxWidth || height > opts.maxHeight) {
      const scale = Math.min(
        opts.maxWidth / width,
        opts.maxHeight / height,
      );
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    // Render to canvas
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      bitmap.close();
      return null;
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    // Convert to blob with quality
    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(null);
            return;
          }

          const compressedFile = new File([blob], file.name, {
            type: file.type,
            lastModified: file.lastModified,
          });

          resolve(compressedFile);
        },
        file.type,
        opts.quality,
      );
    });
  } catch (error) {
    console.error("Image compression failed", error);
    return null;
  }
}

/**
 * Process an image: compress if needed, or return original if already small enough.
 *
 * @param file - The original image File
 * @param maxBytes - Maximum file size; if file is smaller, return as-is
 * @param options - Compression options
 * @returns Processed File
 */
export async function processImageForUpload(
  file: File,
  maxBytes: number = MAX_VEHICLE_PHOTO_BYTES,
  options?: ImageCompressionOptions,
): Promise<File> {
  // If file is already small enough and processing unavailable, use original
  if (file.size <= maxBytes && !isImageProcessingAvailable()) {
    return file;
  }

  // If file is already small enough, still try to process for optimization
  if (file.size <= maxBytes * 0.95) {
    return file;
  }

  // File is too large; attempt compression
  const compressed = await compressImage(file, options);
  if (!compressed) {
    // Compression not available or failed; return original
    return file;
  }

  // If compressed file is still too large, return original
  if (compressed.size > maxBytes) {
    return file;
  }

  return compressed;
}

/**
 * Client-side image compression using Canvas API.
 * Resizes and converts images to JPEG before storing as base64.
 */

export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

const DEFAULTS: Required<CompressOptions> = {
  maxWidth: 1600,
  maxHeight: 1600,
  quality: 0.75,
};

/** Format bytes into human-readable string */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

/** Check if the file is a TIF/TIFF (not natively supported by browsers) */
function isUnsupportedFormat(file: File): boolean {
  const name = file.name.toLowerCase();
  return name.endsWith('.tif') || name.endsWith('.tiff');
}

/** Read file as base64 data URL (fallback for unsupported formats) */
function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
    reader.readAsDataURL(file);
  });
}

/**
 * Compress an image file using Canvas.
 * Accepts any image format (JPEG, PNG, WebP, BMP, etc.)
 * For TIF/TIFF files that browsers can't decode, stores as-is (base64).
 * Returns a JPEG base64 data URL (or original format for TIF).
 */
export function compressImage(
  file: File,
  options?: CompressOptions,
): Promise<{ dataUrl: string; originalSize: number; compressedSize: number }> {
  const { maxWidth, maxHeight, quality } = { ...DEFAULTS, ...options };

  // TIF/TIFF: browsers can't decode these, store as raw base64
  if (isUnsupportedFormat(file)) {
    return readAsDataUrl(file).then((dataUrl) => ({
      dataUrl,
      originalSize: file.size,
      compressedSize: file.size,
    }));
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);

      // Calculate target dimensions maintaining aspect ratio
      let { naturalWidth: w, naturalHeight: h } = img;

      if (w > maxWidth || h > maxHeight) {
        const ratio = Math.min(maxWidth / w, maxHeight / h);
        w = Math.round(w * ratio);
        h = Math.round(h * ratio);
      }

      // Draw on canvas
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context not available'));
        return;
      }

      // White background (for transparent PNGs / TIFs)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      // Export as JPEG
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const compressedSize = Math.round((dataUrl.length * 3) / 4); // approx bytes from base64

      resolve({
        dataUrl,
        originalSize: file.size,
        compressedSize,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Failed to load image: ${file.name}`));
    };

    img.src = url;
  });
}

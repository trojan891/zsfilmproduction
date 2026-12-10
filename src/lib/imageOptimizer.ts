/**
 * Client-side image validator and optimizer supporting JPG, JPEG, PNG, and WebP.
 * Produces a bounded, web-optimized image payload (and Blob for multipart upload in PHP mode).
 */

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
export const MAX_UPLOAD_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB input limit

export interface OptimizedImageResult {
  dataUrl: string;
  blob: Blob;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  cleanName: string;
}

export function validateImageFile(file: File): string | null {
  if (!file) return 'No file selected.';
  const validMime = ALLOWED_IMAGE_MIME_TYPES.includes(
    file.type.toLowerCase() as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
  );
  const validExt = ALLOWED_IMAGE_EXTENSIONS.test(file.name);
  if (!validMime && !validExt) {
    return 'Unsupported format. Please upload JPG, JPEG, PNG, or WebP images.';
  }
  if (file.size > MAX_UPLOAD_INPUT_BYTES) {
    return 'Image exceeds the 10 MB upload limit.';
  }
  return null;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = src;
  });
}

function sanitizeFileName(raw: string): string {
  const cleaned = raw
    .replace(/[^a-zA-Z0-9._\-\s]/g, '')
    .trim()
    .slice(0, 120);
  return cleaned || `image-${Date.now()}.webp`;
}

/**
 * Optimizes an uploaded image using HTML5 Canvas.
 * Keeps output compact (< 180 KB in Firestore mode) while preserving crisp editorial detail.
 */
export async function optimizeUploadedImage(
  file: File,
  options?: { maxDimension?: number; maxDataUrlChars?: number }
): Promise<OptimizedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const maxDim = options?.maxDimension ?? 960;
  const maxDataChars = options?.maxDataUrlChars ?? 210_000;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objectUrl);
    let targetW = img.naturalWidth || 800;
    let targetH = img.naturalHeight || 800;

    if (targetW > maxDim || targetH > maxDim) {
      const ratio = Math.min(maxDim / targetW, maxDim / targetH);
      targetW = Math.max(1, Math.round(targetW * ratio));
      targetH = Math.max(1, Math.round(targetH * ratio));
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas unavailable for image optimization.');
    }

    let currentW = targetW;
    let currentH = targetH;
    let quality = 0.84;
    let outputMime = file.type === 'image/png' ? 'image/webp' : 'image/webp';
    let dataUrl = '';

    // Test WebP encoding support; fall back to JPEG if browser cannot encode WebP
    canvas.width = currentW;
    canvas.height = currentH;
    ctx.drawImage(img, 0, 0, currentW, currentH);
    dataUrl = canvas.toDataURL('image/webp', quality);
    if (!dataUrl.startsWith('data:image/webp')) {
      outputMime = 'image/jpeg';
      dataUrl = canvas.toDataURL(outputMime, quality);
    }

    // Iteratively reduce quality / dimensions if still above Firestore-safe threshold
    let attempts = 0;
    while (dataUrl.length > maxDataChars && attempts < 6) {
      attempts += 1;
      if (quality > 0.56) {
        quality -= 0.12;
      } else {
        currentW = Math.max(320, Math.round(currentW * 0.8));
        currentH = Math.max(320, Math.round(currentH * 0.8));
        canvas.width = currentW;
        canvas.height = currentH;
        ctx.drawImage(img, 0, 0, currentW, currentH);
      }
      dataUrl = canvas.toDataURL(outputMime, quality);
    }

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to export optimized image blob.'))),
        outputMime,
        quality
      );
    });

    return {
      dataUrl,
      blob,
      mimeType: outputMime,
      sizeBytes: blob.size,
      width: currentW,
      height: currentH,
      cleanName: sanitizeFileName(file.name),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

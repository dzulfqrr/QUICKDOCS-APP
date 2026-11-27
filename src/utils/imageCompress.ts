/**
 * Client-side image compression utility to keep base64 logos & barcodes compact
 * inside localStorage and Google Sheets cells.
 */

export interface ImageCompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

function readAsDataUrlRaw(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to read file'));
    };
    reader.onerror = () => reject(reader.error || new Error('FileReader error'));
    reader.readAsDataURL(file);
  });
}

export async function compressImageFile(
  file: File,
  options: ImageCompressOptions = {}
): Promise<string> {
  const { maxWidth = 480, maxHeight = 240, quality = 0.82 } = options;

  if (file.type === 'image/svg+xml') {
    return readAsDataUrlRaw(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image file'));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || img.width || maxWidth;
    const srcH = img.naturalHeight || img.height || maxHeight;
    const scale = Math.min(1, maxWidth / srcW, maxHeight / srcH);
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return readAsDataUrlRaw(file);
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer PNG for crisp transparency/QR, or WebP if PNG exceeds 80 KB
    const pngDataUrl = canvas.toDataURL('image/png');
    if (pngDataUrl.length <= 110_000) {
      return pngDataUrl;
    }

    const webpDataUrl = canvas.toDataURL('image/webp', quality);
    if (webpDataUrl.startsWith('data:image/webp') && webpDataUrl.length < pngDataUrl.length) {
      return webpDataUrl;
    }
    return pngDataUrl;
  } catch {
    return readAsDataUrlRaw(file);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

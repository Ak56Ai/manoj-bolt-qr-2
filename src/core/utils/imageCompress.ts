export interface CompressOptions {
  size?: number;
  quality?: number;
}

export async function compressImageToJpeg(
  source: string,
  { size = 150, quality = 0.7 }: CompressOptions = {},
): Promise<string | null> {
  try {
    const image = await loadImage(source);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;

    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const sx = (image.naturalWidth - side) / 2;
    const sy = (image.naturalHeight - side) / 2;

    const context = canvas.getContext('2d');
    if (!context) return null;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, size, size);
    context.drawImage(image, sx, sy, side, side, 0, 0, size, size);

    return canvas.toDataURL('image/jpeg', quality);
  } catch {
    return null;
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Image failed to load'));
    image.src = src;
  });
}

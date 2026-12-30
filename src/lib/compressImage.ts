const MAX_SIDE = 1600;

/** Re-encodes photos as WebP (max 1600px) before upload; anything that is not a photo, or would not shrink, is returned as is. */
export async function compressImage<T extends Blob>(file: T): Promise<T | File> {
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type) || file.size < 150 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.82));
    if (!out || out.size >= file.size) return file;
    return new File([out], 'name' in file ? String(file.name) : 'image.webp', { type: out.type });
  } catch {
    return file; // undecodable image: upload the original rather than block the user
  }
}

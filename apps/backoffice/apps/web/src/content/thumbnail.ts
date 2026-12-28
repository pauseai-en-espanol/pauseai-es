const MOST = 320;

/**
 * A small copy of a picture chosen here, for it to be seen before it's uploaded: as an address of its own, which is all
 * this page may load that isn't the server's (content-security-policy.ts). None where this browser can't read it; the
 * API may.
 */
export const thumbnailOf = async (file: File): Promise<string | undefined> => {
  try {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, MOST / Math.max(picture.width, picture.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(picture.width * scale));
    canvas.height = Math.max(1, Math.round(picture.height * scale));
    canvas.getContext('2d')?.drawImage(picture, 0, 0, canvas.width, canvas.height);
    picture.close();
    return canvas.toDataURL('image/webp', 0.8);
  } catch {
    return undefined;
  }
};

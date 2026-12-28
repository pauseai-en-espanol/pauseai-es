import { MAX_IMAGE_HEIGHT, MAX_IMAGE_WIDTH, widthsOf } from '@backoffice/domain/images';
import sharp from 'sharp';

import { oneAtATime, openPicture, type PictureFormat, type PictureProblem } from '../pictures.js';

/** What a picture may be uploaded in. Not a GIF, which would stop moving. */
const FORMATS: ReadonlySet<PictureFormat> = new Set(['jpeg', 'png', 'webp', 'heif']);

export interface DrawnImage {
  width: number;
  height: number;
  /** The picture as WebP, by its width. */
  files: ReadonlyMap<number, Buffer>;
}

/**
 * An uploaded picture drawn anew, as WebP and in every width it's shown in (images.ts, in the domain): nothing of the
 * file it came in is kept, neither where a photo was taken nor with what. What's wrong with it when it can't be.
 */
export const drawImage = (file: Buffer): Promise<DrawnImage | PictureProblem> =>
  oneAtATime(() => draw(file));

const draw = async (file: Buffer): Promise<DrawnImage | PictureProblem> => {
  try {
    const photo = await openPicture(file, FORMATS);
    if (typeof photo === 'string') {
      return photo;
    }
    const widest = await photo
      .resize({
        width: MAX_IMAGE_WIDTH,
        height: MAX_IMAGE_HEIGHT,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .toColourspace('srgb')
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { width, height, channels } = widest.info;
    const files = new Map<number, Buffer>();
    for (const one of widthsOf(width)) {
      const drawn = sharp(widest.data, { raw: { width, height, channels } });
      files.set(
        one,
        await (one === width ? drawn : drawn.resize({ width: one }))
          .webp({ quality: 80, smartSubsample: true })
          .toBuffer(),
      );
    }
    return { width, height, files };
  } catch {
    // Not a picture, or one cut short.
    return 'fileType';
  }
};

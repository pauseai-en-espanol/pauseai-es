import sharp, { type Sharp } from 'sharp';

/** How the API opens a picture someone else made, to draw it anew: which it takes, and with how much memory. */

sharp.concurrency(1);
sharp.cache(false);

/** What a picture comes in. Never SVG, a drawing that is written and may name other files. */
export type PictureFormat = 'gif' | 'heif' | 'jpeg' | 'png' | 'webp';

/** Why one can't be drawn: it isn't a picture, or not of a kind that is taken; or it has too many pixels. */
export type PictureProblem = 'fileType' | 'tooLarge';

/**
 * The most pixels of each, for none to take more than some 350 MB: what a picture says it measures is what it takes,
 * whatever its bytes. A photo as a phone or a camera writes it is read in parts, so it may be as big as they make them;
 * the others are read whole.
 */
const MOST_PIXELS: Readonly<Record<PictureFormat, number>> = {
  jpeg: 100_000_000,
  png: 24_000_000,
  webp: 24_000_000,
  gif: 24_000_000,
  // AVIF, for the sharp the API has reads no HEIC.
  heif: 12_000_000,
};
const MOST_PIXELS_WHOLE = 24_000_000;

/** The picture in a file, turned as it was taken, once it's one of `formats` and its size can be drawn. */
export const openPicture = async (
  file: Buffer,
  formats: ReadonlySet<PictureFormat>,
): Promise<PictureProblem | Sharp> => {
  const photo = sharp(file, { limitInputPixels: MOST_PIXELS.jpeg, failOn: 'error' });
  const { format, width, height, isProgressive } = await photo.metadata();
  if (!(formats as ReadonlySet<string>).has(format)) {
    return 'fileType';
  }
  const most =
    format === 'jpeg' && isProgressive ? MOST_PIXELS_WHOLE : MOST_PIXELS[format as PictureFormat];
  return width * height > most ? 'tooLarge' : photo.rotate();
};

/** Drawing one at a time, whoever asks: a big one takes as much memory as the rest of the API. */
let last: Promise<unknown> = Promise.resolve();

/** Runs `draw` once what was asked for before it is done, whether that went well or not. */
export const oneAtATime = <T>(draw: () => Promise<T>): Promise<T> => {
  const drawn = last.then(draw, draw);
  last = drawn.catch(() => undefined);
  return drawn;
};

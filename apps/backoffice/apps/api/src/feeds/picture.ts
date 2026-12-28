import sharp from 'sharp';

/** The widest a picture is shown, on a phone and in a card of the site's, for a screen of twice the points. */
const WIDTH = 800;
const HEIGHT = 1000;
/** More than any photo a feed has; what a picture may say it measures to fill the memory. */
const MOST_PIXELS = 40_000_000;
/** What the database takes (migration site_feeds). */
const MOST_BYTES = 300_000;

/** What a feed's picture comes in. Never a drawing that is written, SVG, which may name other files. */
const FORMATS: ReadonlySet<string> = new Set(['jpeg', 'png', 'webp', 'gif', 'heif']);

sharp.concurrency(1);
sharp.cache(false);

/** One at a time: a big one takes as much memory as the rest of the API. */
let last: Promise<unknown> = Promise.resolve();

/**
 * A feed's picture drawn anew, small and as WebP: nothing of the file it came in is kept, neither what else it carries
 * nor where it was taken. None when it isn't one, or doesn't come out small.
 */
export const drawPicture = (file: Buffer): Promise<Buffer | undefined> => {
  const drawn = last.then(() => draw(file));
  last = drawn;
  return drawn;
};

const draw = async (file: Buffer): Promise<Buffer | undefined> => {
  try {
    const photo = sharp(file, { limitInputPixels: MOST_PIXELS, failOn: 'error' });
    if (!FORMATS.has((await photo.metadata()).format)) {
      return undefined;
    }
    const picture = await photo
      .rotate()
      .resize({ width: WIDTH, height: HEIGHT, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 74 })
      .toBuffer();
    return picture.length <= MOST_BYTES ? picture : undefined;
  } catch {
    return undefined;
  }
};

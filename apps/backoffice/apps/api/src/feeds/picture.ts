import { oneAtATime, openPicture, type PictureFormat } from '../pictures.js';

/** The widest a picture is shown, on a phone and in a card of the site's, for a screen of twice the points. */
const WIDTH = 800;
const HEIGHT = 1000;
/** What the database takes (migration site_feeds). */
const MOST_BYTES = 300_000;

/** What a feed's picture comes in. */
const FORMATS: ReadonlySet<PictureFormat> = new Set(['jpeg', 'png', 'webp', 'gif', 'heif']);

/**
 * A feed's picture drawn anew, small and as WebP: nothing of the file it came in is kept, neither what else it carries
 * nor where it was taken. None when it isn't one, or doesn't come out small.
 */
export const drawPicture = (file: Buffer): Promise<Buffer | undefined> =>
  oneAtATime(() => draw(file));

const draw = async (file: Buffer): Promise<Buffer | undefined> => {
  try {
    const photo = await openPicture(file, FORMATS);
    if (typeof photo === 'string') {
      return undefined;
    }
    const picture = await photo
      .resize({ width: WIDTH, height: HEIGHT, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 74 })
      .toBuffer();
    return picture.length <= MOST_BYTES ? picture : undefined;
  } catch {
    return undefined;
  }
};

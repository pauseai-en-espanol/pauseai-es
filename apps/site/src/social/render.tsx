import type { ShownCover } from '@backoffice/domain/images';

import { widthsOf } from '@backoffice/domain/images';
import { siteColors } from '@pauseai-es/site-ui/colors';
import { placeOf, SOCIAL_CARD, type SocialCover } from '@pauseai-es/site-ui/social';
import { SocialCard } from '@pauseai-es/site-ui/SocialCard';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

import { cardType } from './metadata';

// The drawing library reads WOFF, which @fontsource no longer ships (only the WOFF2 the pages load): these two are the
// files of its 5.3.1, with their licences beside them.
const saira = () =>
  readFile(new URL('./fonts/saira-condensed-latin-700-normal.woff', import.meta.url));
const slab = () => readFile(new URL('./fonts/roboto-slab-latin-700-normal.woff', import.meta.url));

/**
 * The text with only what the two typefaces draw. For a letter they lack, or an emoji, the drawing library would ask
 * a font service on the internet, which nothing here may do: an accent they lack is dropped, any other sign is left out.
 */
export const drawable = (text: string): string =>
  text
    .normalize('NFC')
    .replace(/[\u2010-\u2012\u2212]/gu, '-')
    .replace(/[^\u0020-\u007E\u00A0-\u00FF–—‘’‚“”„•…€]/gu, (sign) =>
      sign.normalize('NFD').replace(/[^\u0020-\u007E]/gu, ''),
    )
    .replace(/\s+/gu, ' ')
    .trim();

interface Asked {
  kicker: string;
  title: string;
  isHome?: boolean;
  covers?: readonly ShownCover[];
  /** A picture's file, WebP, in one of its widths. */
  read: (id: string, width: string) => Promise<ArrayBuffer | undefined>;
}

/**
 * A cover as large as its box on the card and cropped around its point: the drawing library reads no WebP, and makes a
 * large picture smaller worse.
 */
const cropped = async (
  { id, x, y, ...image }: ShownCover,
  box: { width: number; height: number },
  read: Asked['read'],
): Promise<SocialCover> => {
  const scale = Math.max(box.width / image.width, box.height / image.height);
  const needed = image.width * scale;
  const width = widthsOf(image.width).find((one) => one >= needed) ?? image.width;
  const file = await read(id, String(width));
  if (file === undefined) {
    throw new Error('A cover isn’t there any more');
  }
  const [wide, tall] = [Math.ceil(needed), Math.ceil(image.height * scale)];
  const jpeg = await sharp(file)
    .resize(wide, tall, { fit: 'fill' })
    .extract({
      left: Math.round(((wide - box.width) * x) / 100),
      top: Math.round(((tall - box.height) * y) / 100),
      ...box,
    })
    .flatten({ background: siteColors.surface })
    .jpeg({ quality: 95, chromaSubsampling: '4:4:4' })
    .toBuffer();
  return { src: `data:image/jpeg;base64,${jpeg.toString('base64')}`, ...box, x, y };
};

const draw = async ({
  kicker,
  title,
  isHome = false,
  covers = [],
  read,
}: Asked): Promise<ArrayBuffer | Uint8Array<ArrayBuffer>> => {
  const place = placeOf(covers);
  const [titles, labels, pictures] = await Promise.all([
    saira(),
    slab(),
    place
      ? Promise.all(
          covers.map(async (cover) => ({
            ...(await cropped(cover, { width: place.width, height: place.height }, read)),
            credit: cover.credit && drawable(cover.credit.text),
          })),
        )
      : [],
  ]);
  const image = new ImageResponse(
    <SocialCard
      kicker={drawable(kicker)}
      title={drawable(title)}
      isHome={isHome}
      covers={pictures}
    />,
    {
      ...SOCIAL_CARD,
      fonts: [
        { name: 'Saira Condensed', data: titles, weight: 700, style: 'normal' },
        { name: 'Roboto Slab', data: labels, weight: 700, style: 'normal' },
      ],
    },
  );
  const png = await image.arrayBuffer();
  return cardType(covers) === 'image/png'
    ? png
    : new Uint8Array(
        await sharp(png)
          .jpeg({ quality: 82, mozjpeg: true, chromaSubsampling: '4:4:4' })
          .toBuffer(),
      );
};

/**
 * The cards drawn, by all that is written on them: drawing one takes a tenth of a second of processor, and anyone may
 * ask. The oldest goes when there are too many (some 10 MB).
 */
const KEPT = 100;
const drawn = new Map<string, ReturnType<typeof draw>>();

/** The card as a picture (`cardType`); without its covers for whoever asks while they can't be read. */
export const renderCard = async (card: Asked): Promise<Response> => {
  const { kicker, title, isHome, covers = [] } = card;
  const key = JSON.stringify([
    kicker,
    title,
    isHome,
    covers.map(({ id, x, y, credit }) => [id, x, y, credit?.text]),
  ]);
  let picture = drawn.get(key);
  if (!picture) {
    picture = draw(card);
    drawn.set(key, picture);
    // One that failed is drawn again the next time.
    picture.catch(() => drawn.delete(key));
    for (const oldest of drawn.keys()) {
      if (drawn.size <= KEPT) {
        break;
      }
      drawn.delete(oldest);
    }
  }
  try {
    return new Response(await picture, {
      headers: {
        'content-type': cardType(covers),
        // Its address changes with the page's publication (metadata.ts), so what a network keeps is never stale.
        'cache-control': 'public, max-age=86400',
      },
    });
  } catch (error) {
    if (covers.length === 0) {
      throw error;
    }
    console.error('A shared page’s card is drawn without its cover:', error);
    const plain = await renderCard({ ...card, covers: [] });
    return new Response(plain.body, {
      headers: { 'content-type': 'image/png', 'cache-control': 'no-store' },
    });
  }
};

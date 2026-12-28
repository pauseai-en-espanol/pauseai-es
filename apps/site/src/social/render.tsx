import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';

import { type Art, Card, type CardProps } from './Card';
import { CARD } from './size';

/**
 * The risks' illustrations, cut for the card (their originals are the current site's, CC BY 4.0). Each file is named
 * where it is read, so the build knows which ones to take with it.
 */
const ART: Record<string, { read: () => Promise<string>; place: Art['place'] }> = {
  '/riesgos/empleo': {
    read: () => readFile(new URL('./art/empleo.png', import.meta.url), 'base64'),
    place: 'above',
  },
  '/riesgos/la-carrera': {
    read: () => readFile(new URL('./art/la-carrera.png', import.meta.url), 'base64'),
    place: 'above',
  },
  '/riesgos/noticias-falsas': {
    read: () => readFile(new URL('./art/noticias-falsas.png', import.meta.url), 'base64'),
    place: 'beside',
  },
};

const saira = () =>
  readFile(
    new URL(
      '../../node_modules/@fontsource/saira-condensed/files/saira-condensed-latin-700-normal.woff',
      import.meta.url,
    ),
  );
const slab = () =>
  readFile(
    new URL(
      '../../node_modules/@fontsource/roboto-slab/files/roboto-slab-latin-700-normal.woff',
      import.meta.url,
    ),
  );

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

type Asked = Omit<CardProps, 'art'> & { path: string };

const draw = async ({ path, ...card }: Asked): Promise<ArrayBuffer> => {
  const drawing = ART[path];
  const [titles, labels, picture] = await Promise.all([saira(), slab(), drawing?.read()]);
  const art: Art | undefined =
    drawing && picture
      ? { src: `data:image/png;base64,${picture}`, place: drawing.place }
      : undefined;
  const image = new ImageResponse(
    <Card {...card} kicker={drawable(card.kicker)} title={drawable(card.title)} art={art} />,
    {
      ...CARD,
      fonts: [
        { name: 'Saira Condensed', data: titles, weight: 700, style: 'normal' },
        { name: 'Roboto Slab', data: labels, weight: 700, style: 'normal' },
      ],
    },
  );
  return image.arrayBuffer();
};

/**
 * The cards drawn, by all that is written on them: drawing one takes a tenth of a second of processor, and anyone may
 * ask. The oldest goes when there are too many (some 10 MB).
 */
const KEPT = 100;
const drawn = new Map<string, Promise<ArrayBuffer>>();

/** The card as a PNG. `path` finds the illustration of a risk that has one. */
export const renderCard = async (card: Asked): Promise<Response> => {
  const key = JSON.stringify([card.look, card.path, card.kicker, card.title]);
  let png = drawn.get(key);
  if (!png) {
    png = draw(card);
    drawn.set(key, png);
    // One that failed is drawn again the next time.
    png.catch(() => drawn.delete(key));
    for (const oldest of drawn.keys()) {
      if (drawn.size <= KEPT) {
        break;
      }
      drawn.delete(oldest);
    }
  }
  return new Response(await png, {
    headers: {
      'content-type': 'image/png',
      // Its address changes with the page's publication (metadata.ts), so what a network keeps is never stale.
      'cache-control': 'public, max-age=86400',
    },
  });
};

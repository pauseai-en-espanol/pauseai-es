import { visit } from 'unist-util-visit';

import type { SiteLanguage } from './languages.js';

import { isAddress } from './addresses.js';
import { IMAGE_URL, parseContent } from './content.js';

/**
 * The pictures of the site's own (content spec §3): uploaded in the staff app, drawn anew by the API in a few widths,
 * and named in a text as `imagen:<id>`, `![what is seen in it](imagen:<id> "a caption")`.
 */

/** Whose a picture is, as it's to be read beside it ("Foto: Persona de ejemplo"), and where to find them, if anywhere. */
export interface ImageCredit {
  text: string;
  url: string | null;
}

/** A picture as whoever shows it needs it: `width` and `height` are the widest one's. */
export interface SiteImage {
  id: string;
  /** What is seen in it; empty for one that only decorates. */
  alt: string;
  width: number;
  height: number;
  /** Shown wherever the picture is; null where it isn't said. */
  credit: ImageCredit | null;
  /** The language of what is seen in it, where the page is in another (short-texts.ts). */
  language?: SiteLanguage;
}

/**
 * A page's cover: the picture on the cards that lead to it and on the one shown when it's shared, with the point of it,
 * in hundredths of its width and its height, that stays in sight however it's cropped.
 */
export interface PageCover {
  id: string;
  x: number;
  y: number;
}
/** The same, for whoever shows it. */
export type ShownCover = SiteImage & PageCover;

/** 20 MB: more than a phone's photo. */
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
export const MAX_IMAGE_ALT = 300;
export const MAX_IMAGE_CREDIT = 200;

/** The widths a picture is drawn in, up to its own, for a browser to take the one it needs. */
export const IMAGE_WIDTHS = [480, 960, 1600, 2400] as const;
export const MAX_IMAGE_WIDTH = 2400;
export const MAX_IMAGE_HEIGHT = 3600;

/** The widths a picture that wide has: those under it, and its own. */
export const widthsOf = (width: number): number[] => [
  ...IMAGE_WIDTHS.filter((one) => one < width),
  width,
];

/** A picture's id, from how a text names it; undefined where it names none. */
export const imageIdOf = (url: string | null | undefined): string | undefined =>
  url && IMAGE_URL.test(url) ? url.slice('imagen:'.length) : undefined;

/** The pictures a page's body has, a scene's layers among them, each once, in the order they come. */
export const imagesIn = (body: string): string[] => {
  const ids = new Set<string>();
  visit(parseContent(body), (node) => {
    const id = imageIdOf(
      node.type === 'image'
        ? node.url
        : node.type === 'leafDirective'
          ? node.attributes?.imagen
          : undefined,
    );
    if (id !== undefined) {
      ids.add(id);
    }
  });
  return [...ids];
};

/** Every picture named in a text of any kind, a home page's document among them. */
export const imagesNamedIn = (written: string): string[] => [
  ...new Set(
    [...written.matchAll(/imagen:([\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})/gu)].map(
      ([, id]) => id ?? '',
    ),
  ),
];

const inALine = (text: string): string => text.replaceAll(/\s+/gu, ' ').trim();

/**
 * Whose a picture is, from its two fields as they're written; both empty, it isn't said. One that can't be kept says
 * which field is wrong: words too long, or an address that isn't one or has no words to go with.
 */
export const creditFrom = (
  text: string,
  url: string,
): ImageCredit | 'credit' | 'creditUrl' | null => {
  const [words, address] = [inALine(text), url.trim()];
  if (words.length > MAX_IMAGE_CREDIT) {
    return 'credit';
  }
  if (address !== '' && !isAddress(address)) {
    return 'creditUrl';
  }
  if (words === '') {
    return address === '' ? null : 'credit';
  }
  return { text: words, url: address === '' ? null : address };
};

/** A picture as it's written in a page's body, with what is seen in it and its caption, if any. */
export const imageMarkdown = ({
  id,
  alt,
  caption = '',
}: {
  id: string;
  alt: string;
  caption?: string;
}): string => {
  const said = inALine(alt).replaceAll(/[\\[\]*_`<~!]/gu, String.raw`\$&`);
  const under = inALine(caption).replaceAll(/["\\&]/gu, String.raw`\$&`);
  return `![${said}](imagen:${id}${under === '' ? '' : ` "${under}"`})`;
};

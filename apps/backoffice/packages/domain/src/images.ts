import { visit } from 'unist-util-visit';

import { IMAGE_URL, parseContent } from './content.js';

/**
 * The pictures of the site's own (content spec §3): uploaded in the staff app, drawn anew by the API in a few widths,
 * and named in a text as `imagen:<id>`, `![what is seen in it](imagen:<id> "a caption")`.
 */

/** A picture as whoever shows it needs it: `width` and `height` are the widest one's. */
export interface SiteImage {
  id: string;
  /** What is seen in it; empty for one that only decorates. */
  alt: string;
  width: number;
  height: number;
}

/** 20 MB: more than a phone's photo. */
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
export const MAX_IMAGE_ALT = 300;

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

/** The pictures a page's body has, each once, in the order they come. */
export const imagesIn = (body: string): string[] => {
  const ids = new Set<string>();
  visit(parseContent(body), 'image', (node) => {
    const id = imageIdOf(node.url);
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

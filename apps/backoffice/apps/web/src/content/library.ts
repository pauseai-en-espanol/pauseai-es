import type { ImageSource } from '@pauseai-es/site-ui/images';

import { type SiteImage, widthsOf } from '@backoffice/domain/images';

import { plain } from './plain';

/** The pictures of the library (content spec §3), for whoever chooses one or shows it. */

export const imageUrl = (id: string, width: number): string =>
  `/api/images/${encodeURIComponent(id)}/${width}`;

/** The smallest there is of it: enough for a list. */
export const thumbnailUrl = ({ id, width }: SiteImage): string =>
  imageUrl(id, widthsOf(width)[0] ?? width);

/** A picture as the site's own drawing takes it, by its id; none for one that isn't there. */
export const imageSource = (images: readonly SiteImage[], id: string): ImageSource | undefined => {
  const image = images.find((one) => one.id === id);
  return image && { ...image, src: (width) => imageUrl(id, width) };
};

/** Those with every word looked for in what is seen in them; all where there's none. */
export const searchImages = <T extends { alt: string }>(
  images: readonly T[],
  query: string,
): T[] => {
  const words = plain(query).split(/\s+/u).filter(Boolean);
  return images.filter(({ alt }) => words.every((word) => plain(alt).includes(word)));
};

/** What is said of a picture while it's written: what is seen in it, or that it only decorates. */
export interface Described {
  alt: string;
  isDecorative: boolean;
}
export const altOf = ({ alt, isDecorative }: Described): string => (isDecorative ? '' : alt.trim());
export const isUndescribed = (one: Described): boolean => !one.isDecorative && altOf(one) === '';
export const describedAs = (alt: string): Described => ({ alt, isDecorative: alt === '' });

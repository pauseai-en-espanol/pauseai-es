import type { ImageSource } from '@pauseai-es/site-ui/images';

import {
  creditFrom,
  type ImageCredit,
  MAX_IMAGE_CREDIT,
  type PageCover,
  type SiteImage,
  widthsOf,
} from '@backoffice/domain/images';

import { plain } from './plain';

/** The pictures of the library (content spec §3), for whoever chooses one or shows it. */

export const imageUrl = (id: string, width: number): string =>
  `/api/images/${encodeURIComponent(id)}/${width}`;

/** The smallest there is of it: enough for a list. */
export const thumbnailUrl = ({ id, width }: Pick<SiteImage, 'id' | 'width'>): string =>
  imageUrl(id, widthsOf(width)[0] ?? width);

/** A picture as the site's own drawing takes it, by its id; none for one that isn't there. */
export const imageSource = (images: readonly SiteImage[], id: string): ImageSource | undefined => {
  const image = images.find((one) => one.id === id);
  return image && { ...image, src: (width) => imageUrl(id, width) };
};

/** A page's cover as the site's cards take it; none for one whose picture isn't there. */
export const coverSource = (
  images: readonly SiteImage[],
  cover: PageCover | null,
): (ImageSource & PageCover) | null => {
  const image = cover ? imageSource(images, cover.id) : undefined;
  return cover && image ? { ...image, ...cover } : null;
};

/** Those with every word looked for in what is seen in them or in whose they are; all where there's none. */
export const searchImages = <T extends Pick<SiteImage, 'alt' | 'credit'>>(
  images: readonly T[],
  query: string,
): T[] => {
  const words = plain(query).split(/\s+/u).filter(Boolean);
  return images.filter(({ alt, credit }) => {
    const said = plain(`${alt} ${credit?.text ?? ''}`);
    return words.every((word) => said.includes(word));
  });
};

/** What is said of a picture while it's written: what is seen in it, or that it only decorates. */
export interface Described {
  alt: string;
  isDecorative: boolean;
}
export const altOf = ({ alt, isDecorative }: Described): string => (isDecorative ? '' : alt.trim());
export const isUndescribed = (one: Described): boolean => !one.isDecorative && altOf(one) === '';
export const describedAs = (alt: string): Described => ({ alt, isDecorative: alt === '' });

/** What may go before the name of whoever a picture is by; nothing, for what reads well as it is. */
export const CREDIT_WORDS = ['photo', 'illustration', 'source', 'none'] as const;
export type CreditWord = (typeof CREDIT_WORDS)[number];
export type CreditWords = Readonly<Record<CreditWord, string>>;

/**
 * Whose a picture is, as it's being written (PLAN R124): the name, and the word before it. The library keeps the two as
 * they're read together ("Foto: Persona de ejemplo").
 */
export interface CreditDraft {
  word: CreditWord;
  name: string;
  url: string;
}

/** A credit that starts with one of the words, taken apart: whoever types the word too doesn't get it twice. */
const apart = (said: string, words: CreditWords): Omit<CreditDraft, 'url'> | undefined => {
  const word = CREDIT_WORDS.find(
    (one) => one !== 'none' && said.toLowerCase().startsWith(`${words[one].toLowerCase()}:`),
  );
  return word && { word, name: said.slice(words[word].length + 1).trim() };
};

export const creditAs = (credit: ImageCredit | null, words: CreditWords): CreditDraft => ({
  ...(credit === null
    ? { word: 'photo', name: '' }
    : (apart(credit.text, words) ?? { word: 'none', name: credit.text })),
  url: credit?.url ?? '',
});

/** As it's kept, and read beside the picture; no words without a name. */
export const creditSaid = (
  { url, ...draft }: CreditDraft,
  words: CreditWords,
): { text: string; url: string } => {
  const typed = draft.name.trim();
  const { word, name } = apart(typed, words) ?? { word: draft.word, name: typed };
  return { text: name === '' || word === 'none' ? name : `${words[word]}: ${name}`, url };
};

/** How long a name may be, for it to be kept with any of the words before it. */
export const maxName = (words: CreditWords): number =>
  MAX_IMAGE_CREDIT - Math.max(...CREDIT_WORDS.map((word) => words[word].length + 2));

/** Which of its fields can't be kept as it is, if any. */
export const wrongIn = (
  draft: CreditDraft,
  words: CreditWords,
): 'credit' | 'creditUrl' | undefined => {
  const { text, url } = creditSaid(draft, words);
  const credit = creditFrom(text, url);
  return typeof credit === 'string' ? credit : undefined;
};

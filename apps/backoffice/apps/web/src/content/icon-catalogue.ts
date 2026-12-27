import { iconWords } from '@backoffice/i18n/icons';
import { drawingOf, type IconDrawing, iconNames, type IconStyle } from '@pauseai-es/site-ui/icons';

import { fill } from '@/fill';

/**
 * Every icon there is to choose from, with its drawing and what it is called (content spec §3b). Over a megabyte with
 * its drawings: imported when someone goes to choose one, never with the page.
 */
export interface CatalogueIcon {
  /** As the menu keeps it: `brands/whatsapp`. */
  icon: string;
  style: IconStyle;
  name: string;
  drawing: IconDrawing;
  /** What it's looked for by, as `plain` writes it: its name, and then its other words with Font Awesome's name. */
  names: string;
  words: string;
}

/** What a footer like ours has, before the rest. */
const COMMON = [
  'solid/envelope',
  'solid/phone',
  'brands/whatsapp',
  'brands/telegram',
  'brands/signal-messenger',
  'brands/discord',
  'brands/instagram',
  'brands/x-twitter',
  'brands/bluesky',
  'brands/mastodon',
  'brands/threads',
  'brands/facebook-f',
  'brands/linkedin-in',
  'brands/youtube',
  'brands/tiktok',
  'brands/twitch',
  'brands/substack',
  'brands/spotify',
  'solid/podcast',
  'solid/rss',
  'solid/globe',
  'solid/link',
  'solid/newspaper',
  'solid/calendar-days',
  'solid/hand-holding-heart',
  'solid/shirt',
  'solid/location-dot',
];

/** Without accents or capitals, as it's compared. */
const plain = (text: string): string =>
  text.normalize('NFD').replaceAll(/\p{M}/gu, '').toLowerCase();

const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);
/** A brand's name out of Font Awesome's: `square-behance` is «Behance (cuadrado)». */
const brandName = (id: string, square: string): string => {
  const words = id.split('-').map(capital);
  return words[0] === 'Square' && words.length > 1
    ? fill(square, { name: words.slice(1).join(' ') })
    : words.join(' ');
};

const STYLE_ORDER: readonly IconStyle[] = ['solid', 'regular', 'brands'];
const { compare } = new Intl.Collator('es', { numeric: true });

/** The catalogue as it's offered: the common ones, then each style's by name. */
export const iconCatalogue = (text: { outline: string; square: string }): CatalogueIcon[] => {
  const order = (one: CatalogueIcon) => {
    const common = COMMON.indexOf(one.icon);
    return common === -1 ? COMMON.length + STYLE_ORDER.indexOf(one.style) : common;
  };
  return iconNames
    .flatMap((icon): CatalogueIcon[] => {
      const [style, id] = icon.split('/') as [IconStyle, string];
      const drawing = drawingOf(icon);
      const [own, words = ''] = (
        iconWords[style === 'brands' ? 'brands' : 'drawings'][id] ?? ''
      ).split(' | ');
      const said = own || (style === 'brands' ? brandName(id, text.square) : capital(id));
      const name = style === 'regular' ? fill(text.outline, { name: said }) : said;
      return drawing === undefined
        ? []
        : [{ icon, style, name, drawing, names: plain(name), words: plain(`${words} ${id}`) }];
    })
    .sort((one, other) => order(one) - order(other) || compare(one.name, other.name));
};

/** How well an icon answers a word: by its name's start, by a word of it, by another word, by a part; or not at all. */
const rank = ({ names, words }: CatalogueIcon, term: string): number => {
  const starts = (text: string) =>
    text.split(/[^\p{L}\p{N}]+/u).some((word) => word.startsWith(term));
  return names.startsWith(term)
    ? 0
    : starts(names)
      ? 1
      : starts(words)
        ? 2
        : names.includes(term) || words.includes(term)
          ? 3
          : Infinity;
};

/** The icons of a style, or of all, that have every word looked for, the closest first; all of them for no words. */
export const searchIcons = (
  catalogue: readonly CatalogueIcon[],
  query: string,
  style: IconStyle | 'all',
): CatalogueIcon[] => {
  const terms = plain(query).split(/\s+/u).filter(Boolean);
  return catalogue
    .filter((one) => style === 'all' || one.style === style)
    .map((one) => ({ one, score: terms.reduce((sum, term) => sum + rank(one, term), 0) }))
    .filter(({ score }) => score < Infinity)
    .sort((a, b) => a.score - b.score)
    .map(({ one }) => one);
};

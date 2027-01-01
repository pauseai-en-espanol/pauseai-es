import { inAddress } from './content.js';

/**
 * The languages of the site (ADR-0005 of the repository): Spanish, in which everything is written first, and those it's
 * translated to. Another one is a change of code: the site's own words are needed in it.
 */
export const ORIGINAL_LANGUAGE = 'es';
export const TRANSLATION_LANGUAGES = ['ca', 'gl', 'eu'] as const;
export type SiteLanguage = TranslationLanguage | typeof ORIGINAL_LANGUAGE;
export type TranslationLanguage = (typeof TRANSLATION_LANGUAGES)[number];

export const isTranslationLanguage = (value: unknown): value is TranslationLanguage =>
  (TRANSLATION_LANGUAGES as readonly unknown[]).includes(value);

/** The language of an address: the one it starts with, or Spanish. */
export const languageOf = (path: string): SiteLanguage => {
  const first = path.split('/')[1];
  return isTranslationLanguage(first) ? first : ORIGINAL_LANGUAGE;
};

/** Where the site's search is in each language (content spec §6): addresses of its own, which no page takes. */
export const SEARCH_PATHS: Readonly<Record<SiteLanguage, string>> = {
  es: '/buscar',
  ca: '/ca/cerca',
  gl: '/gl/buscar',
  eu: '/eu/bilatu',
};

/** An address for a translation: its title's words, under its section's own translation where it has one. */
export const translationPath = (
  language: TranslationLanguage,
  section: string | undefined,
  title: string,
): string => `${section ?? `/${language}`}/${inAddress(title)}`;

/** Fewer words the same in both are a name, a title or a quote, as likely as not. */
const A_FEW = 5;

/** A text's paragraphs, headings and items, without the marks around their words. */
const piecesOf = (body: string): string[] =>
  body
    .split('\n')
    .map((line) => line.replaceAll(/^[\s#>*+-]+|\s+$/gu, ''))
    .filter((line) => !line.startsWith(':') && (line.match(/\p{L}{2,}/gu)?.length ?? 0) >= A_FEW);

/** What of a translation is still word for word as in the original, for whoever starts from a copy of it. */
export const stillInOriginal = (original: string, translation: string): string[] => {
  const before = new Set(piecesOf(original));
  return piecesOf(translation).filter((piece) => before.has(piece));
};

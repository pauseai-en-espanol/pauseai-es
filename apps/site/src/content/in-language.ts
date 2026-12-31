import type { SiteLanguage } from '@backoffice/domain/languages';

/** One as it's read in a language, known by its original's address whatever the language. */
export type Read<T> = T & { original: string };
/** A text as the site lists it, in the language it's in. */
interface Listed {
  path: string;
  language: SiteLanguage;
  originalPath: string | null;
}

/**
 * The texts there are for whoever reads the site in a language, once each: the translation, where there is one, or the
 * one in Spanish (ADR-0005).
 */
export const asReadIn = <T extends Listed>(all: readonly T[], language: SiteLanguage): Read<T>[] =>
  all
    .filter(({ originalPath }) => originalPath === null)
    .map((original) => ({
      ...(all.find((one) => one.originalPath === original.path && one.language === language) ??
        original),
      original: original.path,
    }));

/** Where a text is in each language the site shows it in. */
export const versionsOf = (
  original: string,
  all: readonly Listed[],
): Partial<Record<SiteLanguage, string>> =>
  Object.fromEntries(
    all
      .filter(({ path, originalPath }) => (originalPath ?? path) === original)
      .map(({ language, path }) => [language, path]),
  );

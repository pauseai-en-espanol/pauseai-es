import type { SiteLanguage } from '@backoffice/domain/languages';

import {
  isTranslationLanguage,
  ORIGINAL_LANGUAGE,
  TRANSLATION_LANGUAGES,
} from '@backoffice/domain/languages';

/** Every language of the site, in the order they are offered. */
export const SITE_LANGUAGES = [ORIGINAL_LANGUAGE, ...TRANSLATION_LANGUAGES] as const;

/** Each language's name in itself, as whoever looks for it reads it. */
export const LANGUAGE_NAMES: Record<SiteLanguage, string> = {
  es: 'Español',
  ca: 'Català / Valencià',
  gl: 'Galego',
  eu: 'Euskara',
};

/** The home page's address in a language. */
export const homeIn = (language: SiteLanguage): string =>
  language === ORIGINAL_LANGUAGE ? '/' : `/${language}`;

/** An address as the site has it, from where its routes do (proxy.ts): `/pausa` for `/es/pausa`. */
export const addressOf = (route: string): string => route.replace(/^\/es(?=\/|$)/u, '') || '/';

/** The language whose home page is at an address. */
export const homeLanguage = (path: string): SiteLanguage | undefined => {
  const language = path.slice(1);
  return path === '/' ? ORIGINAL_LANGUAGE : isTranslationLanguage(language) ? language : undefined;
};

import type { SiteLanguage } from '@backoffice/domain/languages';

import { isTranslationLanguage, ORIGINAL_LANGUAGE } from '@backoffice/domain/languages';

import { siteLanguages } from '@/backoffice/client';

/** The language of a route (proxy.ts) while the site is offered in it; otherwise Spanish, which it always is. */
export const shownLanguage = async (route: string): Promise<SiteLanguage> =>
  isTranslationLanguage(route) && (await siteLanguages()).includes(route)
    ? route
    : ORIGINAL_LANGUAGE;

/** A page's address, from its route. */
export const pathOf = (lang: string, path: readonly string[]): string =>
  `/${[...(lang === ORIGINAL_LANGUAGE ? [] : [lang]), ...path].join('/')}`;

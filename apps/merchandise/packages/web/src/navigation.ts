import { createContext, use } from 'react';

import type { Lang } from './assets';
import type { Settings } from './settings';

import { LANG_PATH } from './i18n';
import { readTeeLink } from './share';

/**
 * The site's pages, each with an address of its own:
 *
 *   /            the catalogue (/en/ in English)
 *   /d/<slug>/…  one tee (share.ts)
 *   /#logos      the logos
 */
export type Route = { page: 'catalogue' } | { page: 'logos' } | { page: 'tee'; settings: Settings };

export const cataloguePath = (ui: Lang): string => LANG_PATH[ui];
export const logosPath = (ui: Lang): string => `${LANG_PATH[ui]}#logos`;

/** The page an address opens. #logos works on any path (its links had a tee's before it). */
export const readRoute = ({
  hash,
  pathname,
  search,
}: {
  hash: string;
  pathname: string;
  search: string;
}): Route => {
  if (hash === '#logos') return { page: 'logos' };
  const settings = readTeeLink(pathname, search);
  return settings ? { page: 'tee', settings } : { page: 'catalogue' };
};

/** Go to one of the site's pages without a reload. */
export const NavigationContext = createContext<(path: string) => void>(() => {});
export const useNavigate = () => use(NavigationContext);

import type { ShownCover } from '@backoffice/domain/images';

import { inSectionOrder, sectionOrderIn } from '@backoffice/domain/content';
import { MOST_COVERS } from '@pauseai-es/site-ui/social';

import type { IndexEntry } from '@/backoffice/client';

/** The address a page hangs from: `/riesgos` for `/riesgos/empleo`, none for `/riesgos`. */
const above = (path: string): string => path.slice(0, path.lastIndexOf('/'));

/** The published page this one hangs from, the section it is in, or undefined (content spec §3b). */
export const sectionOf = (
  path: string,
  pages: readonly IndexEntry[],
): Pick<IndexEntry, 'path' | 'title'> | undefined =>
  pages.find((page) => page.path === above(path));

/** The published pages right under an address. Their order is their section's (Body.tsx). */
export const pagesUnder = (path: string, pages: readonly IndexEntry[]): IndexEntry[] =>
  pages.filter((page) => above(page.path) === path);

/** The covers a page is shared with: its own, or those of the pages it shows, in their order (content spec §6). */
export const coversOf = (
  { path, body, cover }: Pick<IndexEntry, 'path' | 'cover'> & { body: string },
  pages: readonly IndexEntry[],
): ShownCover[] => {
  if (cover) {
    return [cover];
  }
  const order = sectionOrderIn(body);
  return order === undefined
    ? []
    : inSectionOrder(pagesUnder(path, pages), order)
        .flatMap((page) => page.cover ?? [])
        .slice(0, MOST_COVERS);
};

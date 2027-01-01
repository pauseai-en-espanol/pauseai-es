import type { ShownCover } from '@backoffice/domain/images';

import { inSectionOrder, sectionShownIn } from '@backoffice/domain/content';
import { MOST_COVERS } from '@pauseai-es/site-ui/social';

import type { ListedPage } from '@/backoffice/client';

import type { Read } from './in-language';

/** A page as it's read in the visitor's language. A section is what the Spanish addresses make it, in any of them. */
export type ReadPage = Read<ListedPage>;

/** The address a page hangs from: `/riesgos` for `/riesgos/empleo`, none for `/riesgos`. */
const above = (path: string): string => path.slice(0, path.lastIndexOf('/'));

/** The published page this one hangs from, the section it is in, or undefined (content spec §3b). */
export const sectionOf = <T extends Pick<ReadPage, 'original'>>(
  original: string,
  pages: readonly T[],
): T | undefined => pages.find((page) => page.original === above(original));

/** The published pages right under an address. Their order is their section's (Body.tsx). */
export const pagesUnder = (original: string, pages: readonly ReadPage[]): ReadPage[] =>
  pages.filter((page) => above(page.original) === original);

/** They in the order their section's block gives, which names them by their Spanish addresses. */
export const inOrder = (pages: readonly ReadPage[], order: string): ReadPage[] =>
  inSectionOrder(
    pages.map((page) => ({ page, path: page.original, title: page.title })),
    order,
  ).map(({ page }) => page);

/** The covers a page is shared with: its own, or those of the pages it shows, in their order (content spec §6). */
export const coversOf = (
  { original, body, cover }: Pick<ReadPage, 'cover' | 'original'> & { body: string },
  pages: readonly ReadPage[],
): ShownCover[] => {
  if (cover) {
    return [cover];
  }
  const shown = sectionShownIn(body);
  return shown === undefined
    ? []
    : inOrder(pagesUnder(original, pages), shown.order)
        .flatMap((page) => page.cover ?? [])
        .slice(0, MOST_COVERS);
};

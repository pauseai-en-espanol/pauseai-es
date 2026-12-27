import type { IndexEntry } from '@/backoffice/client';

/** The address a page hangs from: `/riesgos` for `/riesgos/empleo`, none for `/riesgos`. */
const above = (path: string): string => path.slice(0, path.lastIndexOf('/'));

/** The published page this one hangs from, the section it is in, or undefined (content spec §3b). */
export const sectionOf = (
  path: string,
  pages: readonly IndexEntry[],
): Pick<IndexEntry, 'path' | 'title'> | undefined =>
  pages.find((page) => page.path === above(path));

/** The published pages right under an address, by their title. */
export const pagesUnder = (path: string, pages: readonly IndexEntry[]): IndexEntry[] =>
  pages
    .filter((page) => above(page.path) === path)
    .toSorted((a, b) => a.title.localeCompare(b.title, 'es'));

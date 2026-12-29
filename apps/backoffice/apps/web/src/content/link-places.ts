import type { LinkedSite } from '@backoffice/domain/links';

import { sectionsOf } from '@backoffice/domain/content';

import type { PageOption } from './navigation-draft';

/** Where a link of a text may lead within the site: its pages, and the parts of each. */
export interface LinkPlaces {
  /** The address of the page being written. */
  path: string;
  pages: readonly PageOption[];
  /** A page's parts, each by its address and by its words, or as near as its address says them. */
  sectionsOf: (path: string) => { anchor: string; name: string }[];
}

/** The site's, with the page being written as it is now. */
export const linkPlaces = (
  path: string,
  body: string,
  pages: readonly PageOption[],
  site: LinkedSite | null,
): LinkPlaces => ({
  path,
  pages,
  sectionsOf: (of) =>
    of === path
      ? sectionsOf(body).map(({ anchor, title }) => ({ anchor, name: title }))
      : (site?.pages.find((page) => page.path === of)?.anchors ?? []).map((anchor) => ({
          anchor,
          name: anchor.replaceAll('-', ' ').replace(/^./u, (first) => first.toUpperCase()),
        })),
});

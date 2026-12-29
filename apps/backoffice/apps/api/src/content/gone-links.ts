import type { DB } from '@backoffice/db/generated/db';
import type { Transaction } from 'kysely';

import { type GoneLink, outsideLinksIn } from '@backoffice/domain/links';
import { sql } from 'kysely';

import { goneLinks, linkedItems } from './content.js';

/** Where the site has a link: a page or a doubt, its home page, or its menu and footer. */
export type LinkPlace =
  { in: 'page'; id: string; path: string; title: string } | { in: 'home' | 'menu' };

/** A link of the site's that leads nowhere any more, and where it is. */
export interface GoneLinkPlaces extends GoneLink {
  /** `mended`, the last version saved no longer has it: publishing that is what is left. */
  places: (LinkPlace & { mended: boolean })[];
}

export interface GoneLinks {
  /** When the links were last looked at; null before the first time. */
  checkedAt: string | null;
  links: GoneLinkPlaces[];
}

interface DocumentRow {
  in: 'home' | 'menu';
  shown: unknown;
  drafted: unknown;
}

/** The links to other sites of what the site shows that lead nowhere any more, each with where it is. */
export const listGoneLinks = async (trx: Transaction<DB>): Promise<GoneLinks> => {
  const { rows } = await sql<{ checkedAt: string | null }>`
    SELECT to_json(max(checked_at))#>>'{}' AS "checkedAt" FROM app.outside_links`.execute(trx);
  const checkedAt = rows[0]?.checkedAt ?? null;
  const gone = await goneLinks(trx);
  if (gone.length === 0) {
    return { checkedAt, links: [] };
  }
  const { rows: documents } = await sql<DocumentRow>`
    SELECT 'home' AS "in", v.document AS shown,
           (SELECT d.document FROM app.site_home_revisions d ORDER BY d.created_at DESC, d.id DESC LIMIT 1) AS drafted
      FROM app.site_home_publication p JOIN app.site_home_revisions v ON v.id = p.revision_id
     UNION ALL
    SELECT 'menu', v.document,
           (SELECT d.document FROM app.site_navigation_revisions d ORDER BY d.created_at DESC, d.id DESC LIMIT 1)
      FROM app.site_navigation_publication p JOIN app.site_navigation_revisions v ON v.id = p.revision_id`.execute(
    trx,
  );
  const places: { place: LinkPlace; shown: string[]; drafted: string[] }[] = [
    ...documents.map((one) => ({
      place: { in: one.in },
      shown: outsideLinksIn(one.shown),
      drafted: outsideLinksIn(one.drafted),
    })),
    ...(await linkedItems(trx)).flatMap(({ id, path, title, published, draft, onSite }) =>
      published
        ? [
            {
              place: { in: 'page' as const, id, path, title },
              shown: onSite?.outside ?? [],
              drafted: draft?.outside ?? [],
            },
          ]
        : [],
    ),
  ];
  return {
    checkedAt,
    links: gone.flatMap(({ url, since }) => {
      const found = places
        .filter(({ shown }) => shown.includes(url))
        .map(({ place, drafted }) => ({ ...place, mended: !drafted.includes(url) }));
      // One the site has had taken out since the last look isn't anywhere.
      return found.length === 0 ? [] : [{ url, since, places: found }];
    }),
  };
};

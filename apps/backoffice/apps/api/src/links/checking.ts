import type { Database } from '@backoffice/db/client';

import { outsideLinks, outsideLinksIn } from '@backoffice/domain/links';
import { sql } from 'kysely';

import type { FetchPublic } from '../feeds/fetch.js';

import { checkLinks, type LinkAnswer } from './check.js';

/** How the night's look went. */
export interface LinksChecked {
  /** The links to other sites there are, and those asked for tonight. */
  links: number;
  asked: number;
  answers: Record<LinkAnswer, number>;
}

/**
 * Looks at the links to other sites in what the site shows (content spec §4), outside any actor through the three
 * functions made for it (ADR-0002 §7): each once a week, and the new and the missing ones each time.
 */
export const lookAtLinks = async (db: Database, fetcher: FetchPublic): Promise<LinksChecked> => {
  const { rows } = await sql<{ texts: string[] | null; document: unknown }>`
    SELECT t.texts, t.document FROM private.texts_with_links() AS t`.execute(db);
  const links = [
    ...new Set(
      rows.flatMap(({ texts, document }) =>
        texts === null ? outsideLinksIn(document) : outsideLinks(texts),
      ),
    ),
  ];
  const { rows: toCheck } = await sql<{ url: string }>`
    SELECT l.url FROM private.links_to_check(${links}::text[]) AS l (url)`.execute(db);
  const answers = await checkLinks(
    fetcher,
    toCheck.map(({ url }) => url),
  );
  await sql`
    SELECT private.record_link_checks(${links}::text[], ${JSON.stringify(answers)}::jsonb)`.execute(
    db,
  );
  const count = (answer: LinkAnswer) =>
    Object.values(answers).filter((one) => one === answer).length;
  return {
    links: links.length,
    asked: toCheck.length,
    answers: { there: count('there'), gone: count('gone'), unclear: count('unclear') },
  };
};

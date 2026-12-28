import { asOwner } from './accounts.js';

/**
 * A feed as the job leaves one once it's read (content spec §3c), fictional and this test's own. Straight into the
 * database: the API reads feeds from the internet alone, and an e2e run asks nothing of it.
 */
export const readFeed = async (
  name: string,
  { kind = 'substack', titles }: { kind?: 'luma' | 'substack'; titles: readonly string[] },
): Promise<string> => {
  const address = `https://${crypto.randomUUID()}.example.test`;
  const [feed] = await asOwner<{ id: string }>(
    `INSERT INTO app.site_feeds (kind, name, url, source_url)
     VALUES ($1::app.feed_kind, $2, $3, $3 || '/feed') RETURNING id`,
    [kind, name, address],
  );
  const id = feed?.id ?? '';
  await asOwner(
    `INSERT INTO app.site_feed_items (feed_id, key, title, url, happens_at)
     SELECT $1, one.title, one.title, $2 || '/p/' || one.place,
            now() + CASE WHEN $4 = 'luma' THEN one.place ELSE -one.place END * interval '1 day'
     FROM unnest($3::text[]) WITH ORDINALITY AS one (title, place)`,
    [id, address, titles, kind],
  );
  await asOwner(
    'INSERT INTO app.site_feed_reads (feed_id, read_at, succeeded_at) VALUES ($1, now(), now())',
    [id],
  );
  return id;
};

/** Once its test is done, out of the way of the others: a feed is never deleted. */
export const dropFeed = (id: string) =>
  asOwner('UPDATE app.site_feeds SET removed = true WHERE id = $1', [id]);

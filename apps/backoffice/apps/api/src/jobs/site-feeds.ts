import { createDatabase } from '@backoffice/db/client';
import { siteTags } from '@backoffice/domain/site';
import { readDsn } from '@backoffice/observability/dsn';
import { captureException, flush } from '@sentry/node';

import { readSiteLink } from '../config.js';
import { initErrorTracking } from '../error-tracking.js';
import { publicFetcher } from '../feeds/fetch.js';
import { readFeeds } from '../feeds/reading.js';
import { tellSite } from '../site/refresh.js';

/**
 * Reads what the site shows from elsewhere, the newsletter, the videos and the events (content spec §3c), and tells the
 * site when any of it changed. Run by the API chart's CronJob, every half hour, from the API's image:
 *
 *   node dist/jobs/site-feeds.js
 *
 * It needs APP_DATABASE_URL (the app role, used without an actor) and, for the site to show it at once, SITE_TOKEN and
 * SITE_REFRESH_URL. A feed that can't be read doesn't fail the job: Fuentes says so, and the site goes on with what it
 * had. One that stopped being a feed is reported, since only a change here puts that right.
 */
const main = async (): Promise<void> => {
  initErrorTracking(readDsn(process.env));
  const url = process.env.APP_DATABASE_URL;
  if (!url) {
    console.error('APP_DATABASE_URL is not set');
    process.exit(1);
  }
  const site = readSiteLink(process.env);
  const app = createDatabase({
    connectionString: url,
    maxConnections: 1,
    applicationName: 'backoffice-site-feeds',
  });
  try {
    const results = await readFeeds(app, publicFetcher());
    if (site?.refreshUrl && results.some(({ changed }) => changed)) {
      await tellSite({
        url: site.refreshUrl,
        token: site.token,
        onFailure: (error) => {
          console.error("The site couldn't be told to refresh");
          captureException(error);
        },
      })([siteTags.home]);
    }
    for (const { kind, problem } of results) {
      if (problem === 'notAFeed') {
        captureException(new Error(`A feed of the site's isn't one any more: ${kind}`));
      }
    }
    console.log(
      JSON.stringify({
        msg: "Read the site's feeds",
        read: results.filter(({ problem }) => problem === undefined).length,
        changed: results.filter(({ changed }) => changed).length,
        problems: results.flatMap(({ kind, problem }) => (problem ? [`${kind}: ${problem}`] : [])),
      }),
    );
  } catch (error) {
    const { code } = (error ?? {}) as { code?: unknown };
    const kind = typeof code === 'string' ? `SQLSTATE ${code}` : 'not a database error';
    console.error(`Reading the site's feeds failed: ${kind}`);
    captureException(new Error(`Reading the site's feeds failed: ${kind}`));
    process.exitCode = 1;
  } finally {
    await flush(2_000);
    await app.destroy();
  }
};

// Only when run as the job, so the tests can import what it uses.
if (process.argv[1]?.endsWith('site-feeds.js')) {
  await main();
}

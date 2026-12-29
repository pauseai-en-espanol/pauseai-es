import { createDatabase } from '@backoffice/db/client';
import { readDsn } from '@backoffice/observability/dsn';
import { captureException, flush } from '@sentry/node';

import { initErrorTracking } from '../error-tracking.js';
import { publicFetcher } from '../feeds/fetch.js';
import { LINK_USER_AGENT } from '../links/check.js';
import { lookAtLinks } from '../links/checking.js';

/**
 * Looks at whether the site's links to other sites still lead somewhere (content spec §4), for Páginas to say which
 * don't. Run by the API chart's CronJob, each night, from the API's image:
 *
 *   node dist/jobs/site-links.js
 *
 * It needs APP_DATABASE_URL (the app role, used without an actor). A link that leads nowhere doesn't fail the job.
 */
const main = async (): Promise<void> => {
  initErrorTracking(readDsn(process.env));
  const url = process.env.APP_DATABASE_URL;
  if (!url) {
    console.error('APP_DATABASE_URL is not set');
    process.exit(1);
  }
  const app = createDatabase({
    connectionString: url,
    maxConnections: 1,
    applicationName: 'backoffice-site-links',
  });
  try {
    const looked = await lookAtLinks(app, publicFetcher({ userAgent: LINK_USER_AGENT }));
    console.log(JSON.stringify({ msg: "Looked at the site's links to other sites", ...looked }));
  } catch (error) {
    const { code } = (error ?? {}) as { code?: unknown };
    const kind = typeof code === 'string' ? `SQLSTATE ${code}` : 'not a database error';
    console.error(`Looking at the site's links failed: ${kind}`);
    captureException(new Error(`Looking at the site's links failed: ${kind}`));
    process.exitCode = 1;
  } finally {
    await flush(2_000);
    await app.destroy();
  }
};

// Only when run as the job, so the tests can import what it uses.
if (process.argv[1]?.endsWith('site-links.js')) {
  await main();
}

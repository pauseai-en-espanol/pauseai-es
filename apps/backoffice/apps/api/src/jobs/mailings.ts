import { createDatabase } from '@backoffice/db/client';
import { readDsn } from '@backoffice/observability/dsn';
import { captureException, flush } from '@sentry/node';

import { readCensus, readMail, readMailing } from '../config.js';
import { initErrorTracking } from '../error-tracking.js';
import { createMailer } from '../mail/mailer.js';
import { deliverAll } from '../mail/mailings.js';

/**
 * The emails to members still to go (member emails spec §6), run by the API chart's hourly CronJob from the API's
 * image:
 *
 *   node dist/jobs/mailings.js
 *
 * It needs APP_DATABASE_URL (the app role, used without an actor), a sender (MAILING_SMTP_URL and MAILING_FROM, or
 * SMTP_URL and MAIL_FROM), CENSUS_URL for the links and PRODUCT_NAME; the budget is MAILING_DAILY_LIMIT,
 * MAILING_PER_RUN and MAILING_PAUSE_MS. It prints counts only.
 */
const main = async (): Promise<void> => {
  initErrorTracking(readDsn(process.env));
  const url = process.env.APP_DATABASE_URL;
  const mailing = readMailing(process.env, readMail(process.env));
  const census = readCensus(process.env);
  const productName = process.env.PRODUCT_NAME?.trim() ?? '';
  if (!url || !mailing || !census || !productName) {
    console.error(
      'APP_DATABASE_URL, a sender (MAILING_SMTP_URL and MAILING_FROM, or SMTP_URL and MAIL_FROM), CENSUS_URL and PRODUCT_NAME are needed',
    );
    process.exit(1);
  }
  const app = createDatabase({
    connectionString: url,
    maxConnections: 1,
    applicationName: 'backoffice-mailings',
  });
  try {
    const counts = await deliverAll({
      app,
      mailer: createMailer(mailing.mail),
      productName: mailing.fromName ?? productName,
      formsOrigin: census.formsOrigin,
      dailyLimit: mailing.dailyLimit,
      perRun: mailing.perRun,
      pauseMs: mailing.pauseMs,
    });
    console.log(JSON.stringify({ msg: 'Delivered emails to members', ...counts }));
  } catch (error) {
    const { code } = (error ?? {}) as { code?: unknown };
    console.error(
      `Delivering emails to members failed${typeof code === 'string' ? `: ${code}` : ''}`,
    );
    captureException(
      new Error(
        `Mailing delivery failed: ${typeof code === 'string' ? code : 'not a database or mail error'}`,
      ),
    );
    await flush(2_000);
    process.exitCode = 1;
  } finally {
    await app.destroy();
  }
};

// Only when run as the job, so the tests can import what it uses.
if (process.argv[1]?.endsWith('mailings.js')) {
  await main();
}

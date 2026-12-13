import { createAuthPool } from '@backoffice/db/auth-pool';
import { createDatabase, type Database } from '@backoffice/db/client';
import { getTranslator } from '@backoffice/i18n/messages';
import { captureException, flush } from '@sentry/node';
import { sql } from 'kysely';

import { createReceiptStore } from './accounting/receipt-store.js';
import { buildApp, buildFormsApp, buildSiteApp } from './app.js';
import { createAuth } from './auth/auth.js';
import { endSessions } from './auth/cleanup.js';
import { createInvitedAccounts } from './auth/invited-accounts.js';
import { createPasswordLinks } from './auth/password-links.js';
import { createPasswordMail } from './auth/password-mail.js';
import { loadConfig } from './config.js';
import { logsInAs } from './database-roles.js';
import { initErrorTracking } from './error-tracking.js';
import { runAirtableSync } from './imports/airtable-sync.js';
import { createMailer, mailFailure } from './mail/mailer.js';
import { deliverAll } from './mail/mailings.js';
import { singleFlight } from './single-flight.js';
import { siteRefresher } from './site/refresh.js';
import { createInvitationSender } from './staff/invitations.js';
import { registerCommands } from './telegram/commands.js';
import { botFailure } from './telegram/failure.js';
import { unlinked } from './telegram/replies.js';
import { createBot, webhookUrl } from './telegram/setup.js';

const config = loadConfig(process.env);
initErrorTracking(config.sentryDsn);
const startedAt = new Date();

// Sign-in runs as pauseai_backoffice_auth, which reaches only Better Auth's tables; what a signed-in staff member does
// runs as pauseai_backoffice_app, through withActor (ADR-0002).
const authPool = config.auth
  ? createAuthPool({
      connectionString: config.auth.databaseUrl,
      applicationName: 'backoffice-api-auth',
    })
  : undefined;
const app = config.appDatabaseUrl
  ? createDatabase({
      connectionString: config.appDatabaseUrl,
      applicationName: 'backoffice-api-app',
    })
  : undefined;
// The Airtable sync, on demand (ADR-0005): its own pool, as the ingest role, which may only run the sync's functions.
const ingest = config.airtable?.ingestDatabaseUrl
  ? createDatabase({
      connectionString: config.airtable.ingestDatabaseUrl,
      maxConnections: 1,
      applicationName: 'backoffice-api-ingest',
    })
  : undefined;
// The forms app's and the site's routes (ADR-0002 §7): their own pool, as the public role, which may only run the
// census form's two functions and the site's three.
const publicDatabaseUrl = config.forms?.databaseUrl ?? config.site?.databaseUrl;
const publicDb = publicDatabaseUrl
  ? createDatabase({
      connectionString: publicDatabaseUrl,
      maxConnections: 2,
      applicationName: 'backoffice-api-public',
    })
  : undefined;
// The backoffice's one sender. Without it, no invitation or password link goes out.
const mailer = config.mail ? createMailer(config.mail) : undefined;
const passwordMail =
  config.auth && mailer
    ? createPasswordMail({
        mailer,
        staffOrigin: config.auth.staffOrigin,
        productName: config.auth.totpIssuer,
      })
    : undefined;
const reportMailFailure = (error: unknown): void => {
  const failure = mailFailure(error);
  console.error(failure.message);
  captureException(failure);
};

// The app login must be the role its routes assume: pointed at the owner's, every policy would be skipped. One that
// isn't stops the server, before it listens unless the database is slow to answer. A database that can't be reached
// yet is checked again every 30 seconds until it can be; its routes fail meanwhile, as they would anyway.
const checkLogin = async (db: Database, role: string, variable: string): Promise<void> => {
  try {
    if (await logsInAs(db, role)) {
      return;
    }
  } catch (error) {
    console.error(`Could not check the login of ${variable}; trying again in 30 seconds`, error);
    setTimeout(() => void checkLogin(db, role, variable), 30_000).unref();
    return;
  }
  const error = new Error(`${variable} doesn't log in as ${role}: stopping`);
  console.error(error.message);
  captureException(error);
  await flush(2_000);
  process.exit(1);
};
const loginChecks = [
  ...(app ? [checkLogin(app, 'pauseai_backoffice_app', 'APP_DATABASE_URL')] : []),
  ...(ingest ? [checkLogin(ingest, 'pauseai_backoffice_ingest', 'INGEST_DATABASE_URL')] : []),
  ...(publicDb ? [checkLogin(publicDb, 'pauseai_backoffice_public', 'PUBLIC_DATABASE_URL')] : []),
];

// The Telegram bot (ADR-0004): it links staff accounts and acts as them, so it needs sign-in and the app role. A
// failure is reported by its kind, never with what anyone wrote.
const reportBotFailure = (error: unknown): void => {
  const failure = botFailure(error);
  console.error(failure.message);
  captureException(failure);
};
// The Airtable sync on demand, from Importar and /sync (/sincronizar) (ADR-0005), as the ingest role, with the link
// admins set in Ajustes. One at a time: a request while one runs gets its result, rather than reading the view again.
const airtable = config.airtable;
const syncAirtable =
  airtable && ingest
    ? singleFlight(() =>
        runAirtableSync({
          ingest,
          key: airtable.key,
          requirePermission: airtable.requirePermission,
        }),
      )
    : undefined;
const bot =
  config.telegram && config.auth && authPool && app
    ? createBot({
        config: config.telegram,
        staffOrigin: config.auth.staffOrigin,
        app,
        auth: authPool,
        sync: syncAirtable,
        onError: reportBotFailure,
      })
    : undefined;
const team = bot?.team;

// Receipts' files, encrypted on the API's volume (ADR-0006 decision 7).
const receipts = config.receipts
  ? createReceiptStore(config.receipts.root, config.receipts.key)
  : undefined;

// Emails to members (member emails spec): their own sender if configured, and the forms app for their links; without
// either, drafts and previews still work and nothing is sent.
const mailingSending =
  config.mailing && config.census && config.auth
    ? {
        mailer: createMailer(config.mailing.mail),
        // The association's name in emails to members (PLAN R103), else the product's.
        productName: config.mailing.fromName ?? config.auth.totpIssuer,
        formsOrigin: config.census.formsOrigin,
        dailyLimit: config.mailing.dailyLimit,
      }
    : undefined;
// Delivery right after a press (member emails spec §6), as the app role without an actor, one run at a time; the hourly
// CronJob carries on what the budget or a failure left. A run's failure is reported by its code alone.
const mailingBudget = config.mailing;
const deliverNow =
  mailingSending && mailingBudget && app
    ? singleFlight(() =>
        deliverAll({
          app,
          mailer: mailingSending.mailer,
          productName: mailingSending.productName,
          formsOrigin: mailingSending.formsOrigin,
          dailyLimit: mailingBudget.dailyLimit,
          perRun: mailingBudget.perRun,
          pauseMs: mailingBudget.pauseMs,
        }),
      )
    : undefined;

const server = buildApp({
  logger: { level: config.logLevel },
  api: {
    auth:
      config.auth && authPool
        ? {
            auth: createAuth({
              ...config.auth,
              pool: authPool,
              passwordMail,
              onMailError: reportMailFailure,
            }),
            staffOrigin: config.auth.staffOrigin,
          }
        : undefined,
    app,
    // Invitations need sign-in's accounts and the sender.
    invitations:
      config.auth && authPool && mailer
        ? {
            accounts: createInvitedAccounts({ ...config.auth, pool: authPool }),
            send: createInvitationSender({
              mailer,
              staffOrigin: config.auth.staffOrigin,
              productName: config.auth.totpIssuer,
            }),
          }
        : undefined,
    passwordLinks:
      config.auth && authPool && passwordMail
        ? createPasswordLinks({ ...config.auth, pool: authPool, passwordMail })
        : undefined,
    endSessions: authPool ? (userId) => endSessions(authPool, userId) : undefined,
    syncAirtable,
    // Seals the link admins set in Ajustes (ADR-0005); without it, no link can be set here.
    airtableKey: airtable?.key,
    // New people and claims from the staff app reach the team group at once (ADR-0004, D11).
    onArrival: team ? (personId) => team.arrival(personId) : undefined,
    onClaim: team ? (personId) => team.claimed(personId) : undefined,
    onErase: team ? (personIds) => team.erased(personIds) : undefined,
    // A closed census makes no personal link, as one with no forms app (CENSUS_OPEN).
    census: config.census?.open === false ? undefined : config.census,
    telegram: bot?.linking,
    receipts,
    // What the site shows changed: the site drops those pages from its cache (content spec §6).
    refreshSite: config.site?.refreshUrl
      ? siteRefresher({
          url: config.site.refreshUrl,
          token: config.site.token,
          onFailure: (error) => {
            server.log.warn("The site couldn't be told to refresh");
            captureException(error);
          },
        })
      : undefined,
    mailings: {
      sending: mailingSending,
      deliver: deliverNow
        ? () => {
            deliverNow().then(
              (counts) => server.log.info({ ...counts }, 'Delivered emails to members'),
              (error: unknown) => {
                const { code } = (error ?? {}) as { code?: unknown };
                const kind = typeof code === 'string' ? code : 'unknown';
                server.log.error(`Delivering emails to members failed: ${kind}`);
                captureException(new Error(`Mailing delivery failed: ${kind}`));
              },
            );
          }
        : undefined,
      // The team group hears that an email went out, to how many and by whom: no names of recipients.
      onSent: team
        ? async ({ sender, subject, count }) =>
            team.say(
              getTranslator()('bot.team.mailingSent', {
                sender: unlinked(sender),
                subject: unlinked(subject),
                count,
              }),
            )
        : undefined,
    },
  },
  telegram: bot?.webhook,
});

// The forms app's routes, on a port of their own that only the forms app's pods reach (ADR-0002 §7).
const formsServer = buildFormsApp({
  logger: { level: config.logLevel },
  // A closed census takes no answer: its routes answer 503, as without the form's secret (CENSUS_OPEN).
  forms:
    config.forms && publicDb && config.census?.open !== false
      ? {
          db: publicDb,
          token: config.forms.token,
          wordingVersion: config.census?.wordingVersion ?? 'v1',
        }
      : undefined,
  // The link at the end of an email to members (member emails spec §7): the same pool, role and secret.
  unsubscribe: config.forms && publicDb ? { db: publicDb, token: config.forms.token } : undefined,
});

// The site's routes, on a port of their own that only the site's pods reach (ADR-0002 §7, content spec §6).
const siteServer = buildSiteApp({
  logger: { level: config.logLevel },
  site: config.site && publicDb ? { db: publicDb, token: config.site.token } : undefined,
});

const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
  server.log.info({ signal }, 'Shutting down');
  await Promise.all([server.close(), formsServer.close(), siteServer.close()]);
  await app?.destroy();
  await ingest?.destroy();
  await publicDb?.destroy();
  await authPool?.end();
  process.exit(0);
};

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(signal, () => void shutdown(signal));
}

// At most 5 seconds: a database slow to answer never keeps the liveness probe waiting (the check goes on regardless).
await Promise.race([
  Promise.all(loginChecks),
  new Promise((resolve) => setTimeout(resolve, 5_000).unref()),
]);
await server.listen({ host: config.host, port: config.port });
await formsServer.listen({ host: config.host, port: config.formsPort });
await siteServer.listen({ host: config.host, port: config.sitePort });

// As it starts, the receipts' volume is checked: writable, and every file written before this start with a row, or
// set aside (ADR-0006 decision 7). The database says which ids have no row, through the one function made for it,
// without an actor: no staff member is behind a start. Uploads meanwhile are left alone (receipt-store.ts).
if (receipts) {
  const report = (message: string, error: unknown): void => {
    console.error(message);
    captureException(error);
  };
  receipts.probe().then(
    () => server.log.info('Receipts volume writable'),
    (error: unknown) => report("The receipts' volume isn't writable", error),
  );
  if (app) {
    receipts
      .reconcile(
        async (ids) =>
          (
            await sql<{ id: string }>`
              SELECT id FROM private.receipts_without_row(${ids}::uuid[]) AS r(id)`.execute(app)
          ).rows.map((row) => row.id),
        startedAt,
      )
      .then(
        ({ setAside, restored, temporary }) =>
          server.log.info({ setAside, restored, temporary }, 'Receipts volume checked'),
        (error: unknown) => report("The receipts' volume couldn't be checked", error),
      );
  }
}

if (bot && config.telegram && config.auth) {
  // Telegram is told where to send updates on every start: the same address and secret, so a restart changes nothing,
  // and a rotated secret takes effect with the pods that carry it (docs/runbooks/rotating-the-bot-token.md).
  bot.client
    .setWebhook(webhookUrl(config.auth.staffOrigin), config.telegram.webhookSecret)
    .then(() => server.log.info('Telegram webhook registered'), reportBotFailure);
  // The command menu, in English and, for Spanish Telegram, in Spanish (PLAN R38), from packages/i18n each start.
  registerCommands(bot.client).then(
    () => server.log.info('Telegram commands registered'),
    reportBotFailure,
  );
  // Arrivals from every source reach the team group (D11): those the bot or the staff app made at once, the rest
  // (the hourly Airtable sync, CSV imports) within five minutes.
  const sweep = (): void => {
    bot.team?.sweep().catch(reportBotFailure);
  };
  if (bot.team) {
    sweep();
    setInterval(sweep, 5 * 60_000).unref();
  }
  // Conversations past their hour: their messages with a phone or an email are deleted while Telegram allows it.
  setInterval(() => {
    bot.forgetExpired().catch(reportBotFailure);
  }, 10 * 60_000).unref();
}

import type { Actor } from '@backoffice/db/actor';
import type { Database } from '@backoffice/db/client';
import type { DB } from '@backoffice/db/generated/db';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Transaction } from 'kysely';

import { withActor } from '@backoffice/db/actor';
import { BODY_MAX, mailingProblems, SUBJECT_MAX } from '@backoffice/domain/member-emails';
import { COUNTRY_CODES } from '@backoffice/domain/places';
import { SOURCES, STAGES } from '@backoffice/domain/stages';
import { captureException } from '@sentry/node';

import { RECENT_SECOND_FACTOR } from '../auth/step-up.js';
import { databaseRefusal } from '../database-errors.js';
import { mailFailure } from '../mail/mailer.js';
import { mailingFrom, mailingMessage, type MailingSending } from '../mail/mailing-mail.js';
import { createRateLimiter } from '../rate-limit.js';
import { schemaRefusal } from '../schema-refusal.js';
import { displayNameOf } from '../staff/staff.js';
import {
  audienceOf,
  createMailing,
  deleteMailing,
  getMailing,
  listMailings,
  type MailingCriteria,
  type MailingInput,
  MailingRefusal,
  MAILINGS,
  mailingSettings,
  recipientsOf,
  sendMailing,
  stopMailing,
  summariesInOrder,
  updateMailing,
} from './mailings.js';

/**
 * Correos through the staff app (member emails spec §8): admins alone write, preview, test, send and stop emails to
 * members (D27); the database decides again. Delivery is mail/mailings.ts, started here after a press.
 */

export interface MailingsRoutesOptions {
  app: Database | undefined;
  staffOrigin: string;
  actorFor: (request: FastifyRequest) => Promise<Actor | undefined>;
  /** The signed-in account's own address and name: where the admin's test goes. */
  accountOf: (request: FastifyRequest) => Promise<{ email: string; name: string } | undefined>;
  /** What sending needs; undefined (no mail, or no forms app for the links): nothing can be sent (`503 mail`). */
  sending?: MailingSending | undefined;
  /** Told after an email is sent, for the team group (D11): who, what, to how many. Never awaited for long. */
  onSent?:
    ((notice: { sender: string; subject: string; count: number }) => Promise<void>) | undefined;
  /** Starts delivering what was just sent, without waiting (mail/mailings.ts). */
  deliver?: (() => void) | undefined;
}

class Refusal extends Error {
  constructor(
    readonly status: number,
    readonly key: string,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(key);
  }
}

const UUID = { type: 'string', format: 'uuid' } as const;
const ID_PARAMS = { type: 'object', properties: { id: UUID }, required: ['id'] } as const;
const EMAIL = {
  type: ['string', 'null'],
  maxLength: 254,
  pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$',
} as const;

/** Who an email is meant for (spec §4), as the page sends it. */
const CRITERIA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stages: { type: 'array', items: { type: 'string', enum: [...STAGES] }, uniqueItems: true },
    owner: { type: 'string', pattern: '^(none|[0-9a-f-]{36})$' },
    inCommunity: { type: 'boolean' },
    team: { type: 'boolean' },
    source: { type: 'string', enum: [...SOURCES] },
    arrival: { type: 'string', pattern: '^(none|[0-9a-f-]{36})$' },
    arrivedFrom: { type: 'string', format: 'date' },
    arrivedTo: { type: 'string', format: 'date' },
    includeUnknownArrival: { type: 'boolean' },
    province: { type: 'string', minLength: 1, maxLength: 100 },
    country: { type: 'string', enum: [...COUNTRY_CODES, 'none'] },
  },
} as const;

const MAILING_PROPERTIES = {
  subject: { type: 'string', minLength: 1, maxLength: SUBJECT_MAX, pattern: '\\S' },
  body: { type: 'string', minLength: 1, maxLength: BODY_MAX, pattern: '\\S' },
  bodyNameless: { type: ['string', 'null'], maxLength: BODY_MAX },
  replyTo: EMAIL,
  criteria: CRITERIA,
} as const;

interface MailingBody {
  subject?: string;
  body?: string;
  bodyNameless?: string | null;
  replyTo?: string | null;
  criteria?: MailingCriteria;
}

const optional = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim() ?? '';
  return trimmed === '' ? null : trimmed;
};

/** What the database would refuse, said in words first (spec §5). */
const checked = (subject: string, body: string, bodyNameless: string | null): void => {
  const problems = mailingProblems(subject, body, bodyNameless);
  if (problems.length > 0) {
    throw new Refusal(400, 'invalidBody', { problems });
  }
};

/** An email's body may be 20,000 characters, up to three bytes each, twice: past the 64 KB default. */
const MAILING_BODY_LIMIT = 192 * 1024;

/** The day's budget, in days: how long the last of `count` will take to go. */
const daysFor = (count: number, dailyLimit: number | undefined): number =>
  dailyLimit ? Math.max(1, Math.ceil(count / dailyLimit)) : 1;

const require = async (trx: Transaction<DB>): Promise<void> => {
  if ((await MAILINGS.execute(trx)).rows[0]?.ok !== true) {
    throw new Refusal(403, 'forbidden');
  }
};

export const mailingsRoutes =
  ({ app, staffOrigin, actorFor, accountOf, sending, onSent, deliver }: MailingsRoutesOptions) =>
  async (scope: FastifyInstance): Promise<void> => {
    scope.setErrorHandler(async (error, _request, reply) => {
      const refusal = schemaRefusal(error);
      if (!refusal) {
        throw error;
      }
      return reply.code(400).send(refusal);
    });

    // An admin's tests: ten an hour, each to their own address.
    const allowTest = createRateLimiter({ limit: 10, windowMs: 60 * 60_000 });

    const signedIn = async (
      request: FastifyRequest,
      reply: FastifyReply,
      run: (db: Database, actor: Actor) => Promise<unknown>,
    ): Promise<unknown> => {
      if (!app) {
        return reply.code(503).send({ error: 'unavailable' });
      }
      const actor = await actorFor(request);
      if (!actor) {
        return reply.code(401).send({ error: 'signIn' });
      }
      if (request.method !== 'GET' && request.headers.origin !== staffOrigin) {
        return reply.code(403).send({ error: 'forbidden' });
      }
      try {
        return await run(app, actor);
      } catch (error) {
        if (error instanceof Refusal || error instanceof MailingRefusal) {
          return reply.code(error.status).send({ error: error.key, ...error.extra });
        }
        const refusal = databaseRefusal(error);
        if (refusal.report) {
          const { code, routine } = (error ?? {}) as { code?: unknown; routine?: unknown };
          request.log.error(
            { code, routine, constraint: refusal.constraint },
            'Mailing request failed',
          );
          captureException(
            typeof code === 'string'
              ? new Error(`Mailing request failed: SQLSTATE ${code} in ${String(routine)}`)
              : error,
          );
        }
        return reply.code(refusal.status).send({
          error: refusal.error,
          ...(refusal.constraint === undefined ? {} : { constraint: refusal.constraint }),
        });
      }
    };

    /** Runs `run` in the actor's transaction once they're an admin. */
    const admin = <T>(db: Database, actor: Actor, run: (trx: Transaction<DB>) => Promise<T>) =>
      withActor(db, actor, async (trx) => {
        await require(trx);
        return run(trx);
      });

    /** Up to 192 KB: refused before it is read unless it comes through the staff app from someone signed in. */
    const guarded = {
      bodyLimit: MAILING_BODY_LIMIT,
      onRequest: async (request: FastifyRequest, reply: FastifyReply) => {
        if (request.headers.origin !== staffOrigin) {
          return reply.code(403).send({ error: 'forbidden' });
        }
        if (!app) {
          return reply.code(503).send({ error: 'unavailable' });
        }
        if (!(await actorFor(request))) {
          return reply.code(401).send({ error: 'signIn' });
        }
      },
    };

    const found = <T>(value: T | undefined): T => {
      if (value === undefined) {
        throw new Refusal(404, 'notFound');
      }
      return value;
    };

    // Who the admin's emails come from, as recipients read it, and the association their end names (PLAN R103).
    scope.get('/mailings/from', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => {
        if (!sending) {
          return reply.code(503).send({ error: 'mail' });
        }
        const name = await admin(db, actor, (trx) => displayNameOf(trx, actor.userId));
        return {
          from: mailingFrom(name ?? null, sending.productName),
          community: sending.productName,
        };
      }),
    );

    scope.get('/mailings', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => ({
        mailings: await admin(db, actor, (trx) => listMailings(trx)),
        // Whether anything can be sent here at all, and the day's budget, for the page to say.
        sending: sending ? { dailyLimit: sending.dailyLimit } : null,
      })),
    );

    scope.post<{ Body: Required<Pick<MailingBody, 'subject' | 'body'>> & MailingBody }>(
      '/mailings',
      {
        ...guarded,
        schema: {
          body: {
            type: 'object',
            properties: MAILING_PROPERTIES,
            required: ['subject', 'body'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const input: MailingInput = {
            subject: request.body.subject.trim(),
            body: request.body.body,
            bodyNameless: optional(request.body.bodyNameless),
            replyTo: optional(request.body.replyTo)?.toLowerCase() ?? null,
            criteria: request.body.criteria ?? {},
          };
          checked(input.subject, input.body, input.bodyNameless);
          const id = await admin(db, actor, (trx) => createMailing(trx, input));
          return reply.code(201).send({ id });
        }),
    );

    scope.get<{ Params: { id: string } }>(
      '/mailings/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => ({
          mailing: found(await admin(db, actor, (trx) => getMailing(trx, request.params.id))),
        })),
    );

    scope.patch<{ Params: { id: string }; Body: MailingBody }>(
      '/mailings/:id',
      {
        ...guarded,
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: MAILING_PROPERTIES,
            minProperties: 1,
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const change: Partial<MailingInput> = {
            ...(request.body.subject === undefined ? {} : { subject: request.body.subject.trim() }),
            ...(request.body.body === undefined ? {} : { body: request.body.body }),
            ...('bodyNameless' in request.body
              ? { bodyNameless: optional(request.body.bodyNameless) }
              : {}),
            ...('replyTo' in request.body
              ? { replyTo: optional(request.body.replyTo)?.toLowerCase() ?? null }
              : {}),
            ...(request.body.criteria === undefined ? {} : { criteria: request.body.criteria }),
          };
          const mailing = await admin(db, actor, async (trx) => {
            await updateMailing(trx, request.params.id, change);
            const saved = found(await getMailing(trx, request.params.id));
            checked(saved.subject, saved.body, saved.bodyNameless);
            return saved;
          });
          return { mailing };
        }),
    );

    scope.delete<{ Params: { id: string } }>(
      '/mailings/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          await admin(db, actor, (trx) => deleteMailing(trx, request.params.id));
          return reply.code(204).send();
        }),
    );

    // Who the draft would reach now (spec §4, §9): how many, their names a page at a time, who won't and why.
    scope.get<{ Params: { id: string }; Querystring: { cursor?: string } }>(
      '/mailings/:id/audience',
      {
        schema: {
          params: ID_PARAMS,
          querystring: {
            type: 'object',
            properties: { cursor: { type: 'string', pattern: '^[0-9]{1,5}$' } },
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          admin(db, actor, async (trx) => {
            const mailing = found(await getMailing(trx, request.params.id));
            if (mailing.status !== 'draft') {
              throw new MailingRefusal(409, 'notDraft');
            }
            const audience = await audienceOf(trx, actor.userId, mailing.criteria);
            const offset = Number(request.query.cursor ?? 0);
            const pageSize = 100;
            const page = audience.ids.slice(offset, offset + pageSize);
            return {
              count: audience.ids.length,
              people: await summariesInOrder(trx, page),
              next: offset + pageSize < audience.ids.length ? String(offset + pageSize) : null,
              leftOut: {
                erased: audience.leftOut.erased,
                left: audience.leftOut.left,
                discarded: audience.leftOut.discarded,
                refused: audience.leftOut.refused,
                noEmail: audience.leftOut.no_email,
              },
              unknownArrival: audience.unknownArrival,
              tooMany: audience.tooMany,
              days: daysFor(audience.ids.length, sending?.dailyLimit),
              dailyLimit: sending?.dailyLimit ?? null,
            };
          }),
        ),
    );

    // "Enviarme una prueba" (spec §5): to the admin's own sign-in address, with their name in {nombre}.
    scope.post<{ Params: { id: string } }>(
      '/mailings/:id/test',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          if (!sending) {
            return reply.code(503).send({ error: 'mail' });
          }
          const account = await accountOf(request);
          if (!account) {
            return reply.code(401).send({ error: 'signIn' });
          }
          if (!allowTest(actor.userId)) {
            return reply.code(429).send({ error: 'tooMany' });
          }
          const { mailing, settings, sender } = await admin(db, actor, async (trx) => ({
            mailing: found(await getMailing(trx, request.params.id)),
            settings: await mailingSettings(trx),
            sender: (await displayNameOf(trx, actor.userId)) ?? null,
          }));
          try {
            await sending.mailer.send(
              mailingMessage({
                to: account.email,
                subject: mailing.subject,
                body: mailing.body,
                bodyNameless: mailing.bodyNameless,
                name: account.name,
                replyTo: mailing.replyTo ?? settings.replyTo,
                // A token no row was given: its link says no for nobody.
                token: 'prueba',
                // As the email will go: from whoever presses send (PLAN R103).
                community: sending.productName,
                sender,
                formsOrigin: sending.formsOrigin,
                test: true,
              }),
            );
          } catch (error) {
            const failure = mailFailure(error);
            request.log.error(failure.message);
            captureException(failure);
            return reply.code(503).send({ error: 'mail' });
          }
          return reply.code(204).send();
        }),
    );

    // The press (spec §6): the second factor of the last 12 hours, and the number the admin saw.
    scope.post<{ Params: { id: string }; Body: { expected: number } }>(
      '/mailings/:id/send',
      {
        config: RECENT_SECOND_FACTOR,
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: { expected: { type: 'integer', minimum: 1, maximum: 5000 } },
            required: ['expected'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          if (!sending) {
            return reply.code(503).send({ error: 'mail' });
          }
          const sent = await admin(db, actor, async (trx) => {
            const count = await sendMailing(
              trx,
              actor.userId,
              request.params.id,
              request.body.expected,
            );
            const mailing = found(await getMailing(trx, request.params.id));
            return { count, subject: mailing.subject, sender: mailing.sentBy ?? '' };
          });
          // After the commit: the team group hears of it, and delivery starts, neither awaited.
          if (onSent) {
            void onSent(sent).catch((error: unknown) => {
              request.log.warn("The team group couldn't be told an email went out");
              captureException(error);
            });
          }
          deliver?.();
          return reply.code(202).send({ count: sent.count });
        }),
    );

    scope.post<{ Params: { id: string } }>(
      '/mailings/:id/stop',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => ({
          mailing: await admin(db, actor, async (trx) => {
            await stopMailing(trx, request.params.id);
            return found(await getMailing(trx, request.params.id));
          }),
        })),
    );

    scope.get<{ Params: { id: string }; Querystring: { cursor?: string } }>(
      '/mailings/:id/recipients',
      {
        schema: {
          params: ID_PARAMS,
          querystring: {
            type: 'object',
            properties: { cursor: UUID },
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          admin(db, actor, async (trx) => {
            found(await getMailing(trx, request.params.id));
            return recipientsOf(trx, request.params.id, { cursor: request.query.cursor });
          }),
        ),
    );
  };

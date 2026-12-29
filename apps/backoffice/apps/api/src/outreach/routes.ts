import type { Actor } from '@backoffice/db/actor';
import type { Database } from '@backoffice/db/client';
import type { DB } from '@backoffice/db/generated/db';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Transaction } from 'kysely';

import { withActor } from '@backoffice/db/actor';
import { normalizeEmail, normalizePhone } from '@backoffice/domain/identities';
import { fieldsIn, MERGE_FIELDS } from '@backoffice/domain/outreach';
import { readSocial } from '@backoffice/domain/socials';
import { captureException } from '@sentry/node';
import { sql } from 'kysely';

import { RECENT_SECOND_FACTOR } from '../auth/step-up.js';
import { databaseRefusal } from '../database-errors.js';
import { fromAnotherSite } from '../fetch-site.js';
import { schemaRefusal } from '../schema-refusal.js';
import {
  addContactNote,
  addOrganisationNote,
  addTargets,
  campaignExists,
  type CampaignInput,
  claimTarget,
  CONTACT_STAGES,
  type ContactInput,
  createCampaign,
  createContact,
  createOrganisation,
  deleteTarget,
  eraseContact,
  exportContact,
  getCampaign,
  getContact,
  getOrganisation,
  handoverFor,
  listCampaigns,
  listContacts,
  listOrganisations,
  markSent,
  mergePrivateContact,
  nextTarget,
  ORGANISATION_KINDS,
  organisationExists,
  type OrganisationInput,
  type OrganisationKind,
  putTemplate,
  rightsContacts,
  TARGET_STATUSES,
  targetCampaign,
  type TargetInput,
  teamMatches,
  updateCampaign,
  updateContact,
  updateOrganisation,
  updateTarget,
  type Visibility,
} from './outreach.js';

/** A refusal the API decides itself: its status and key, which the staff app shows in words. */
class Refusal extends Error {
  constructor(
    readonly status: number,
    readonly key: string,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(key);
  }
}

export interface OutreachRoutesOptions {
  app: Database | undefined;
  staffOrigin: string;
  actorFor: (request: FastifyRequest) => Promise<Actor | undefined>;
}

const UUID = { type: 'string', format: 'uuid' } as const;
const NULLABLE_UUID = { type: ['string', 'null'], format: 'uuid' } as const;
const ID_PARAMS = { type: 'object', properties: { id: UUID }, required: ['id'] } as const;
const TEXT = (max: number) => ({ type: 'string', maxLength: max }) as const;
const NULLABLE_TEXT = (max: number) => ({ type: ['string', 'null'], maxLength: max }) as const;
const REQUIRED_TEXT = (max: number) =>
  ({ type: 'string', minLength: 1, maxLength: max, pattern: '\\S' }) as const;
const WEBSITE = {
  type: ['string', 'null'],
  maxLength: 500,
  pattern: '^(https?://\\S+)?$',
} as const;
const SOURCES = (max: number) =>
  ({ type: 'array', maxItems: max, items: REQUIRED_TEXT(500) }) as const;
/** A list of a contact's emails, phones, webs or profiles (PLAN R101, R123): ten at most, blanks dropped. */
const LIST = (max: number) => ({ type: 'array', maxItems: 10, items: TEXT(max) }) as const;

const CONTACT_PROPERTIES = {
  organisationId: NULLABLE_UUID,
  personName: NULLABLE_TEXT(200),
  role: NULLABLE_TEXT(200),
  emails: LIST(254),
  phones: LIST(50),
  websites: LIST(300),
  socials: LIST(1000),
  stage: { type: 'string', enum: [...CONTACT_STAGES] },
  ownerId: NULLABLE_UUID,
  // "Solo yo" (true) or "Equipo" (false), PLAN M5, step 6: private only when made, then only ever shared.
  private: { type: 'boolean' },
  // With `private: false`: its history while private goes to the team too ("Compartir también mis notas", R52).
  shareHistory: { type: 'boolean' },
} as const;

const ORGANISATION_PROPERTIES = {
  name: REQUIRED_TEXT(200),
  kind: { type: 'string', enum: [...ORGANISATION_KINDS] },
  territory: NULLABLE_TEXT(100),
  website: WEBSITE,
  private: { type: 'boolean' },
  shareHistory: { type: 'boolean' },
} as const;

const DATE = { type: 'string', format: 'date' } as const;
/** A note on a timeline: what it says and, optionally, the day it happened (PLAN M5, step 6). */
const NOTE_BODY = {
  type: 'object',
  required: ['body'],
  additionalProperties: false,
  properties: { body: REQUIRED_TEXT(4000), happenedOn: DATE, private: { type: 'boolean' } },
} as const;
const VISIBILITY = { type: 'string', enum: ['private', 'team'] } as const;

interface NoteInput {
  body: string;
  happenedOn?: string;
  /** "Solo yo": for its writer alone (PLAN M5, step 6). */
  private?: boolean;
}

const CAMPAIGN_PROPERTIES = {
  name: REQUIRED_TEXT(200),
  goal: NULLABLE_TEXT(2000),
  language: { type: 'string', pattern: '^[a-z]{2}$' },
  fromName: NULLABLE_TEXT(200),
  fromEmail: NULLABLE_TEXT(254),
  signature: TEXT(2000),
  status: { type: 'string', enum: ['draft', 'active', 'closed'] },
  ownerId: NULLABLE_UUID,
} as const;

const TARGET_PROPERTIES = {
  status: { type: 'string', enum: [...TARGET_STATUSES] },
  ownerId: NULLABLE_UUID,
  priority: { type: ['integer', 'null'], minimum: 1, maximum: 1_000_000 },
  nextAction: NULLABLE_TEXT(300),
  nextActionDue: { type: ['string', 'null'], format: 'date' },
  notes: NULLABLE_TEXT(4000),
} as const;

const OUTREACH = sql<{ ok: boolean }>`SELECT private.staff_can('admin', 'outreach') AS ok`;
const ADMIN = sql<{ ok: boolean }>`SELECT private.staff_can('admin') AS ok`;

/**
 * "Compartir también mis notas" (PLAN R52): for this transaction only, a private contact or organisation shared with
 * the team (or merged into the team's) takes its history while private along; the database does it as it's shared.
 */
const withHistory = async (trx: Transaction<DB>): Promise<void> => {
  await sql`SELECT set_config('app.share_history', 'on', true)`.execute(trx);
};

const require = async (trx: Transaction<DB>, check: typeof OUTREACH): Promise<void> => {
  if ((await check.execute(trx)).rows[0]?.ok !== true) {
    throw new Refusal(403, 'forbidden');
  }
};

/** The refusals the outreach rules raise that the API answers in its own words. */
const outreachRefusal = (error: unknown): Refusal | undefined => {
  const { code, hint, constraint } = (error ?? {}) as {
    code?: unknown;
    hint?: unknown;
    constraint?: unknown;
  };
  if (code === '23514' && hint === 'erased') {
    return new Refusal(409, 'erased');
  }
  if (code === '23514' && hint === 'sent') {
    return new Refusal(409, 'sent');
  }
  // A contact's lists (PLAN R101): the database names the list that isn't of its kind, or has too many.
  if (
    code === '23514' &&
    (hint === 'emails' || hint === 'phones' || hint === 'websites' || hint === 'socials')
  ) {
    return new Refusal(400, 'invalid', { field: hint });
  }
  if (code === '23514' && hint === 'tooMany') {
    return new Refusal(400, 'invalid', { field: 'emails' });
  }
  // A contact is a person, an organisation or both (outreach spec §1): the form asks for the person's name first.
  if (code === '23514' && constraint === 'contacts_person_or_organisation_check') {
    return new Refusal(400, 'invalid', { field: 'personName' });
  }
  // Private records (PLAN M5, step 6): the team's stay the team's; a team contact's organisation is the team's; a
  // campaign writes to team contacts only.
  if (
    code === '23514' &&
    (hint === 'shared' || hint === 'organisationPrivate' || hint === 'private')
  ) {
    return new Refusal(409, hint);
  }
  return undefined;
};

/**
 * A contact's emails, phones and profiles, normalised as identities are, and its webs trimmed; blanks dropped, repeats
 * once. A list with something that won't normalise is refused by its name.
 */
const normalisedContact = <T extends ContactInput>(input: T): T => {
  const out: ContactInput = { ...input };
  const list = (
    field: 'emails' | 'phones' | 'websites' | 'socials',
    normalise: (value: string) => string | undefined,
  ) => {
    if (!Array.isArray(input[field])) {
      return;
    }
    const values = (input[field] as string[])
      .filter((value) => value.trim() !== '')
      .map((value) => normalise(value));
    if (values.some((value) => value === undefined)) {
      throw new Refusal(400, 'invalid', { field });
    }
    out[field] = [...new Set(values)];
  };
  list('emails', normalizeEmail);
  list('phones', normalizePhone);
  list('websites', (value) => (/^https?:\/\/\S+$/iu.test(value.trim()) ? value.trim() : undefined));
  list('socials', (value) => readSocial(value)?.address);
  return out as T;
};

/** The outreach routes (staff API spec, M3): outreach staff and admins; erasure for admins. */
export const outreachRoutes =
  ({ app, staffOrigin, actorFor }: OutreachRoutesOptions) =>
  async (scope: FastifyInstance): Promise<void> => {
    scope.setErrorHandler(async (error, _request, reply) => {
      const refusal = schemaRefusal(error);
      if (!refusal) {
        throw error;
      }
      return reply.code(400).send(refusal);
    });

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
        const known = error instanceof Refusal ? error : outreachRefusal(error);
        if (known) {
          return reply.code(known.status).send({ error: known.key, ...known.extra });
        }
        const refusal = databaseRefusal(error);
        if (refusal.report) {
          const { code, routine } = (error ?? {}) as { code?: unknown; routine?: unknown };
          request.log.error(
            { code, routine, constraint: refusal.constraint },
            'Outreach request failed',
          );
          captureException(
            typeof code === 'string'
              ? new Error(`Outreach request failed: SQLSTATE ${code} in ${String(routine)}`)
              : error,
          );
        }
        return reply.code(refusal.status).send({
          error: refusal.error,
          ...(refusal.constraint === undefined ? {} : { constraint: refusal.constraint }),
        });
      }
    };

    /** Runs `run` in the actor's transaction once they're outreach staff or an admin. */
    const outreach = <T>(
      db: Database,
      actor: Actor,
      run: (trx: Transaction<DB>) => Promise<T>,
      check = OUTREACH,
    ): Promise<T> =>
      withActor(db, actor, async (trx) => {
        await require(trx, check);
        return run(trx);
      });

    const found = <T>(value: T | undefined | false): T => {
      if (value === undefined || value === false) {
        throw new Refusal(404, 'notFound');
      }
      return value;
    };

    // Organisations ---------------------------------------------------------------------------------------------

    scope.get<{ Querystring: { q?: string; kind?: OrganisationKind; visibility?: Visibility } }>(
      '/outreach/organisations',
      {
        schema: {
          querystring: {
            type: 'object',
            properties: {
              q: TEXT(200),
              kind: { type: 'string', enum: [...ORGANISATION_KINDS] },
              visibility: VISIBILITY,
            },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => ({
          organisations: await outreach(db, actor, (trx) => listOrganisations(trx, request.query)),
        })),
    );

    scope.post<{ Body: OrganisationInput & { private?: boolean } }>(
      '/outreach/organisations',
      {
        schema: {
          body: {
            type: 'object',
            required: ['name', 'kind'],
            additionalProperties: false,
            properties: ORGANISATION_PROPERTIES,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { private: isPrivate, ...input } = request.body;
          const id = await outreach(db, actor, (trx) => createOrganisation(trx, input, isPrivate));
          return reply.code(201).send({ id });
        }),
    );

    scope.get<{ Params: { id: string } }>(
      '/outreach/organisations/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          found(await outreach(db, actor, (trx) => getOrganisation(trx, request.params.id))),
        ),
    );

    scope.patch<{
      Params: { id: string };
      Body: OrganisationInput & { private?: boolean; shareHistory?: boolean };
    }>(
      '/outreach/organisations/:id',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            additionalProperties: false,
            minProperties: 1,
            properties: ORGANISATION_PROPERTIES,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { private: isPrivate, shareHistory, ...input } = request.body;
          found(
            await outreach(db, actor, async (trx) => {
              if (isPrivate === false && shareHistory === true) {
                await withHistory(trx);
              }
              return updateOrganisation(trx, request.params.id, input, isPrivate);
            }),
          );
          return reply.code(204).send();
        }),
    );

    scope.post<{ Params: { id: string }; Body: NoteInput }>(
      '/outreach/organisations/:id/notes',
      { schema: { params: ID_PARAMS, body: NOTE_BODY } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          await outreach(db, actor, async (trx) => {
            found(await organisationExists(trx, request.params.id));
            await addOrganisationNote(trx, request.params.id, request.body.body.trim(), {
              happenedOn: request.body.happenedOn,
              isPrivate: request.body.private,
            });
          });
          return reply.code(201).send({});
        }),
    );

    // Contacts --------------------------------------------------------------------------------------------------

    scope.get<{ Querystring: Record<string, string | undefined> }>(
      '/outreach/contacts',
      {
        schema: {
          querystring: {
            type: 'object',
            properties: {
              q: TEXT(200),
              kind: { type: 'string', enum: [...ORGANISATION_KINDS] },
              stage: { type: 'string', enum: [...CONTACT_STAGES] },
              owner: { anyOf: [{ type: 'string', enum: ['me', 'none'] }, UUID] },
              visibility: VISIBILITY,
            },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { q, kind, stage, owner, visibility } = request.query;
          return {
            contacts: await outreach(db, actor, (trx) =>
              listContacts(
                trx,
                {
                  q,
                  kind: kind as OrganisationKind | undefined,
                  stage,
                  owner,
                  visibility: visibility as Visibility | undefined,
                },
                actor.userId,
              ),
            ),
          };
        }),
    );

    scope.post<{ Body: ContactInput & { private?: boolean } }>(
      '/outreach/contacts',
      {
        schema: {
          body: {
            type: 'object',
            additionalProperties: false,
            properties: CONTACT_PROPERTIES,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { private: isPrivate, ...rest } = request.body;
          const input = normalisedContact(rest);
          const id = await outreach(db, actor, (trx) => createContact(trx, input, isPrivate));
          return reply.code(201).send({ id });
        }),
    );

    scope.get<{ Params: { id: string } }>(
      '/outreach/contacts/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          found(await outreach(db, actor, (trx) => getContact(trx, request.params.id))),
        ),
    );

    scope.patch<{
      Params: { id: string };
      Body: ContactInput & { private?: boolean; shareHistory?: boolean };
    }>(
      '/outreach/contacts/:id',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            additionalProperties: false,
            minProperties: 1,
            properties: CONTACT_PROPERTIES,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { private: isPrivate, shareHistory, ...rest } = request.body;
          const input = normalisedContact(rest);
          found(
            await outreach(db, actor, async (trx) => {
              if (isPrivate === false && shareHistory === true) {
                await withHistory(trx);
              }
              return updateContact(trx, request.params.id, input, isPrivate);
            }),
          );
          return reply.code(204).send();
        }),
    );

    scope.post<{ Params: { id: string }; Body: NoteInput }>(
      '/outreach/contacts/:id/notes',
      { schema: { params: ID_PARAMS, body: NOTE_BODY } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          await outreach(db, actor, async (trx) => {
            found(await getContact(trx, request.params.id));
            await addContactNote(trx, request.params.id, request.body.body.trim(), {
              happenedOn: request.body.happenedOn,
              isPrivate: request.body.private,
            });
          });
          return reply.code(201).send({});
        }),
    );

    // Private records (PLAN M5, step 6): the team contacts one's own may be, to merge it into when sharing it.
    scope.get<{ Params: { id: string } }>(
      '/outreach/contacts/:id/matches',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => ({
          contacts: await outreach(db, actor, async (trx) => {
            found(await getContact(trx, request.params.id));
            return teamMatches(trx, request.params.id);
          }),
        })),
    );

    scope.post<{ Params: { id: string }; Body: { into: string; shareHistory?: boolean } }>(
      '/outreach/contacts/:id/merge',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            required: ['into'],
            additionalProperties: false,
            properties: { into: UUID, shareHistory: { type: 'boolean' } },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const done = await outreach(db, actor, async (trx) => {
            if (request.body.shareHistory === true) {
              await withHistory(trx);
            }
            return mergePrivateContact(trx, request.params.id, request.body.into);
          });
          return done ? reply.code(204).send() : reply.code(409).send({ error: 'stale' });
        }),
    );

    // A rights request (personal data spec, rights), for admins: the person's contacts, private ones too, by an
    // exact email, phone or name; and everything kept about one, recorded as an export.
    scope.get<{ Querystring: { q: string } }>(
      '/outreach/rights',
      {
        config: RECENT_SECOND_FACTOR,
        schema: {
          querystring: {
            type: 'object',
            required: ['q'],
            properties: { q: REQUIRED_TEXT(254) },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const q = request.query.q.trim();
          const exact = q.includes('@') ? normalizeEmail(q) : normalizePhone(q);
          return {
            contacts: await outreach(db, actor, (trx) => rightsContacts(trx, exact ?? q), ADMIN),
          };
        }),
    );

    scope.get<{ Params: { id: string } }>(
      '/outreach/contacts/:id/export',
      { config: RECENT_SECOND_FACTOR, schema: { params: ID_PARAMS } },
      async (request, reply) =>
        fromAnotherSite(request)
          ? reply.code(403).send({ error: 'forbidden' })
          : signedIn(request, reply, async (db, actor) => {
              const data = found(
                await outreach(db, actor, (trx) => exportContact(trx, request.params.id), ADMIN),
              );
              return reply
                .header('content-type', 'application/json; charset=utf-8')
                .header(
                  'content-disposition',
                  `attachment; filename="contacto-${request.params.id}.json"`,
                )
                .send(JSON.stringify(data, null, 2));
            }),
    );

    scope.post<{ Params: { id: string } }>(
      '/outreach/contacts/:id/erase',
      { config: RECENT_SECOND_FACTOR, schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const done = await outreach(
            db,
            actor,
            (trx) => eraseContact(trx, request.params.id),
            ADMIN,
          );
          return done ? reply.code(204).send() : reply.code(409).send({ error: 'stale' });
        }),
    );

    // Campaigns -------------------------------------------------------------------------------------------------

    scope.get('/outreach/campaigns', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => ({
        campaigns: await outreach(db, actor, listCampaigns),
      })),
    );

    scope.post<{ Body: CampaignInput }>(
      '/outreach/campaigns',
      {
        schema: {
          body: {
            type: 'object',
            required: ['slug', 'name'],
            additionalProperties: false,
            properties: {
              slug: { type: 'string', maxLength: 80, pattern: '^[a-z0-9]+(-[a-z0-9]+)*$' },
              ...CAMPAIGN_PROPERTIES,
            },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const input = { ...request.body };
          if (typeof input.fromEmail === 'string' && input.fromEmail.trim() !== '') {
            input.fromEmail = normalizeEmail(input.fromEmail);
            if (input.fromEmail === undefined) {
              throw new Refusal(400, 'invalid', { field: 'fromEmail' });
            }
          }
          const id = await outreach(db, actor, (trx) => createCampaign(trx, input));
          return reply.code(201).send({ id });
        }),
    );

    scope.get<{ Params: { id: string } }>(
      '/outreach/campaigns/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          found(await outreach(db, actor, (trx) => getCampaign(trx, request.params.id))),
        ),
    );

    scope.patch<{ Params: { id: string }; Body: CampaignInput }>(
      '/outreach/campaigns/:id',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            additionalProperties: false,
            minProperties: 1,
            properties: CAMPAIGN_PROPERTIES,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const input = { ...request.body };
          if (typeof input.fromEmail === 'string' && input.fromEmail.trim() !== '') {
            input.fromEmail = normalizeEmail(input.fromEmail);
            if (input.fromEmail === undefined) {
              throw new Refusal(400, 'invalid', { field: 'fromEmail' });
            }
          }
          found(await outreach(db, actor, (trx) => updateCampaign(trx, request.params.id, input)));
          return reply.code(204).send();
        }),
    );

    // The campaign's one letter (PLAN R101).
    scope.put<{
      Params: { id: string };
      Body: {
        subject: string;
        body: string;
        maxWords?: number | null;
        sources: string[];
        notes?: string | null;
      };
    }>(
      '/outreach/campaigns/:id/template',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            required: ['subject', 'body', 'sources'],
            additionalProperties: false,
            properties: {
              subject: REQUIRED_TEXT(300),
              body: REQUIRED_TEXT(40_000),
              maxWords: { type: ['integer', 'null'], minimum: 1, maximum: 100_000 },
              sources: SOURCES(50),
              notes: NULLABLE_TEXT(4000),
            },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { subject, body, maxWords, sources, notes } = request.body;
          const unknown = fieldsIn(`${subject}\n${body}`).filter(
            (field) => !(MERGE_FIELDS as readonly string[]).includes(field),
          );
          if (unknown.length > 0) {
            throw new Refusal(400, 'invalid', { field: 'body', fields: unknown });
          }
          await outreach(db, actor, async (trx) => {
            found(await campaignExists(trx, request.params.id));
            await putTemplate(trx, request.params.id, {
              subject: subject.trim(),
              body: body.trim(),
              maxWords: maxWords ?? null,
              sources: sources.map((source) => source.trim()),
              notes: notes?.trim() || null,
            });
          });
          return reply.code(204).send();
        }),
    );

    scope.post<{ Params: { id: string }; Body: { contactIds: string[] } }>(
      '/outreach/campaigns/:id/targets',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            required: ['contactIds'],
            additionalProperties: false,
            properties: {
              contactIds: {
                type: 'array',
                minItems: 1,
                maxItems: 1000,
                uniqueItems: true,
                items: UUID,
              },
            },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const added = await outreach(db, actor, async (trx) => {
            found(await campaignExists(trx, request.params.id));
            return addTargets(trx, request.params.id, request.body.contactIds);
          });
          return reply.code(201).send({ added });
        }),
    );

    scope.get<{ Params: { id: string }; Querystring: { contact: string } }>(
      '/outreach/campaigns/:id/preview',
      {
        schema: {
          params: ID_PARAMS,
          querystring: {
            type: 'object',
            required: ['contact'],
            properties: { contact: UUID },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          found(
            await outreach(db, actor, (trx) =>
              handoverFor(trx, request.params.id, request.query.contact),
            ),
          ),
        ),
    );

    // Targets and Siguiente -------------------------------------------------------------------------------------

    scope.patch<{ Params: { id: string }; Body: TargetInput }>(
      '/outreach/targets/:id',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            additionalProperties: false,
            minProperties: 1,
            properties: TARGET_PROPERTIES,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          found(
            await outreach(db, actor, (trx) => updateTarget(trx, request.params.id, request.body)),
          );
          return reply.code(204).send();
        }),
    );

    scope.delete<{ Params: { id: string } }>(
      '/outreach/targets/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const outcome = await outreach(db, actor, (trx) => deleteTarget(trx, request.params.id));
          if (outcome === 'sent') {
            throw new Refusal(409, 'sent');
          }
          found(outcome === 'deleted');
          return reply.code(204).send();
        }),
    );

    scope.get<{ Params: { id: string } }>(
      '/outreach/targets/:id/letter',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          found(
            await outreach(db, actor, async (trx) => {
              const campaign = await targetCampaign(trx, request.params.id);
              const target = campaign
                ? await sql<{ contact_id: string }>`
                    SELECT contact_id FROM app.campaign_targets WHERE id = ${request.params.id}`.execute(
                    trx,
                  )
                : undefined;
              const row = target?.rows[0];
              return campaign && row ? handoverFor(trx, campaign, row.contact_id) : undefined;
            }),
          ),
        ),
    );

    scope.post<{ Params: { id: string }; Body: { templateVersion?: number | null } }>(
      '/outreach/targets/:id/sent',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            additionalProperties: false,
            properties: { templateVersion: { type: ['integer', 'null'], minimum: 1 } },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const outcome = await outreach(db, actor, (trx) =>
            markSent(trx, request.params.id, actor.userId, request.body?.templateVersion ?? null),
          );
          if (outcome === 'stale' || outcome === 'taken') {
            throw new Refusal(409, outcome);
          }
          found(outcome === 'sent');
          return reply.code(204).send();
        }),
    );

    scope.post<{ Params: { id: string } }>(
      '/outreach/targets/:id/claim',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const outcome = await outreach(db, actor, (trx) =>
            claimTarget(trx, request.params.id, actor.userId),
          );
          if (outcome === 'taken') {
            throw new Refusal(409, 'taken');
          }
          found(outcome === 'claimed');
          return reply.code(204).send();
        }),
    );

    scope.get<{ Querystring: { campaign?: string; skip?: string } }>(
      '/outreach/next',
      {
        schema: {
          querystring: {
            type: 'object',
            properties: {
              campaign: UUID,
              // Up to 50 target ids, comma-separated: the ones left for later in this visit.
              skip: {
                type: 'string',
                maxLength: 50 * 37,
                pattern: '^[0-9a-f-]{36}(,[0-9a-f-]{36})*$',
              },
            },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          outreach(db, actor, (trx) =>
            nextTarget(
              trx,
              actor.userId,
              request.query.campaign,
              request.query.skip?.split(',') ?? [],
            ),
          ),
        ),
    );
  };

import type { Actor } from '@backoffice/db/actor';
import type { Database } from '@backoffice/db/client';
import type { DB } from '@backoffice/db/generated/db';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Transaction } from 'kysely';

import { withActor } from '@backoffice/db/actor';
import { contentProblems } from '@backoffice/domain/content';
import { madridToday } from '@backoffice/domain/days';
import {
  type NavigationProblem,
  navigationProblems,
  type SiteNavigation,
} from '@backoffice/domain/navigation';
import { siteTags } from '@backoffice/domain/site';
import { captureException } from '@sentry/node';

import { databaseRefusal } from '../database-errors.js';
import { schemaRefusal } from '../schema-refusal.js';
import { type RefreshSite } from '../site/refresh.js';
import {
  addRedirect,
  CONTENT,
  CONTENT_KINDS,
  CONTENT_PATH,
  type ContentKind,
  createContent,
  getContent,
  getRevision,
  listContent,
  listRedirects,
  moveContent,
  PUBLISH,
  publishRevision,
  removeRedirect,
  type RevisionInput,
  saveRevision,
  type SiteItem,
  withdrawContent,
} from './content.js';
import {
  addNotice,
  changeNotice,
  endNotice,
  getNavigation,
  getNavigationRevision,
  listNotices,
  type NoticeInput,
  publishNavigation,
  saveNavigation,
  unknownPages,
} from './surroundings.js';

/**
 * The site's content through the staff app (content spec, step C1): Redacción, Publicación and admins list, create and
 * save pages and articles; Publicación and admins publish and withdraw them (step C2). The database decides again.
 */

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

export interface ContentRoutesOptions {
  app: Database | undefined;
  staffOrigin: string;
  actorFor: (request: FastifyRequest) => Promise<Actor | undefined>;
  /** Told what the site shows has changed (content spec §6); undefined, the site's cache runs out on its own. */
  refreshSite?: RefreshSite | undefined;
}

/**
 * The refusals the content's rules raise that the API answers in their own words (migration content_site): a redirect
 * from a page's address, or to an address without one; a new page at an address that redirects.
 */
const contentRefusal = (error: unknown): Refusal | undefined => {
  const { code, hint } = (error ?? {}) as { code?: unknown; hint?: unknown };
  if (code === '23514' && (hint === 'pageThere' || hint === 'noPage' || hint === 'redirected')) {
    return new Refusal(409, hint);
  }
  return undefined;
};

/**
 * What the site reads of an item whose publication changed: its page, its kind's index, and what may link to it, the
 * menu and the notice, whose link comes and goes with it.
 */
const shownBy = (item: SiteItem): string[] => [
  siteTags.content(item.path),
  siteTags.index(item.kind),
  siteTags.navigation,
  siteTags.notice,
];

const UUID = { type: 'string', format: 'uuid' } as const;
const ID_PARAMS = { type: 'object', properties: { id: UUID }, required: ['id'] } as const;

/** A revision as the editor sends it; text is trimmed, and empty optional text is none. */
const REVISION_PROPERTIES = {
  title: { type: 'string', minLength: 1, maxLength: 200, pattern: '\\S' },
  description: { type: ['string', 'null'], maxLength: 300 },
  body: { type: 'string', maxLength: 200_000 },
  happenedOn: { type: ['string', 'null'], format: 'date' },
  byline: { type: ['string', 'null'], maxLength: 200 },
} as const;
const REVISION_REQUIRED = ['title', 'body'] as const;

interface RevisionBody {
  title: string;
  description?: string | null;
  body: string;
  happenedOn?: string | null;
  byline?: string | null;
}

/** Every page a menu links to, once each. */
const pagesOf = ({ menu, footer }: SiteNavigation): string[] => {
  const links = [
    ...menu.flatMap((entry) => ('links' in entry ? entry.links : [entry])),
    ...footer.columns.flatMap((column) => column.links),
    ...(footer.button === null ? [] : [footer.button]),
  ];
  return [...new Set(links.flatMap(({ page }) => (page === undefined ? [] : [page])))];
};

/** The document to save, once its shape passes; refused otherwise, before the database is reached. */
const navigationOf = (document: unknown): SiteNavigation => {
  const problems: NavigationProblem[] = navigationProblems(document);
  if (problems.length > 0) {
    throw new Refusal(400, 'invalidNavigation', { problems });
  }
  return document as SiteNavigation;
};

const INSTANT = { type: 'string', format: 'date-time' } as const;
const NOTICE_BODY = {
  type: 'object',
  properties: {
    text: { type: 'string', minLength: 1, maxLength: 160, pattern: '\\S' },
    pageId: { type: ['string', 'null'], format: 'uuid' },
    url: { type: ['string', 'null'], maxLength: 500, pattern: '^https://\\S+$' },
    startsAt: INSTANT,
    endsAt: { ...INSTANT, type: ['string', 'null'] },
  },
  required: ['text', 'startsAt'],
  additionalProperties: false,
} as const;

type NoticeBody = Pick<NoticeInput, 'text' | 'startsAt'> & Partial<NoticeInput>;

const noticeOf = (body: NoticeBody): NoticeInput => {
  const { pageId = null, url = null, startsAt, endsAt = null } = body;
  if (pageId !== null && url !== null) {
    throw new Refusal(400, 'invalid', { field: 'url' });
  }
  if (endsAt !== null && Date.parse(endsAt) <= Date.parse(startsAt)) {
    throw new Refusal(400, 'invalid', { field: 'endsAt' });
  }
  return { text: body.text.trim(), pageId, url, startsAt, endsAt };
};

const optional = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim() ?? '';
  return trimmed === '' ? null : trimmed;
};

/** The revision to save, once its body and day pass; refused otherwise, before the database is reached. */
const revisionOf = (body: RevisionBody): RevisionInput => {
  const problems = contentProblems(body.body);
  if (problems.length > 0) {
    throw new Refusal(400, 'invalidBody', { problems });
  }
  const happenedOn = body.happenedOn ?? null;
  if (happenedOn !== null && happenedOn > madridToday()) {
    throw new Refusal(400, 'invalid', { field: 'happenedOn' });
  }
  return {
    title: body.title.trim(),
    description: optional(body.description),
    body: body.body,
    happenedOn,
    byline: optional(body.byline),
  };
};

/** A revision's body may be 200,000 characters, up to three bytes each, with the other fields: past the 64 KB default. */
const CONTENT_BODY_LIMIT = 640 * 1024;

const require = async (trx: Transaction<DB>, check = CONTENT): Promise<void> => {
  if ((await check.execute(trx)).rows[0]?.ok !== true) {
    throw new Refusal(403, 'forbidden');
  }
};

export const contentRoutes =
  ({ app, staffOrigin, actorFor, refreshSite }: ContentRoutesOptions) =>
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
        const known = error instanceof Refusal ? error : contentRefusal(error);
        if (known) {
          return reply.code(known.status).send({ error: known.key, ...known.extra });
        }
        const refusal = databaseRefusal(error);
        if (refusal.report) {
          const { code, routine } = (error ?? {}) as { code?: unknown; routine?: unknown };
          request.log.error(
            { code, routine, constraint: refusal.constraint },
            'Content request failed',
          );
          captureException(
            typeof code === 'string'
              ? new Error(`Content request failed: SQLSTATE ${code} in ${String(routine)}`)
              : error,
          );
        }
        return reply.code(refusal.status).send({
          error: refusal.error,
          ...(refusal.constraint === undefined ? {} : { constraint: refusal.constraint }),
        });
      }
    };

    /** Runs `run` in the actor's transaction once they're Redacción, Publicación or an admin (or `check`'s). */
    const content = <T>(
      db: Database,
      actor: Actor,
      run: (trx: Transaction<DB>) => Promise<T>,
      check = CONTENT,
    ) =>
      withActor(db, actor, async (trx) => {
        await require(trx, check);
        return run(trx);
      });

    /** Up to 640 KB: refused before it is read unless it comes through the staff app from someone signed in. */
    const guarded = {
      bodyLimit: CONTENT_BODY_LIMIT,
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

    scope.get('/content', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => ({
        items: await content(db, actor, (trx) => listContent(trx)),
      })),
    );

    scope.post<{ Body: RevisionBody & { kind: ContentKind; path: string } }>(
      '/content',
      {
        ...guarded,
        schema: {
          body: {
            type: 'object',
            properties: {
              kind: { type: 'string', enum: [...CONTENT_KINDS] },
              path: { type: 'string', maxLength: 200, pattern: CONTENT_PATH },
              ...REVISION_PROPERTIES,
            },
            required: ['kind', 'path', ...REVISION_REQUIRED],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const revision = revisionOf(request.body);
          const created = await content(db, actor, (trx) =>
            createContent(trx, request.body.kind, request.body.path, revision),
          );
          return reply.code(201).send(created);
        }),
    );

    scope.get<{ Params: { id: string } }>(
      '/content/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          found(await content(db, actor, (trx) => getContent(trx, request.params.id))),
        ),
    );

    scope.post<{ Params: { id: string }; Body: RevisionBody }>(
      '/content/:id/revisions',
      {
        ...guarded,
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: REVISION_PROPERTIES,
            required: [...REVISION_REQUIRED],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const revision = revisionOf(request.body);
          const revisionId = found(
            await content(db, actor, (trx) => saveRevision(trx, request.params.id, revision)),
          );
          return reply.code(201).send({ revisionId });
        }),
    );

    scope.get<{ Params: { id: string; revisionId: string } }>(
      '/content/:id/revisions/:revisionId',
      {
        schema: {
          params: {
            type: 'object',
            properties: { id: UUID, revisionId: UUID },
            required: ['id', 'revisionId'],
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          found(
            await content(db, actor, (trx) =>
              getRevision(trx, request.params.id, request.params.revisionId),
            ),
          ),
        ),
    );

    scope.post<{ Params: { id: string }; Body: { revisionId: string } }>(
      '/content/:id/publish',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: { revisionId: UUID },
            required: ['revisionId'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const published = await content(
            db,
            actor,
            (trx) => publishRevision(trx, request.params.id, request.body.revisionId),
            PUBLISH,
          );
          if (!published) {
            throw new Refusal(404, 'notFound');
          }
          refreshSite?.(shownBy(published));
          return reply.code(204).send();
        }),
    );

    scope.post<{ Params: { id: string } }>(
      '/content/:id/withdraw',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const withdrawn = await content(
            db,
            actor,
            (trx) => withdrawContent(trx, request.params.id),
            PUBLISH,
          );
          if (!withdrawn) {
            throw new Refusal(404, 'notFound');
          }
          refreshSite?.(shownBy(withdrawn));
          return reply.code(204).send();
        }),
    );

    // Moving a page and the redirects (step C3c): Publicación and admins; Redacción reads the redirects.
    const PATH = { type: 'string', maxLength: 200, pattern: CONTENT_PATH } as const;

    scope.post<{ Params: { id: string }; Body: { path: string } }>(
      '/content/:id/move',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: { path: PATH },
            required: ['path'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const moved = found(
            await content(
              db,
              actor,
              (trx) => moveContent(trx, request.params.id, request.body.path),
              PUBLISH,
            ),
          );
          if (moved.from !== moved.to) {
            refreshSite?.([
              siteTags.content(moved.from),
              siteTags.content(moved.to),
              siteTags.index(moved.kind),
              siteTags.redirects,
              siteTags.navigation,
              siteTags.notice,
            ]);
          }
          return { path: moved.to };
        }),
    );

    scope.get('/redirects', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => ({
        redirects: await content(db, actor, (trx) => listRedirects(trx)),
      })),
    );

    scope.post<{ Body: { from: string; to: string } }>(
      '/redirects',
      {
        schema: {
          body: {
            type: 'object',
            properties: { from: PATH, to: PATH },
            required: ['from', 'to'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const id = await content(
            db,
            actor,
            (trx) => addRedirect(trx, request.body.from, request.body.to),
            PUBLISH,
          );
          refreshSite?.([siteTags.redirects]);
          return reply.code(201).send({ id });
        }),
    );

    scope.delete<{ Params: { id: string } }>(
      '/redirects/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          if (
            !(await content(db, actor, (trx) => removeRedirect(trx, request.params.id), PUBLISH))
          ) {
            throw new Refusal(404, 'notFound');
          }
          refreshSite?.([siteTags.redirects]);
          return reply.code(204).send();
        }),
    );

    // What surrounds the pages (content spec §3b): both roles write versions of the menu, Publicación publishes one.
    scope.get('/navigation', async (request, reply) =>
      signedIn(request, reply, async (db, actor) =>
        content(db, actor, (trx) => getNavigation(trx)),
      ),
    );

    scope.post<{ Body: { document: unknown } }>(
      '/navigation/revisions',
      {
        schema: {
          body: {
            type: 'object',
            properties: { document: { type: 'object' } },
            required: ['document'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const document = navigationOf(request.body.document);
          const revisionId = await content(db, actor, async (trx) => {
            const pages = await unknownPages(trx, pagesOf(document));
            if (pages.length > 0) {
              throw new Refusal(400, 'noPage', { pages });
            }
            return saveNavigation(trx, document);
          });
          return reply.code(201).send({ revisionId });
        }),
    );

    scope.get<{ Params: { id: string } }>(
      '/navigation/revisions/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          found(await content(db, actor, (trx) => getNavigationRevision(trx, request.params.id))),
        ),
    );

    scope.post<{ Body: { revisionId: string } }>(
      '/navigation/publish',
      {
        schema: {
          body: {
            type: 'object',
            properties: { revisionId: UUID },
            required: ['revisionId'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { revisionId } = request.body;
          if (!(await content(db, actor, (trx) => publishNavigation(trx, revisionId), PUBLISH))) {
            throw new Refusal(404, 'notFound');
          }
          refreshSite?.([siteTags.navigation]);
          return reply.code(204).send();
        }),
    );

    // The notices: Publicación's, since one is on the site when its time comes; Redacción reads them.
    scope.get('/notices', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => ({
        notices: await content(db, actor, (trx) => listNotices(trx)),
      })),
    );

    scope.post<{ Body: NoticeBody }>(
      '/notices',
      { schema: { body: NOTICE_BODY } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const notice = noticeOf(request.body);
          const id = await content(db, actor, (trx) => addNotice(trx, notice), PUBLISH);
          refreshSite?.([siteTags.notice]);
          return reply.code(201).send({ id });
        }),
    );

    scope.put<{ Params: { id: string }; Body: NoticeBody }>(
      '/notices/:id',
      { schema: { params: ID_PARAMS, body: NOTICE_BODY } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const notice = noticeOf(request.body);
          const { id } = request.params;
          if (!(await content(db, actor, (trx) => changeNotice(trx, id, notice), PUBLISH))) {
            throw new Refusal(404, 'notFound');
          }
          refreshSite?.([siteTags.notice]);
          return reply.code(204).send();
        }),
    );

    scope.post<{ Params: { id: string } }>(
      '/notices/:id/end',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { id } = request.params;
          if (!(await content(db, actor, (trx) => endNotice(trx, id), PUBLISH))) {
            throw new Refusal(404, 'notFound');
          }
          refreshSite?.([siteTags.notice]);
          return reply.code(204).send();
        }),
    );
  };

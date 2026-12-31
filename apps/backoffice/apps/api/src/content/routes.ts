import type { DB } from '@backoffice/db/generated/db';
import type { PageCover } from '@backoffice/domain/images';
import type { FastifyInstance } from 'fastify';
import type { Transaction } from 'kysely';

import { type Authorship, TRANSLATED_BY, WRITTEN_BY } from '@backoffice/domain/authorship';
import { contentProblems } from '@backoffice/domain/content';
import { madridToday } from '@backoffice/domain/days';
import { type Doubt, doubtProblems } from '@backoffice/domain/doubts';
import { TRANSLATION_LANGUAGES, type TranslationLanguage } from '@backoffice/domain/languages';
import {
  type NavigationProblem,
  navigationProblems,
  type SiteNavigation,
} from '@backoffice/domain/navigation';
import { siteTags } from '@backoffice/domain/site';

import {
  addRedirect,
  CONTENT_KINDS,
  CONTENT_PATH,
  type ContentKind,
  createContent,
  createTranslation,
  getContent,
  getRevision,
  linkedItems,
  listContent,
  listLinks,
  listRedirects,
  moveContent,
  PUBLISH,
  publishRevision,
  removeRedirect,
  type RevisionToSave,
  saveRevision,
  type SiteItem,
  withdrawContent,
} from './content.js';
import { isTheme } from './doubts.js';
import { listGoneLinks } from './gone-links.js';
import {
  contentRequests,
  type ContentRoutesOptions,
  ID_PARAMS,
  Refusal,
  refuseInvalid,
  UUID,
} from './requests.js';
import {
  addNotice,
  changeNotice,
  endNotice,
  listNotices,
  navigation,
  type NoticeInput,
  unknownPages,
} from './surroundings.js';

/**
 * The site's content through the staff app (content spec, step C1): Redacción, Publicación and admins list, create and
 * save pages and articles; Publicación and admins publish and withdraw them (step C2). The database decides again.
 */

/**
 * What the site reads of an item whose publication changed: its page, its kind's index, and what may link to it, the
 * menu, the home page and the notice, whose links come and go with it.
 */
const shownBy = (item: SiteItem): string[] => [
  siteTags.content(item.path),
  siteTags.index(item.kind),
  // What the site says of a page's doubts is where they are, while it shows it.
  ...(item.kind === 'page' ? [siteTags.index('doubt')] : []),
  siteTags.translations,
  siteTags.navigation,
  siteTags.home,
  siteTags.notice,
];

/** A revision as the editor sends it; text is trimmed, and empty optional text is none. */
const REVISION_PROPERTIES = {
  title: { type: 'string', minLength: 1, maxLength: 200, pattern: '\\S' },
  description: { type: ['string', 'null'], maxLength: 300 },
  descriptionShown: { type: 'boolean' },
  body: { type: 'string', maxLength: 200_000 },
  happenedOn: { type: ['string', 'null'], format: 'date' },
  byline: { type: ['string', 'null'], maxLength: 200 },
  cover: {
    type: ['object', 'null'],
    properties: {
      id: UUID,
      x: { type: 'integer', minimum: 0, maximum: 100 },
      y: { type: 'integer', minimum: 0, maximum: 100 },
    },
    required: ['id', 'x', 'y'],
    additionalProperties: false,
  },
  authorship: {
    type: 'object',
    properties: {
      written: { type: ['string', 'null'], enum: [...WRITTEN_BY, null] },
      translated: { type: ['string', 'null'], enum: [...TRANSLATED_BY, null] },
    },
    required: ['written', 'translated'],
    additionalProperties: false,
  },
  doubt: {
    type: ['object', 'null'],
    properties: {
      themeId: UUID,
      // By its name alone: a staff app from before the themes, while both are released (PLAN R118).
      theme: { type: 'string', maxLength: 60 },
      claim: { type: ['string', 'null'], maxLength: 200 },
      answer: { type: 'string', minLength: 1, maxLength: 3000, pattern: '\\S' },
      sources: { type: ['string', 'null'], maxLength: 5000 },
      keywords: { type: ['string', 'null'], maxLength: 300 },
    },
    required: ['answer'],
    additionalProperties: false,
  },
} as const;
const REVISION_REQUIRED = ['title', 'body'] as const;
/** A translation's: the version of its original it was made from (ADR-0005 of the repository). */
const TRANSLATED_FROM = { translatedFrom: UUID } as const;

interface RevisionBody {
  title: string;
  description?: string | null;
  /** Under the title, unless it says not. */
  descriptionShown?: boolean;
  body: string;
  happenedOn?: string | null;
  byline?: string | null;
  /** Left out, it's the one the version before has. */
  cover?: PageCover | null;
  /** The same. */
  authorship?: Authorship;
  /** The same, a translation's. */
  translatedFrom?: string;
  doubt?: (Pick<Doubt, 'answer'> & Partial<Doubt>) | null;
}

/** Every page a menu links to, once each. */
const pagesOf = ({ menu, footer }: SiteNavigation): string[] => {
  const links = [
    ...menu.flatMap((entry) => ('links' in entry ? entry.links : [entry])),
    ...footer.columns.flatMap((column) => column.links),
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

/** A doubt's own fields to save, once its texts pass (content spec §3d). */
const doubtOf = (given: RevisionBody['doubt']): Doubt | null => {
  if (!given) {
    return null;
  }
  const { themeId = null, theme = '' } = given;
  if (themeId === null && theme.trim() === '') {
    throw new Refusal(400, 'invalid', { field: 'doubt' });
  }
  const doubt = {
    theme,
    themeId,
    claim: optional(given.claim),
    answer: given.answer.trim(),
    sources: optional(given.sources),
    keywords: optional(given.keywords),
  };
  for (const [field, problems] of Object.entries(doubtProblems(doubt))) {
    throw new Refusal(400, 'invalidBody', { field, problems });
  }
  return doubt;
};

/** A doubt is saved under a theme there is: someone may have removed it since. */
const themeThere = async (trx: Transaction<DB>, { doubt }: RevisionToSave): Promise<void> => {
  if (doubt?.themeId && !(await isTheme(trx, doubt.themeId))) {
    throw new Refusal(409, 'themeGone');
  }
};

/** The revision to save, once its body and day pass; refused otherwise, before the database is reached. */
const revisionOf = (body: RevisionBody): RevisionToSave => {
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
    descriptionShown: body.descriptionShown ?? true,
    body: body.body,
    happenedOn,
    byline: optional(body.byline),
    cover: body.cover,
    authorship: body.authorship,
    translatedFrom: body.translatedFrom,
    doubt: doubtOf(body.doubt),
  };
};

export const contentRoutes =
  (options: ContentRoutesOptions) =>
  async (scope: FastifyInstance): Promise<void> => {
    const { refreshSite } = options;
    refuseInvalid(scope);
    const { signedIn, content, guarded, found } = contentRequests(options);

    let areLinksRead = false;
    scope.get('/content', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => {
        const items = await content(db, actor, (trx) => listContent(trx));
        // Whoever sees the list opens a page next, and the first since the API started would wait for the links of every
        // text to be read (linked.ts): they are read meanwhile.
        if (!areLinksRead) {
          areLinksRead = true;
          content(db, actor, (trx) => linkedItems(trx)).catch((error: unknown) => {
            areLinksRead = false;
            const { code } = (error ?? {}) as { code?: unknown };
            request.log.warn({ code }, "The site's links couldn't be read ahead");
          });
        }
        return { items };
      }),
    );

    scope.get('/content/links', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => content(db, actor, (trx) => listLinks(trx))),
    );

    scope.get('/content/gone-links', async (request, reply) =>
      signedIn(request, reply, async (db, actor) =>
        content(db, actor, (trx) => listGoneLinks(trx)),
      ),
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
          const created = await content(db, actor, async (trx) => {
            await themeThere(trx, revision);
            return createContent(trx, request.body.kind, request.body.path, revision);
          });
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

    scope.post<{
      Params: { id: string };
      Body: RevisionBody & { language: TranslationLanguage; path: string; translatedFrom: string };
    }>(
      '/content/:id/translations',
      {
        ...guarded,
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: {
              language: { type: 'string', enum: [...TRANSLATION_LANGUAGES] },
              path: { type: 'string', maxLength: 200, pattern: CONTENT_PATH },
              ...REVISION_PROPERTIES,
              ...TRANSLATED_FROM,
            },
            required: ['language', 'path', 'translatedFrom', ...REVISION_REQUIRED],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { language, path, translatedFrom } = request.body;
          const revision = { ...revisionOf(request.body), translatedFrom };
          const created = await content(db, actor, (trx) =>
            createTranslation(trx, request.params.id, language, path, revision),
          );
          return reply.code(201).send(found(created));
        }),
    );

    scope.post<{ Params: { id: string }; Body: RevisionBody }>(
      '/content/:id/revisions',
      {
        ...guarded,
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: { ...REVISION_PROPERTIES, ...TRANSLATED_FROM },
            required: [...REVISION_REQUIRED],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const revision = revisionOf(request.body);
          const revisionId = found(
            await content(db, actor, async (trx) => {
              await themeThere(trx, revision);
              return saveRevision(trx, request.params.id, revision);
            }),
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
              ...(moved.kind === 'page' ? [siteTags.index('doubt')] : []),
              siteTags.translations,
              siteTags.redirects,
              siteTags.navigation,
              siteTags.home,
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
        content(db, actor, (trx) => navigation.list(trx)),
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
            return navigation.save(trx, document);
          });
          return reply.code(201).send({ revisionId });
        }),
    );

    scope.get<{ Params: { id: string } }>(
      '/navigation/revisions/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          found(await content(db, actor, (trx) => navigation.get(trx, request.params.id))),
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
          if (!(await content(db, actor, (trx) => navigation.publish(trx, revisionId), PUBLISH))) {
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

import type { FastifyInstance } from 'fastify';

import { FEED_KINDS, FEED_LIMITS, type FeedKind } from '@backoffice/domain/feeds';
import { feedsOf, homeProblems, type SiteHome } from '@backoffice/domain/home';
import { siteTags } from '@backoffice/domain/site';
import { getTranslator } from '@backoffice/i18n/messages';

import type { FetchPublic } from '../feeds/fetch.js';

import { fetchFeed, findFeeds, isSourceOf } from '../feeds/detect.js';
import { FeedProblem } from '../feeds/problem.js';
import { readFeeds } from '../feeds/reading.js';
import { PUBLISH } from './content.js';
import {
  addFeed,
  type FeedInput,
  FeedThere,
  hideItem,
  home,
  isFeed,
  itemPicture,
  listFeeds,
  pagesOfHome,
  removeFeed,
  renameFeed,
  unknownFeeds,
} from './home.js';
import {
  contentRequests,
  type ContentRoutesOptions,
  ID_PARAMS,
  Refusal,
  refuseInvalid,
  UUID,
} from './requests.js';
import { unknownPages } from './surroundings.js';

export interface HomeRoutesOptions extends ContentRoutesOptions {
  /** The way out to the feeds. */
  fetchPublic: FetchPublic;
}

/** The document to save, once its shape passes; refused otherwise, before the database is reached. */
const homeOf = (document: unknown): SiteHome => {
  const problems = homeProblems(document);
  if (problems.length > 0) {
    throw new Refusal(400, 'invalidHome', { problems });
  }
  return document as SiteHome;
};

/** What the feed did wrong, for the staff app to put in words, in the place of the error. */
const orRefused = async <T>(ask: () => Promise<T>): Promise<T> => {
  try {
    return await ask();
  } catch (error) {
    if (error instanceof FeedProblem) {
      throw new Refusal(422, 'feed', { problem: error.kind });
    }
    throw error;
  }
};

const FEED_NAME = {
  type: 'string',
  minLength: 1,
  maxLength: FEED_LIMITS.name,
  pattern: '^\\S(?:.*\\S)?$',
} as const;
const FEED_URL = { type: 'string', maxLength: FEED_LIMITS.url, pattern: '^https://\\S+$' } as const;

/**
 * The home page and the feeds it shows, through the staff app (content spec §3c): both roles write versions of the page
 * and read the feeds; Publicación publishes a version, and has the feeds, since what they bring is on the site as it
 * comes. The database decides again.
 */
export const homeRoutes =
  (options: HomeRoutesOptions) =>
  async (scope: FastifyInstance): Promise<void> => {
    const { refreshSite, fetchPublic } = options;
    const { signedIn, content, guarded, found } = contentRequests(options);
    const t = getTranslator();
    refuseInvalid(scope);

    scope.get('/home', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => content(db, actor, (trx) => home.list(trx))),
    );

    scope.post<{ Body: { document: unknown } }>(
      '/home/revisions',
      {
        ...guarded,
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
          const document = homeOf(request.body.document);
          const revisionId = await content(db, actor, async (trx) => {
            const pages = await unknownPages(trx, pagesOfHome(document));
            if (pages.length > 0) {
              throw new Refusal(400, 'noPage', { pages });
            }
            const feeds = await unknownFeeds(trx, feedsOf(document));
            if (feeds.length > 0) {
              throw new Refusal(400, 'noFeed', { feeds });
            }
            return home.save(trx, document);
          });
          return reply.code(201).send({ revisionId });
        }),
    );

    scope.get<{ Params: { id: string } }>(
      '/home/revisions/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          found(await content(db, actor, (trx) => home.get(trx, request.params.id))),
        ),
    );

    scope.post<{ Body: { revisionId: string } }>(
      '/home/publish',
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
          if (!(await content(db, actor, (trx) => home.publish(trx, revisionId), PUBLISH))) {
            throw new Refusal(404, 'notFound');
          }
          refreshSite?.([siteTags.home]);
          return reply.code(204).send();
        }),
    );

    scope.get('/feeds', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => ({
        feeds: await content(db, actor, (trx) => listFeeds(trx)),
      })),
    );

    // The feeds at an address someone pastes, to choose from. Nothing is written.
    scope.post<{ Body: { address: string } }>(
      '/feeds/find',
      {
        schema: {
          body: {
            type: 'object',
            properties: {
              address: { type: 'string', minLength: 1, maxLength: FEED_LIMITS.url, pattern: '\\S' },
            },
            required: ['address'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          await content(db, actor, async () => undefined, PUBLISH);
          const feeds = await orRefused(() => findFeeds(fetchPublic, request.body.address));
          return {
            feeds: feeds.map((feed) => ({
              ...feed,
              // Another site's is called as it calls itself.
              name: feed.name ?? t(`content.feeds.name.${feed.kind}`),
            })),
          };
        }),
    );

    /** Reads a feed at once, and tells the site if it brought anything. */
    const read = async (db: Parameters<typeof readFeeds>[0], id: string) => {
      const [result] = await readFeeds(db, fetchPublic, id);
      if (result?.changed) {
        refreshSite?.([siteTags.home]);
      }
      return result?.problem ?? null;
    };

    scope.post<{ Body: FeedInput }>(
      '/feeds',
      {
        schema: {
          body: {
            type: 'object',
            properties: {
              kind: { type: 'string', enum: [...FEED_KINDS] },
              name: FEED_NAME,
              url: FEED_URL,
              sourceUrl: FEED_URL,
            },
            required: ['kind', 'name', 'url', 'sourceUrl'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const feed: { kind: FeedKind } & FeedInput = request.body;
          await content(db, actor, async () => undefined, PUBLISH);
          if (!isSourceOf(feed.kind, feed.sourceUrl)) {
            throw new Refusal(400, 'invalid', { field: 'sourceUrl' });
          }
          // Only one that can be read is added.
          await orRefused(() => fetchFeed(fetchPublic, feed.kind, feed.sourceUrl));
          let id;
          try {
            id = await content(db, actor, (trx) => addFeed(trx, feed), PUBLISH);
          } catch (error) {
            if (error instanceof FeedThere) {
              throw new Refusal(409, 'feedThere');
            }
            throw error;
          }
          await read(db, id);
          return reply.code(201).send({ id });
        }),
    );

    scope.patch<{ Params: { id: string }; Body: { name: string } }>(
      '/feeds/:id',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: { name: FEED_NAME },
            required: ['name'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { id } = request.params;
          const { name } = request.body;
          if (!(await content(db, actor, (trx) => renameFeed(trx, id, name), PUBLISH))) {
            throw new Refusal(404, 'notFound');
          }
          refreshSite?.([siteTags.home]);
          return reply.code(204).send();
        }),
    );

    scope.delete<{ Params: { id: string } }>(
      '/feeds/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          if (!(await content(db, actor, (trx) => removeFeed(trx, request.params.id), PUBLISH))) {
            throw new Refusal(404, 'notFound');
          }
          refreshSite?.([siteTags.home]);
          return reply.code(204).send();
        }),
    );

    scope.post<{ Params: { id: string } }>(
      '/feeds/:id/read',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { id } = request.params;
          if (!(await content(db, actor, (trx) => isFeed(trx, id), PUBLISH))) {
            throw new Refusal(404, 'notFound');
          }
          return { problem: await read(db, id) };
        }),
    );

    for (const [action, hidden] of [
      ['hide', true],
      ['show', false],
    ] as const) {
      scope.post<{ Params: { id: string } }>(
        `/feeds/items/:id/${action}`,
        { schema: { params: ID_PARAMS } },
        async (request, reply) =>
          signedIn(request, reply, async (db, actor) => {
            const { id } = request.params;
            if (!(await content(db, actor, (trx) => hideItem(trx, id, hidden), PUBLISH))) {
              throw new Refusal(404, 'notFound');
            }
            refreshSite?.([siteTags.home]);
            return reply.code(204).send();
          }),
      );
    }

    scope.get<{ Params: { id: string; version: string } }>(
      '/feeds/items/:id/picture/:version',
      {
        schema: {
          params: {
            type: 'object',
            properties: { id: UUID, version: { type: 'string', pattern: '^[\\da-f]{16}$' } },
            required: ['id', 'version'],
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { id, version } = request.params;
          const picture = found(await content(db, actor, (trx) => itemPicture(trx, id, version)));
          return reply
            .header('content-type', 'image/webp')
            .header('x-content-type-options', 'nosniff')
            .header('cache-control', 'private, max-age=31536000, immutable')
            .send(picture);
        }),
    );
  };

import type { Database } from '@backoffice/db/client';
import type { FastifyInstance } from 'fastify';

import { MAX_IMAGE_WIDTH } from '@backoffice/domain/images';
import {
  ORIGINAL_LANGUAGE,
  type SiteLanguage,
  TRANSLATION_LANGUAGES,
  type TranslationLanguage,
} from '@backoffice/domain/languages';
import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { captureException } from '@sentry/node';

import type { ImageStore } from '../content/image-store.js';

import { CONTENT_PATH } from '../content/content.js';
import { sameSecret } from '../shared-secret.js';
import {
  contentBefore,
  doubtsBefore,
  indexBefore,
  type KindBefore,
  KINDS_BEFORE,
} from './before.js';
import {
  contentRedirects,
  currentNotice,
  feedPicture,
  publishedHome,
  publishedImages,
  publishedNavigation,
  publishedPage,
  publishedPages,
  siteLanguages,
  siteTexts,
  wordStems,
} from './site.js';

export interface SiteRoutesOptions {
  /** As pauseai_backoffice_public, which may run, of the content's, the site's functions alone. */
  db: Database;
  /** The secret the site sends with every read. */
  token: string;
  /** The pictures' files (content spec §3); without them, the site has none. */
  images?: ImageStore | undefined;
}

/**
 * The site's routes (content spec §6, ADR-0002 §7), on a port of their own that only the site's pods reach, inside the
 * cluster: what is published, and nothing else. Every call must carry the shared secret, or the routes answer as if
 * they weren't there. The site caches what they answer; the API tells it what to drop (refresh.ts).
 */
export const siteRoutes =
  (options: SiteRoutesOptions | undefined) =>
  async (scope: FastifyInstance): Promise<void> => {
    if (!options) {
      scope.all('/*', async (_request, reply) => reply.code(503).send({ error: 'unavailable' }));
      return;
    }
    const { db, token, images } = options;

    scope.addHook('onRequest', async (request, reply) => {
      void reply.header('cache-control', 'no-store');
      if (!sameSecret(request.headers[SITE_TOKEN_HEADER], token)) {
        return reply.code(404).send({ error: 'notFound' });
      }
    });
    scope.setErrorHandler(async (error, request, reply) => {
      const { validation, statusCode, code } = error as {
        validation?: unknown;
        statusCode?: unknown;
        code?: unknown;
      };
      if (Array.isArray(validation) || (typeof statusCode === 'number' && statusCode < 500)) {
        return reply.code(400).send({ error: 'invalid' });
      }
      // Only that it failed, and the SQLSTATE: the site shows what it had, or its error page.
      request.log.error({ code }, "The site's read failed");
      captureException(
        new Error(`The site's read failed: ${typeof code === 'string' ? code : 'fault'}`),
      );
      return reply.code(500).send({ error: 'unexpected' });
    });

    const AT = {
      schema: {
        querystring: {
          type: 'object',
          properties: { path: { type: 'string', maxLength: 200, pattern: CONTENT_PATH } },
          required: ['path'],
          additionalProperties: false,
        },
      },
    } as const;

    scope.get<{ Querystring: { path: string } }>('/page', AT, async (request, reply) => {
      const found = await publishedPage(db, request.query.path);
      return found ?? reply.code(404).send({ error: 'notFound' });
    });

    scope.get('/pages', async () => ({ pages: await publishedPages(db) }));

    // The three a site of before these two reads instead (before.ts).
    scope.get<{ Querystring: { path: string } }>('/content', AT, async (request, reply) => {
      const found = await contentBefore(db, request.query.path);
      return found ?? reply.code(404).send({ error: 'notFound' });
    });
    scope.get<{ Querystring: { kind: KindBefore } }>(
      '/index',
      {
        schema: {
          querystring: {
            type: 'object',
            properties: { kind: { type: 'string', enum: KINDS_BEFORE } },
            required: ['kind'],
            additionalProperties: false,
          },
        },
      },
      async (request) => ({ items: await indexBefore(db, request.query.kind) }),
    );
    scope.get('/doubts', async () => ({ doubts: await doubtsBefore(db) }));

    scope.get('/languages', async () => ({ languages: await siteLanguages(db) }));

    scope.get<{ Querystring: { language: TranslationLanguage } }>(
      '/texts',
      {
        schema: {
          querystring: {
            type: 'object',
            properties: { language: { type: 'string', enum: TRANSLATION_LANGUAGES } },
            required: ['language'],
            additionalProperties: false,
          },
        },
      },
      async (request) => ({ texts: await siteTexts(db, request.query.language) }),
    );

    // What the site's search asks (content spec §6). In the body, since some are what somebody looks for.
    scope.post<{ Body: { language: SiteLanguage; words: string[] } }>(
      '/stems',
      {
        schema: {
          body: {
            type: 'object',
            properties: {
              language: { type: 'string', enum: [ORIGINAL_LANGUAGE, ...TRANSLATION_LANGUAGES] },
              words: {
                type: 'array',
                maxItems: 2000,
                items: { type: 'string', minLength: 1, maxLength: 60 },
              },
            },
            required: ['language', 'words'],
            additionalProperties: false,
          },
        },
      },
      async (request) => ({
        stems: await wordStems(db, request.body.language, request.body.words),
      }),
    );

    scope.get('/redirects', async () => ({ redirects: await contentRedirects(db) }));

    // Null when there's none: the site then has no menu, footer links or icons, and no notice.
    scope.get('/navigation', async () => ({ navigation: (await publishedNavigation(db)) ?? null }));

    // Null before the first is published: the site then has its name alone.
    scope.get('/home', async () => ({ home: (await publishedHome(db)) ?? null }));

    scope.get<{ Params: { id: string; version: string } }>(
      '/pictures/:id/:version',
      {
        schema: {
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              version: { type: 'string', pattern: '^[\\da-f]{16}$' },
            },
            required: ['id', 'version'],
          },
        },
      },
      async (request, reply) => {
        const picture = await feedPicture(db, request.params.id, request.params.version);
        return picture
          ? reply.header('content-type', 'image/webp').send(picture)
          : reply.code(404).send({ error: 'notFound' });
      },
    );

    // Only a picture that something shown has: one of a draft answers as one there isn't.
    scope.get<{ Params: { id: string; width: number } }>(
      '/images/:id/:width',
      {
        schema: {
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              width: { type: 'integer', minimum: 1, maximum: MAX_IMAGE_WIDTH },
            },
            required: ['id', 'width'],
          },
        },
      },
      async (request, reply) => {
        const { id, width } = request.params;
        const [shown] = await publishedImages(db, [id]);
        const picture = shown && (await images?.get(shown.id, width));
        return picture
          ? reply.header('content-type', 'image/webp').send(picture)
          : reply.code(404).send({ error: 'notFound' });
      },
    );

    scope.get('/notice', async () => ({ notice: (await currentNotice(db)) ?? null }));
  };

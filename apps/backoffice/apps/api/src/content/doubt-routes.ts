import type { FastifyInstance } from 'fastify';

import { THEME } from '@backoffice/domain/doubts';
import { siteTags } from '@backoffice/domain/site';

import { PUBLISH } from './content.js';
import {
  addTheme,
  listDoubtPages,
  listDoubts,
  orderThemes,
  removeTheme,
  renameTheme,
} from './doubts.js';
import {
  contentRequests,
  type ContentRoutesOptions,
  ID_PARAMS,
  Refusal,
  refuseInvalid,
  UUID,
} from './requests.js';

const NAME = { type: 'string', minLength: 1, maxLength: 60, pattern: THEME.source } as const;

/**
 * The doubts and the themes of the pages that show them, through the staff app (content spec §3d): both roles read them
 * and add a theme, which nobody sees until a doubt is published under it; Publicación renames, orders and removes them,
 * since the site shows it at once. The database decides again.
 */
export const doubtRoutes =
  (options: ContentRoutesOptions) =>
  async (scope: FastifyInstance): Promise<void> => {
    const { refreshSite } = options;
    refuseInvalid(scope);
    const { signedIn, content } = contentRequests(options);

    scope.get('/doubts', async (request, reply) =>
      signedIn(request, reply, async (db, actor) =>
        content(db, actor, async (trx) => ({
          doubts: await listDoubts(trx),
          pages: await listDoubtPages(trx),
        })),
      ),
    );

    scope.post<{ Body: { pageId: string; name: string } }>(
      '/doubts/themes',
      {
        schema: {
          body: {
            type: 'object',
            properties: { pageId: UUID, name: NAME },
            required: ['pageId', 'name'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { pageId, name } = request.body;
          const id = await content(db, actor, (trx) => addTheme(trx, pageId, name));
          return reply.code(201).send({ id });
        }),
    );

    scope.put<{ Body: { pageId: string; themes: string[] } }>(
      '/doubts/themes',
      {
        schema: {
          body: {
            type: 'object',
            properties: {
              pageId: UUID,
              themes: { type: 'array', items: UUID, maxItems: 200, uniqueItems: true },
            },
            required: ['pageId', 'themes'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { pageId, themes } = request.body;
          if (!(await content(db, actor, (trx) => orderThemes(trx, pageId, themes), PUBLISH))) {
            throw new Refusal(409, 'stale');
          }
          refreshSite?.([siteTags.index('doubt')]);
          return reply.code(204).send();
        }),
    );

    scope.patch<{ Params: { id: string }; Body: { name: string } }>(
      '/doubts/themes/:id',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: { name: NAME },
            required: ['name'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { id } = request.params;
          const shown = await content(
            db,
            actor,
            (trx) => renameTheme(trx, id, request.body.name),
            PUBLISH,
          );
          if (!shown) {
            throw new Refusal(404, 'notFound');
          }
          refreshSite?.([
            siteTags.index('doubt'),
            siteTags.translations,
            ...shown.map((path) => siteTags.content(path)),
          ]);
          return reply.code(204).send();
        }),
    );

    scope.delete<{ Params: { id: string } }>(
      '/doubts/themes/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          if (!(await content(db, actor, (trx) => removeTheme(trx, request.params.id), PUBLISH))) {
            throw new Refusal(404, 'notFound');
          }
          return reply.code(204).send();
        }),
    );
  };

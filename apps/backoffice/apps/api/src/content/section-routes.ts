import type { FastifyInstance } from 'fastify';

import { THEME } from '@backoffice/domain/section-pages';
import { siteTags } from '@backoffice/domain/site';

import { PUBLISH } from './content.js';
import {
  contentRequests,
  type ContentRoutesOptions,
  ID_PARAMS,
  Refusal,
  refuseInvalid,
  UUID,
} from './requests.js';
import {
  addTheme,
  listSectionPages,
  listSections,
  orderThemes,
  removeTheme,
  renameTheme,
} from './sections.js';

const NAME = { type: 'string', minLength: 1, maxLength: 60, pattern: THEME.source } as const;

/**
 * The sections and their themes, through the staff app (content spec §3d): both roles read them and add a theme, which
 * nobody sees until a page is published under it; Publicación renames, orders and removes them, since the site shows it at
 * once. The database decides again.
 */
export const sectionRoutes =
  (options: ContentRoutesOptions) =>
  async (scope: FastifyInstance): Promise<void> => {
    const { refreshSite } = options;
    refuseInvalid(scope);
    const { signedIn, content } = contentRequests(options);

    scope.get('/sections', async (request, reply) =>
      signedIn(request, reply, async (db, actor) =>
        content(db, actor, async (trx) => ({
          sections: await listSections(trx),
          pages: await listSectionPages(trx),
        })),
      ),
    );

    scope.post<{ Params: { id: string }; Body: { name: string } }>(
      '/sections/:id/themes',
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
          const { params, body } = request;
          const id = await content(db, actor, (trx) => addTheme(trx, params.id, body.name));
          return reply.code(201).send({ id });
        }),
    );

    scope.put<{ Params: { id: string }; Body: { themes: string[] } }>(
      '/sections/:id/themes',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: {
              themes: { type: 'array', items: UUID, maxItems: 200, uniqueItems: true },
            },
            required: ['themes'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { id } = request.params;
          const { themes } = request.body;
          if (!(await content(db, actor, (trx) => orderThemes(trx, id, themes), PUBLISH))) {
            throw new Refusal(409, 'stale');
          }
          refreshSite?.([siteTags.pages]);
          return reply.code(204).send();
        }),
    );

    scope.patch<{ Params: { id: string }; Body: { name: string } }>(
      '/sections/themes/:id',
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
            siteTags.pages,
            siteTags.translations,
            ...shown.map((path) => siteTags.content(path)),
          ]);
          return reply.code(204).send();
        }),
    );

    scope.delete<{ Params: { id: string } }>(
      '/sections/themes/:id',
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

import type { FastifyInstance } from 'fastify';

import { TRANSLATION_LANGUAGES, type TranslationLanguage } from '@backoffice/domain/languages';
import { siteTags } from '@backoffice/domain/site';

import { PUBLISH } from './content.js';
import { contentRequests, type ContentRoutesOptions, Refusal, refuseInvalid } from './requests.js';
import { listShortTexts, saveShortTexts, type TextInput } from './short-texts.js';

const LANGUAGE_PARAMS = {
  type: 'object',
  properties: { language: { type: 'string', enum: TRANSLATION_LANGUAGES } },
  required: ['language'],
} as const;
/** As long as the longest of the home page's; with nothing around it, as it's kept. */
const TEXT = { type: 'string', maxLength: 10_000, pattern: '^(?:\\S(?:[\\s\\S]*\\S)?)?$' } as const;
/** Far more than the site has. */
const MOST_TEXTS = 1000;

/** Which languages the site is offered in besides Spanish, for whoever writes its pages. */
export interface OfferedLanguage {
  language: TranslationLanguage;
  shown: boolean;
}

/**
 * The languages of the site (ADR-0005 of the repository): whoever writes its pages sees which it's offered in, and
 * Publicación turns one on, or off, which is on the site at once: its pages, its addresses and its place in the header.
 * And the site's short texts in each, which both write and Publicación makes the site's.
 */
export const languageRoutes =
  (options: ContentRoutesOptions) =>
  async (scope: FastifyInstance): Promise<void> => {
    const { refreshSite } = options;
    refuseInvalid(scope);
    const { signedIn, content, guarded } = contentRequests(options);

    scope.get('/languages', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => ({
        languages: await content(db, actor, async (trx): Promise<OfferedLanguage[]> => {
          const rows = await trx
            .selectFrom('app.site_languages')
            .select(['language', 'shown'])
            .execute();
          return TRANSLATION_LANGUAGES.map((language) => ({
            language,
            shown: rows.some((row) => row.language === language && row.shown),
          }));
        }),
      })),
    );

    scope.put<{ Params: { language: TranslationLanguage }; Body: { shown: boolean } }>(
      '/languages/:language',
      {
        schema: {
          params: LANGUAGE_PARAMS,
          body: {
            type: 'object',
            properties: { shown: { type: 'boolean' } },
            required: ['shown'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { language } = request.params;
          const { shown } = request.body;
          await content(
            db,
            actor,
            async (trx) => {
              const { numUpdatedRows } = await trx
                .updateTable('app.site_languages')
                .set({ shown })
                .where('language', '=', language)
                .executeTakeFirst();
              if (numUpdatedRows === 0n) {
                throw new Refusal(404, 'notFound');
              }
            },
            PUBLISH,
          );
          // Everything in it comes or goes: its pages, their places in the lists, and the addresses they had.
          refreshSite?.([
            siteTags.languages,
            siteTags.translations,
            siteTags.index('page'),
            siteTags.index('doubt'),
            siteTags.redirects,
          ]);
          return reply.code(204).send();
        }),
    );

    scope.get<{ Params: { language: TranslationLanguage } }>(
      '/languages/:language/texts',
      { schema: { params: LANGUAGE_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) =>
          content(db, actor, (trx) => listShortTexts(trx, request.params.language)),
        ),
    );

    scope.put<{
      Params: { language: TranslationLanguage };
      Body: { texts: TextInput[]; published: boolean };
    }>(
      '/languages/:language/texts',
      {
        ...guarded,
        schema: {
          params: LANGUAGE_PARAMS,
          body: {
            type: 'object',
            properties: {
              texts: {
                type: 'array',
                minItems: 1,
                maxItems: MOST_TEXTS,
                items: {
                  type: 'object',
                  properties: { spanish: { ...TEXT, minLength: 1 }, text: TEXT, was: TEXT },
                  required: ['spanish', 'text', 'was'],
                  additionalProperties: false,
                },
              },
              published: { type: 'boolean' },
            },
            required: ['texts', 'published'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { texts, published } = request.body;
          await content(
            db,
            actor,
            (trx) => saveShortTexts(trx, request.params.language, texts, published),
            published ? PUBLISH : undefined,
          );
          if (published) {
            refreshSite?.([siteTags.translations]);
          }
          return reply.code(204).send();
        }),
    );
  };

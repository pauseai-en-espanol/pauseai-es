import type { FastifyInstance } from 'fastify';

import { TRANSLATION_LANGUAGES, type TranslationLanguage } from '@backoffice/domain/languages';
import { captureException } from '@sentry/node';

import type { Ask } from './ask.js';

import { getRevision, type Revision } from '../content/content.js';
import {
  contentRequests,
  type ContentRoutesOptions,
  ID_PARAMS,
  Refusal,
  refuseInvalid,
  UUID,
} from '../content/requests.js';
import { listShortTexts, type TextUnit } from '../content/short-texts.js';
import { translationJobs } from './jobs.js';
import { knownWords } from './known.js';
import {
  type ShortText,
  TEXT_FIELDS,
  type Texts,
  type Translated,
  translateShort,
  translateWhole,
  updateTranslation,
} from './translate.js';

/** What a page or a doubt says, without who signs it nor what isn't words. */
const textsOf = ({ title, description, body, doubt }: Revision): Texts => ({
  title,
  description: description ?? '',
  body,
  ...(doubt && {
    claim: doubt.claim ?? '',
    answer: doubt.answer ?? '',
    sources: doubt.sources ?? '',
    keywords: doubt.keywords ?? '',
  }),
});

const PLACES: Record<TextUnit['place'], string> = {
  menu: 'the menu',
  footer: 'the footer',
  home: 'the home page',
  notices: 'a notice above every page',
  themes: 'a theme that questions are grouped by',
  images: 'what is seen in a picture, for whoever cannot see it',
};
const whereOf = ({ place, block }: TextUnit): string =>
  block === null ? PLACES[place] : `${PLACES[place]}, in its "${block}" block`;

const LANGUAGE = { type: 'string', enum: TRANSLATION_LANGUAGES } as const;
/** As many as a language's screen has, and some. */
const MOST_TEXTS = 1000;

/**
 * «Traducir con IA» (ADR-0009): whoever writes the site's pages asks for a page, a doubt or some of the site's short
 * texts in another language, and gets the words to read, correct and save, or not. It saves nothing.
 */
export const translatingRoutes =
  ({ ask, ...options }: ContentRoutesOptions & { ask: Ask | undefined }) =>
  async (scope: FastifyInstance): Promise<void> => {
    refuseInvalid(scope);
    const { signedIn, content, guarded, found } = contentRequests(options);
    const jobs = translationJobs<{ texts: Record<string, string> } | Translated>({
      onFailure: (error) => {
        scope.log.error(error.message);
        captureException(error);
      },
    });
    const withAsk = (): Ask => {
      if (!ask) {
        throw new Refusal(503, 'noTranslator');
      }
      return ask;
    };
    const started = (id: string | undefined): { id: string } => {
      if (id === undefined) {
        throw new Refusal(429, 'tooMany');
      }
      return { id };
    };

    scope.get('/translating', async (request, reply) =>
      signedIn(request, reply, (db, actor) =>
        content(db, actor, async () => ({ available: ask !== undefined })),
      ),
    );

    scope.post<{
      Body: {
        language: TranslationLanguage;
        originalId: string;
        originalRevisionId: string;
        /** The translation there is, for what changed since its version of the original; none, all of it. */
        update?: { madeFromId: string; translation: Texts };
      };
    }>(
      '/translating/pages',
      {
        ...guarded,
        schema: {
          body: {
            type: 'object',
            properties: {
              language: LANGUAGE,
              originalId: UUID,
              originalRevisionId: UUID,
              update: {
                type: 'object',
                properties: {
                  madeFromId: UUID,
                  translation: {
                    type: 'object',
                    properties: Object.fromEntries(
                      TEXT_FIELDS.map((field) => [field, { type: 'string', maxLength: 200_000 }]),
                    ),
                    additionalProperties: false,
                  },
                },
                required: ['madeFromId', 'translation'],
                additionalProperties: false,
              },
            },
            required: ['language', 'originalId', 'originalRevisionId'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { language, originalId, originalRevisionId, update } = request.body;
          const { now, before, known } = await content(db, actor, async (trx) => {
            const item = await trx
              .selectFrom('app.content_items')
              .select('id')
              .where('id', '=', originalId)
              .where('translation_of', 'is', null)
              .where('kind', '<>', 'article')
              .executeTakeFirst();
            const version = async (id: string) =>
              textsOf(found(item && (await getRevision(trx, originalId, id))));
            return {
              now: await version(originalRevisionId),
              before: update && (await version(update.madeFromId)),
              known: await knownWords(trx, language),
            };
          });
          const asked = withAsk();
          const id = jobs.start(actor.userId, async () =>
            update && before
              ? updateTranslation(asked, {
                  language,
                  before,
                  now,
                  translation: update.translation,
                  known,
                })
              : translateWhole(asked, { language, original: now, known }),
          );
          return reply.code(202).send(started(id));
        }),
    );

    scope.post<{ Body: { language: TranslationLanguage; texts: string[] } }>(
      '/translating/texts',
      {
        ...guarded,
        schema: {
          body: {
            type: 'object',
            properties: {
              language: LANGUAGE,
              texts: {
                type: 'array',
                minItems: 1,
                maxItems: MOST_TEXTS,
                items: { type: 'string', minLength: 1, maxLength: 10_000 },
              },
            },
            required: ['language', 'texts'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { language } = request.body;
          const wanted = new Set(request.body.texts);
          const { texts, known } = await content(db, actor, async (trx) => {
            const { units } = await listShortTexts(trx, language);
            return {
              // The site's own, whatever is sent: nothing else goes to anyone from here.
              texts: units.flatMap((unit) =>
                unit.texts
                  .filter((spanish) => wanted.has(spanish))
                  .map((spanish): ShortText => ({
                    spanish,
                    where: whereOf(unit),
                    isMarkdown: unit.block === 'text',
                  })),
              ),
              known: await knownWords(trx, language),
            };
          });
          if (texts.length === 0) {
            throw new Refusal(404, 'notFound');
          }
          const asked = withAsk();
          const id = jobs.start(actor.userId, async () => ({
            texts: Object.fromEntries(await translateShort(asked, { language, texts, known })),
          }));
          return reply.code(202).send(started(id));
        }),
    );

    /** How one is going, for whoever asked for it. */
    scope.get<{ Params: { id: string } }>(
      '/translating/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, (db, actor) =>
          content(db, actor, async () => found(jobs.get(actor.userId, request.params.id))),
        ),
    );
  };

import type { FastifyInstance } from 'fastify';

import { MAX_ADDRESS } from '@backoffice/domain/addresses';
import {
  MAX_IMAGE_ALT,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_CREDIT,
  MAX_IMAGE_WIDTH,
} from '@backoffice/domain/images';
import { captureException } from '@sentry/node';

import type { ImageStore } from './image-store.js';

import { createRateLimiter } from '../rate-limit.js';
import { addPicture, altOf, creditOf } from './image-adding.js';
import {
  addImage,
  describeImage,
  imageWidth,
  listImages,
  removeImage,
  shownWith,
} from './images.js';
import {
  contentRequests,
  type ContentRoutesOptions,
  ID_PARAMS,
  Refusal,
  refuseInvalid,
  UUID,
} from './requests.js';

export interface ImageRoutesOptions extends ContentRoutesOptions {
  /** The pictures' files, on the API's volume; without it, none can be added or read (503). */
  images: ImageStore | undefined;
}

/** What a header says of `field`, URI-encoded; undefined where it isn't there. */
const saidIn = (header: string | string[] | undefined, field: string): string | undefined => {
  try {
    return typeof header === 'string' ? decodeURIComponent(header) : undefined;
  } catch {
    throw new Refusal(400, 'invalid', { field });
  }
};

/**
 * The library of the site's pictures (content spec §3), for Redacción and Publicación: added, described, and deleted
 * once nothing has them. One comes as the request's body (`application/octet-stream`, 20 MB at most), what is seen in it
 * in `X-Image-Alt` and whose it is, if it's said, in `X-Image-Credit` and `X-Image-Credit-Url` (URI-encoded), and is
 * drawn anew before anything of it is kept.
 */
export const imageRoutes =
  (options: ImageRoutesOptions) =>
  async (scope: FastifyInstance): Promise<void> => {
    const { images, refreshSite } = options;
    const { signedIn, content, guarded, found } = contentRequests(options);
    refuseInvalid(scope);

    // The picture itself, as bytes: in this scope alone.
    scope.addContentTypeParser(
      'application/octet-stream',
      { parseAs: 'buffer', bodyLimit: MAX_IMAGE_BYTES },
      (_request, body, done) => {
        done(null, body);
      },
    );

    // Per member and hour: every photo of an event at once, too few to fill the volume.
    const allowUpload = createRateLimiter({ limit: 100, windowMs: 60 * 60_000 });

    const stored = (): ImageStore => {
      if (!images) {
        throw new Refusal(503, 'unavailable');
      }
      return images;
    };

    scope.get('/images', async (request, reply) =>
      signedIn(request, reply, async (db, actor) => ({
        /** Whether there's where to keep one. */
        on: images !== undefined,
        images: await content(db, actor, (trx) => listImages(trx)),
      })),
    );

    scope.post<{ Body: Buffer }>(
      '/images',
      { ...guarded, bodyLimit: MAX_IMAGE_BYTES },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const store = stored();
          await content(db, actor, async () => undefined);
          if (!Buffer.isBuffer(request.body) || request.body.length === 0) {
            throw new Refusal(415, 'fileType');
          }
          const { headers } = request;
          const alt = saidIn(headers['x-image-alt'], 'alt');
          if (alt === undefined) {
            throw new Refusal(400, 'invalid', { field: 'alt' });
          }
          const said = {
            alt: altOf(alt),
            credit: creditOf(
              saidIn(headers['x-image-credit'], 'credit') ?? '',
              saidIn(headers['x-image-credit-url'], 'creditUrl') ?? '',
            ),
          };
          if (!allowUpload(actor.userId)) {
            throw new Refusal(429, 'limit');
          }
          return reply
            .code(201)
            .send(
              await addPicture(store, request.body, said, (image) =>
                content(db, actor, (trx) => addImage(trx, image)),
              ),
            );
        }),
    );

    scope.patch<{
      Params: { id: string };
      Body: { alt: string; credit?: { text: string; url: string } };
    }>(
      '/images/:id',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: {
              alt: { type: 'string', maxLength: 2 * MAX_IMAGE_ALT },
              // Both empty, it isn't said any more; without it, it stays as it was.
              credit: {
                type: 'object',
                properties: {
                  text: { type: 'string', maxLength: 2 * MAX_IMAGE_CREDIT },
                  url: { type: 'string', maxLength: 2 * MAX_ADDRESS },
                },
                required: ['text', 'url'],
                additionalProperties: false,
              },
            },
            required: ['alt'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { id } = request.params;
          const { alt, credit } = request.body;
          const said = {
            alt: altOf(alt),
            ...(credit === undefined ? {} : { credit: creditOf(credit.text, credit.url) }),
          };
          const shown = found(
            await content(db, actor, async (trx) =>
              (await describeImage(trx, id, said)) ? shownWith(trx, id) : undefined,
            ),
          );
          if (shown.length > 0) {
            refreshSite?.(shown);
          }
          return reply.code(204).send();
        }),
    );

    scope.delete<{ Params: { id: string } }>(
      '/images/:id',
      { schema: { params: ID_PARAMS } },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const store = stored();
          const { id } = request.params;
          if (!(await content(db, actor, (trx) => removeImage(trx, id)))) {
            throw new Refusal(404, 'notFound');
          }
          // Without its row nobody reads the files; ones that stay behind are said, for someone to delete.
          await store.remove(id).catch((error: unknown) => {
            request.log.error({ image: id }, "A deleted picture's files are still there");
            captureException(error);
          });
          return reply.code(204).send();
        }),
    );

    scope.get<{ Params: { id: string; width: number } }>(
      '/images/:id/:width',
      {
        schema: {
          params: {
            type: 'object',
            properties: {
              id: UUID,
              width: { type: 'integer', minimum: 1, maximum: MAX_IMAGE_WIDTH },
            },
            required: ['id', 'width'],
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const store = stored();
          const { id, width } = request.params;
          found(await content(db, actor, (trx) => imageWidth(trx, id)));
          const picture = found(await store.get(id, width));
          return reply
            .header('content-type', 'image/webp')
            .header('x-content-type-options', 'nosniff')
            .header('cache-control', 'private, max-age=31536000, immutable')
            .send(picture);
        }),
    );
  };

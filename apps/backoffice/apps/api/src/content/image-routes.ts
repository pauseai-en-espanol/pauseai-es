import type { FastifyInstance } from 'fastify';

import { MAX_IMAGE_ALT, MAX_IMAGE_BYTES, MAX_IMAGE_WIDTH } from '@backoffice/domain/images';
import { captureException } from '@sentry/node';
import { randomUUID } from 'node:crypto';

import type { ImageStore } from './image-store.js';

import { createRateLimiter } from '../rate-limit.js';
import { drawImage } from './image-drawing.js';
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

/** What is seen in a picture, on one line; empty for one that only decorates. */
const altOf = (said: string): string => {
  const alt = said.replaceAll(/\s+/gu, ' ').trim();
  if (alt.length > MAX_IMAGE_ALT) {
    throw new Refusal(400, 'invalid', { field: 'alt' });
  }
  return alt;
};

const saidIn = (header: string | string[] | undefined): string => {
  try {
    if (typeof header === 'string') {
      return altOf(decodeURIComponent(header));
    }
  } catch (error) {
    if (error instanceof Refusal) {
      throw error;
    }
  }
  throw new Refusal(400, 'invalid', { field: 'alt' });
};

/**
 * The library of the site's pictures (content spec §3), for Redacción and Publicación: added, described, and deleted
 * once nothing has them. One comes as the request's body (`application/octet-stream`, 20 MB at most), what is seen in it
 * in `X-Image-Alt` (URI-encoded), and is drawn anew before anything of it is kept.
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
          const alt = saidIn(request.headers['x-image-alt']);
          if (!allowUpload(actor.userId)) {
            throw new Refusal(429, 'limit');
          }
          const drawn = await drawImage(request.body);
          if (typeof drawn === 'string') {
            throw new Refusal(drawn === 'tooLarge' ? 413 : 415, drawn);
          }
          const { width, height, files } = drawn;
          const image = { id: randomUUID(), alt, width, height };
          // The files before the row: a row never names a picture that isn't there.
          await store.put(image.id, files);
          try {
            await content(db, actor, (trx) => addImage(trx, image));
          } catch (error) {
            await store.remove(image.id).catch(() => undefined);
            throw error;
          }
          return reply.code(201).send(image);
        }),
    );

    scope.patch<{ Params: { id: string }; Body: { alt: string } }>(
      '/images/:id',
      {
        schema: {
          params: ID_PARAMS,
          body: {
            type: 'object',
            properties: { alt: { type: 'string', maxLength: 2 * MAX_IMAGE_ALT } },
            required: ['alt'],
            additionalProperties: false,
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, actor) => {
          const { id } = request.params;
          const alt = altOf(request.body.alt);
          const shown = found(
            await content(db, actor, async (trx) =>
              (await describeImage(trx, id, alt)) ? shownWith(trx, id) : undefined,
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

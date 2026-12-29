import type { Actor } from '@backoffice/db/actor';
import type { Database } from '@backoffice/db/client';
import type { FastifyInstance, FastifyRequest } from 'fastify';

import { withActor } from '@backoffice/db/actor';
import { imageMarkdown, MAX_IMAGE_BYTES } from '@backoffice/domain/images';
import { captureException } from '@sentry/node';

import type { ImageStore } from '../content/image-store.js';
import type { ImageUpload, ImageUploads } from './image-uploads.js';

import { addPicture } from '../content/image-adding.js';
import { addImage } from '../content/images.js';
import { Refusal } from '../content/requests.js';
import { createRateLimiter } from '../rate-limit.js';
import { MAY_WRITE } from './tools.js';

/** What the assistant's two ways in share. */
export interface Doors {
  /** Whether an address may ask once more. */
  allowRequest: (request: FastifyRequest) => boolean;
  uploads: ImageUploads;
}

declare module 'fastify' {
  interface FastifyRequest {
    /** The picture a request brings, once its ticket has been taken (`/api/mcp/images` alone). */
    bringsImage: ImageUpload | undefined;
  }
}

/** What is wrong with a picture an assistant sent, in words it can act on. */
const UPLOAD_HELP: Readonly<Record<string, string>> = {
  fileType:
    'It is not a JPEG, PNG, WebP or AVIF image, or it is cut short. Turn a HEIC, as an iPhone takes, into a JPEG first.',
  tooLarge: 'It is too big: 20 MB at most, and no more pixels than a camera takes.',
  forbidden: "The person no longer writes the site's pages.",
  limit: 'Too many images in an hour. Try again later.',
  unavailable: 'The backoffice has nowhere to keep images.',
};

/**
 * Where an assistant sends the picture `add_image` asked an address for (ADR-0008): the file as the request's body,
 * whatever type it says it is, and a ticket in the place of a key, taken before the body is read. The ticket is in the
 * address's query, which no log keeps. The picture is drawn anew, as one a person uploads, and added to the library in that person's name, through the assistant's
 * channel. The answer has it written as a page's body does.
 */
export const imageUploadRoutes =
  (
    { app, images }: { app: Database | undefined; images?: ImageStore | undefined },
    { allowRequest, uploads }: Doors,
  ) =>
  async (scope: FastifyInstance): Promise<void> => {
    scope.decorateRequest('bringsImage', undefined);
    // Per person and hour, as in the staff app.
    const allowUpload = createRateLimiter({ limit: 100, windowMs: 60 * 60_000 });

    // The picture itself, as bytes, in this scope alone: JSON too would be a file here.
    scope.removeAllContentTypeParsers();
    scope.addContentTypeParser(
      '*',
      { parseAs: 'buffer', bodyLimit: MAX_IMAGE_BYTES },
      (_request, body, done) => {
        done(null, body);
      },
    );
    scope.setErrorHandler(async (error, request, reply) => {
      const status = (error as { statusCode?: unknown }).statusCode;
      const refusal =
        error instanceof Refusal
          ? error
          : status === 413
            ? new Refusal(413, 'tooLarge')
            : undefined;
      if (!refusal) {
        request.log.error({ code: (error as { code?: unknown }).code }, 'Assistant image failed');
        captureException(error);
        return reply.code(500).send({ error: 'internal' });
      }
      return reply
        .code(refusal.status)
        .send({ error: refusal.key, help: UPLOAD_HELP[refusal.key] });
    });

    scope.put<{ Querystring: { ticket?: unknown }; Body: Buffer | undefined }>(
      '/mcp/images',
      {
        bodyLimit: MAX_IMAGE_BYTES,
        onRequest: async (request, reply) => {
          if (request.headers.origin !== undefined) {
            return reply.code(403).send({ error: 'forbidden' });
          }
          if (!allowRequest(request)) {
            return reply.code(429).send({ error: 'limit' });
          }
          const { ticket } = request.query as { ticket?: unknown };
          request.bringsImage = typeof ticket === 'string' ? uploads.take(ticket) : undefined;
          if (request.bringsImage === undefined) {
            return reply.code(404).send({
              error: 'notFound',
              help: 'This address was used already, or is too old. Ask add_image for another.',
            });
          }
        },
      },
      async (request, reply) => {
        const { bringsImage, body } = request;
        if (!app || !images || !bringsImage) {
          throw new Refusal(503, 'unavailable');
        }
        const { userId, ...said } = bringsImage;
        const actor: Actor = { userId, aal: 2, channel: 'assistant' };
        const allowed = await withActor(app, actor, async (trx) => MAY_WRITE.execute(trx));
        if (allowed.rows[0]?.ok !== true) {
          throw new Refusal(403, 'forbidden');
        }
        if (!Buffer.isBuffer(body) || body.length === 0) {
          throw new Refusal(415, 'fileType');
        }
        if (!allowUpload(userId)) {
          throw new Refusal(429, 'limit');
        }
        const image = await addPicture(images, body, said, (added) =>
          withActor(app, actor, (trx) => addImage(trx, added)),
        );
        return reply.code(201).send({ ...image, markdown: imageMarkdown(image) });
      },
    );
  };

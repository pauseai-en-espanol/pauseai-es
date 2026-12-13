import type { Database } from '@backoffice/db/client';
import type { FastifyInstance } from 'fastify';

import { captureException } from '@sentry/node';
import { sql } from 'kysely';
import { createHash } from 'node:crypto';

import { visitorAddress } from '../auth/visitor.js';
import { FORMS_TOKEN_HEADER } from '../census/public-routes.js';
import { createRateLimiter, visitorKey } from '../rate-limit.js';
import { sameSecret } from '../shared-secret.js';

/**
 * The link at the end of an email to members (member emails spec §7), for the forms app alone, inside the cluster, on
 * its port, with the secret the two share (ADR-0002 §7): a token says no to email for the person it went to. As
 * pauseai_backoffice_public, which may only run private.unsubscribe for this. The answer is the same whether the token
 * was one or not, so none can be tried for; what is logged is whether it was, never the token.
 */

export interface UnsubscribeOptions {
  /** As pauseai_backoffice_public. */
  db: Database;
  /** The secret the forms app sends with every call. */
  token: string;
  /** Tries per visitor and 10 minutes, per API replica (the gateway limits too). */
  perVisitor?: number;
  now?: () => number;
}

/** A token as the API gives them: 32 random bytes in base64url, or the test's own. */
const TOKEN = {
  type: 'string',
  minLength: 1,
  maxLength: 100,
  pattern: '^[A-Za-z0-9_-]+$',
} as const;

export const unsubscribeRoutes =
  (options: UnsubscribeOptions | undefined) =>
  async (scope: FastifyInstance): Promise<void> => {
    if (!options) {
      scope.all('/*', async (_request, reply) => reply.code(503).send({ error: 'unavailable' }));
      scope.all('/', async (_request, reply) => reply.code(503).send({ error: 'unavailable' }));
      return;
    }
    const { db, token: secret, perVisitor = 30, now = Date.now } = options;
    const allow = createRateLimiter({ limit: perVisitor, windowMs: 10 * 60_000, now });

    scope.removeContentTypeParser('text/plain');
    scope.addHook('onRequest', async (request, reply) => {
      void reply.header('cache-control', 'no-store');
      if (!sameSecret(request.headers[FORMS_TOKEN_HEADER], secret)) {
        return reply.code(404).send({ error: 'notFound' });
      }
    });
    scope.setErrorHandler(async (error, request, reply) => {
      const { validation, statusCode } = error as { validation?: unknown; statusCode?: unknown };
      if (Array.isArray(validation) || (typeof statusCode === 'number' && statusCode < 500)) {
        return reply.code(400).send({ error: 'invalid' });
      }
      const { code } = error as { code?: unknown };
      request.log.error({ code }, 'An unsubscribe could not be recorded');
      captureException(
        new Error(
          `An unsubscribe could not be recorded: ${typeof code === 'string' ? code : 'fault'}`,
        ),
      );
      return reply.code(500).send({ error: 'unexpected' });
    });

    scope.post<{ Body: { token: string } }>(
      '/',
      {
        schema: {
          body: {
            type: 'object',
            additionalProperties: false,
            properties: { token: TOKEN },
            required: ['token'],
          },
        },
      },
      async (request, reply) => {
        const visitor = visitorKey(
          visitorAddress(
            request.headers['x-forwarded-for'] as string | undefined,
            request.socket.remoteAddress,
          ) ?? 'unknown',
        );
        if (!allow(visitor)) {
          return reply.code(429).send({ error: 'limit' });
        }
        const hash = createHash('sha256').update(request.body.token).digest('hex');
        const { rows } = await sql<{ known: boolean }>`
          SELECT private.unsubscribe(${hash}) AS known`.execute(db);
        request.log.info({ known: rows[0]?.known === true }, 'Unsubscribe');
        return { done: true };
      },
    );
  };

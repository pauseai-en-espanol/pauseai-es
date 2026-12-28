import type { Actor } from '@backoffice/db/actor';
import type { createAuthPool } from '@backoffice/db/auth-pool';
import type { Database } from '@backoffice/db/client';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { withActor } from '@backoffice/db/actor';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { captureException } from '@sentry/node';

import type { ImageStore } from '../content/image-store.js';

import { RECENT_SECOND_FACTOR } from '../auth/step-up.js';
import { visitorAddress } from '../auth/visitor.js';
import { CONTENT } from '../content/content.js';
import { createRateLimiter, visitorKey } from '../rate-limit.js';
import { createImageUploads } from './image-uploads.js';
import { addAssistantKey, keyHolder, listAssistantKeys, revokeAssistantKey } from './keys.js';
import { createAssistantServer } from './tools.js';
import { type Doors, imageUploadRoutes } from './upload-routes.js';

type AuthPool = ReturnType<typeof createAuthPool>;

export interface AssistantRoutesOptions {
  app: Database | undefined;
  /** pauseai_backoffice_auth's pool: the keys are credentials, in `auth`. Without it, every route answers 503. */
  keys: AuthPool | undefined;
  staffOrigin: string;
  /** The site's pictures' files (content/image-store.ts); without it, an assistant can't add any. */
  images?: ImageStore | undefined;
  /** Who a browser's request acts for: the signed-in staff member, at aal 2, through the web. */
  actorFor: (request: FastifyRequest) => Promise<Actor | undefined>;
}

/** Someone's own keys for their writing assistant, in Ajustes (ADR-0008): listed, added and revoked by them alone. */
const keyRoutes =
  ({ app, keys, staffOrigin, actorFor }: AssistantRoutesOptions) =>
  async (scope: FastifyInstance): Promise<void> => {
    const signedIn = async (
      request: FastifyRequest,
      reply: FastifyReply,
      run: (db: Database, pool: AuthPool, actor: Actor) => Promise<unknown>,
    ): Promise<unknown> => {
      if (!app || !keys) {
        return reply.code(503).send({ error: 'unavailable' });
      }
      const actor = await actorFor(request);
      if (!actor) {
        return reply.code(401).send({ error: 'signIn' });
      }
      if (request.method !== 'GET' && request.headers.origin !== staffOrigin) {
        return reply.code(403).send({ error: 'forbidden' });
      }
      return run(app, keys, actor);
    };

    scope.get('/assistant/keys', async (request, reply) =>
      signedIn(request, reply, async (_db, pool, actor) => ({
        keys: await listAssistantKeys(pool, actor.userId),
      })),
    );

    // A key is a way in that asks for no second factor again, so making one asks for a recent one (PLAN D23).
    scope.post<{ Body: { name: string } }>(
      '/assistant/keys',
      {
        config: RECENT_SECOND_FACTOR,
        schema: {
          body: {
            type: 'object',
            additionalProperties: false,
            required: ['name'],
            properties: { name: { type: 'string', minLength: 1, maxLength: 60, pattern: '\\S' } },
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (db, pool, actor) => {
          const allowed = await withActor(db, actor, async (trx) => CONTENT.execute(trx));
          if (allowed.rows[0]?.ok !== true) {
            return reply.code(403).send({ error: 'forbidden' });
          }
          const added = await addAssistantKey(pool, actor.userId, request.body.name.trim());
          return added
            ? reply.code(201).send(added)
            : reply.code(409).send({ error: 'tooManyKeys' });
        }),
    );

    scope.delete<{ Params: { id: string } }>(
      '/assistant/keys/:id',
      {
        schema: {
          params: {
            type: 'object',
            properties: { id: { type: 'string', format: 'uuid' } },
            required: ['id'],
          },
        },
      },
      async (request, reply) =>
        signedIn(request, reply, async (_db, pool, actor) =>
          (await revokeAssistantKey(pool, actor.userId, request.params.id))
            ? reply.code(204).send()
            : reply.code(404).send({ error: 'notFound' }),
        ),
    );
  };

/** A page's body may be 200,000 characters, up to three bytes each, written as JSON: past the 64 KB default. */
const BODY_LIMIT = 1024 * 1024;

declare module 'fastify' {
  interface FastifyRequest {
    /** Whose assistant this is, once its key has been checked (`/api/mcp` alone). */
    assistantOf: string | undefined;
  }
}

/** 240 requests a minute from an address: enough for an assistant going through every page, not to look for keys. */
const createDoors = (): Doors => {
  const allow = createRateLimiter({ limit: 240, windowMs: 60_000 });
  return {
    allowRequest: (request) =>
      allow(
        visitorKey(
          visitorAddress(request.headers['x-forwarded-for'], request.socket.remoteAddress) ?? '',
        ),
      ),
    uploads: createImageUploads(),
  };
};

/**
 * The writing assistant's way in (ADR-0008): an MCP server, over HTTP and without sessions, at `/api/mcp`. A request
 * carries its person's key and nothing else counts: a browser's is refused (it says its Origin), and a cookie is never
 * looked at. The key is checked before the body is read. Each request then acts for that person through the `assistant`
 * channel, which the database closes to everything but the pages' drafts.
 */
const mcpRoutes =
  ({ app, keys, staffOrigin, images }: AssistantRoutesOptions, { allowRequest, uploads }: Doors) =>
  async (scope: FastifyInstance): Promise<void> => {
    scope.decorateRequest('assistantOf', undefined);

    const report = (error: unknown): void => {
      const { code } = (error ?? {}) as { code?: unknown };
      scope.log.error({ code }, 'Assistant request failed');
      captureException(
        typeof code === 'string' ? new Error(`Assistant request failed: SQLSTATE ${code}`) : error,
      );
    };

    const handler = app
      ? createMcpHandler(
          ({ authInfo }) =>
            createAssistantServer({
              app,
              actor: { userId: authInfo?.clientId ?? '', aal: 2, channel: 'assistant' },
              staffOrigin,
              uploads: images && uploads,
              onError: report,
            }),
          // Plain answers (to a client of the protocol's older versions, a stream of one message) and nobody waiting on
          // an open one: nothing here changes while an assistant listens. The library's one message to its logger warns
          // that plain answers carry no progress, which these tools don't send.
          { responseMode: 'json', maxSubscriptions: 0, logger: {} },
        )
      : undefined;
    scope.addHook('onClose', async () => handler?.close());

    scope.route({
      method: ['GET', 'POST', 'DELETE'],
      url: '/mcp',
      bodyLimit: BODY_LIMIT,
      onRequest: async (request, reply) => {
        if (request.headers.origin !== undefined) {
          return reply.code(403).send({ error: 'forbidden' });
        }
        if (!handler || !keys) {
          return reply.code(503).send({ error: 'unavailable' });
        }
        if (!allowRequest(request)) {
          return reply.code(429).send({ error: 'limit' });
        }
        request.assistantOf = await keyHolder(keys, request.headers.authorization);
        if (request.assistantOf === undefined) {
          return reply.code(401).header('www-authenticate', 'Bearer').send({ error: 'invalidKey' });
        }
      },
      handler: async (request, reply) => {
        const { assistantOf } = request;
        if (!handler || assistantOf === undefined) {
          return reply.code(503).send({ error: 'unavailable' });
        }
        // Only what the protocol reads: never the key, which has done its work, nor a cookie.
        const headers = new Headers();
        for (const [name, value] of Object.entries(request.headers)) {
          if (
            typeof value === 'string' &&
            (name === 'accept' || name === 'content-type' || name.startsWith('mcp-'))
          ) {
            headers.set(name, value);
          }
        }
        const answer = await handler.fetch(
          new Request(`${staffOrigin}/api/mcp`, { method: request.method, headers }),
          {
            authInfo: { token: '', clientId: assistantOf, scopes: [] },
            ...(request.body === undefined ? {} : { parsedBody: request.body }),
          },
        );
        if (answer.status >= 500) {
          report(new Error(`The assistant's server answered ${answer.status}`));
        }
        return reply.send(answer);
      },
    });
  };

export const assistantRoutes =
  (options: AssistantRoutesOptions) =>
  async (scope: FastifyInstance): Promise<void> => {
    const doors = createDoors();
    await scope.register(keyRoutes(options));
    await scope.register(mcpRoutes(options, doors));
    await scope.register(imageUploadRoutes(options, doors));
  };

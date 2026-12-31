import type { Actor } from '@backoffice/db/actor';
import type { Database } from '@backoffice/db/client';
import type { DB } from '@backoffice/db/generated/db';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Transaction } from 'kysely';

import { withActor } from '@backoffice/db/actor';
import { captureException } from '@sentry/node';

import type { RefreshSite } from '../site/refresh.js';

import { databaseRefusal } from '../database-errors.js';
import { schemaRefusal } from '../schema-refusal.js';
import { CONTENT } from './content.js';

/** A refusal the API decides itself: its status and key, which the staff app shows in words. */
export class Refusal extends Error {
  constructor(
    readonly status: number,
    readonly key: string,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(key);
  }
}

export interface ContentRoutesOptions {
  app: Database | undefined;
  staffOrigin: string;
  actorFor: (request: FastifyRequest) => Promise<Actor | undefined>;
  /** Told what the site shows has changed (content spec §6); undefined, the site's cache runs out on its own. */
  refreshSite?: RefreshSite | undefined;
}

export const UUID = { type: 'string', format: 'uuid' } as const;
export const ID_PARAMS = { type: 'object', properties: { id: UUID }, required: ['id'] } as const;

/**
 * The refusals the content's rules raise that the API answers in their own words (migration content_site): a redirect
 * from a page's address, or to an address without one; a new page at an address that redirects. And a version with a
 * doubt's fields of what isn't one, or without them of one that is (migration doubts). And a picture deleted while a page
 * has it, or a page with one there isn't (migration content_images). And a theme removed while a doubt is under it, or an
 * older version of a doubt shown again under one that is gone (migration doubt_themes). And a second translation to a
 * language, one of what has none, one made from another text's version, and an address that isn't its language's
 * (migration translations).
 */
const contentRefusal = (error: unknown): Refusal | undefined => {
  const { code, hint, constraint } = (error ?? {}) as Record<
    'code' | 'constraint' | 'hint',
    unknown
  >;
  if (constraint === 'content_items_one_translation') {
    return new Refusal(409, 'translated');
  }
  if (constraint === 'content_items_language_path') {
    return new Refusal(400, 'languagePath');
  }
  const wrong = {
    translationOf: 'id',
    translatedFrom: 'translatedFrom',
    translatedBy: 'authorship',
  }[String(hint)];
  if (code === '23514' && wrong !== undefined) {
    return new Refusal(400, 'invalid', { field: wrong });
  }
  if (code === '23514' && (hint === 'pageThere' || hint === 'noPage' || hint === 'redirected')) {
    return new Refusal(409, hint);
  }
  if (code === '23514' && (hint === 'imageUsed' || hint === 'imageGone')) {
    return new Refusal(409, hint);
  }
  if (code === '23514' && (hint === 'themeUsed' || hint === 'themeGone')) {
    return new Refusal(409, hint);
  }
  if (code === '23514' && hint === 'doubt') {
    return new Refusal(400, 'invalid', { field: 'doubt' });
  }
  return undefined;
};

/** A revision's body may be 200,000 characters, up to three bytes each, with the other fields: past the 64 KB default. */
const CONTENT_BODY_LIMIT = 640 * 1024;

const require = async (trx: Transaction<DB>, check = CONTENT): Promise<void> => {
  if ((await check.execute(trx)).rows[0]?.ok !== true) {
    throw new Refusal(403, 'forbidden');
  }
};

/** Answers a request that isn't as its route's schema says with the field that's wrong. */
export const refuseInvalid = (scope: FastifyInstance): void => {
  scope.setErrorHandler(async (error, _request, reply) => {
    const refusal = schemaRefusal(error);
    if (!refusal) {
      throw error;
    }
    return reply.code(400).send(refusal);
  });
};

/**
 * How every route of the content's answers: who asks, from where, in whose transaction, and what is said when it can't
 * be done.
 */
export const contentRequests = ({
  app,
  staffOrigin,
  actorFor,
}: Pick<ContentRoutesOptions, 'app' | 'staffOrigin' | 'actorFor'>) => {
  const signedIn = async (
    request: FastifyRequest,
    reply: FastifyReply,
    run: (db: Database, actor: Actor) => Promise<unknown>,
  ): Promise<unknown> => {
    if (!app) {
      return reply.code(503).send({ error: 'unavailable' });
    }
    const actor = await actorFor(request);
    if (!actor) {
      return reply.code(401).send({ error: 'signIn' });
    }
    if (request.method !== 'GET' && request.headers.origin !== staffOrigin) {
      return reply.code(403).send({ error: 'forbidden' });
    }
    try {
      return await run(app, actor);
    } catch (error) {
      const known = error instanceof Refusal ? error : contentRefusal(error);
      if (known) {
        return reply.code(known.status).send({ error: known.key, ...known.extra });
      }
      const refusal = databaseRefusal(error);
      if (refusal.report) {
        const { code, routine } = (error ?? {}) as { code?: unknown; routine?: unknown };
        request.log.error(
          { code, routine, constraint: refusal.constraint },
          'Content request failed',
        );
        captureException(
          typeof code === 'string'
            ? new Error(`Content request failed: SQLSTATE ${code} in ${String(routine)}`)
            : error,
        );
      }
      return reply.code(refusal.status).send({
        error: refusal.error,
        ...(refusal.constraint === undefined ? {} : { constraint: refusal.constraint }),
      });
    }
  };

  /** Runs `run` in the actor's transaction once they're Redacción, Publicación or an admin (or `check`'s). */
  const content = <T>(
    db: Database,
    actor: Actor,
    run: (trx: Transaction<DB>) => Promise<T>,
    check = CONTENT,
  ) =>
    withActor(db, actor, async (trx) => {
      await require(trx, check);
      return run(trx);
    });

  /** Up to 640 KB: refused before it is read unless it comes through the staff app from someone signed in. */
  const guarded = {
    bodyLimit: CONTENT_BODY_LIMIT,
    onRequest: async (request: FastifyRequest, reply: FastifyReply) => {
      if (request.headers.origin !== staffOrigin) {
        return reply.code(403).send({ error: 'forbidden' });
      }
      if (!app) {
        return reply.code(503).send({ error: 'unavailable' });
      }
      if (!(await actorFor(request))) {
        return reply.code(401).send({ error: 'signIn' });
      }
    },
  };

  const found = <T>(value: T | undefined): T => {
    if (value === undefined) {
      throw new Refusal(404, 'notFound');
    }
    return value;
  };

  return { signedIn, content, guarded, found };
};

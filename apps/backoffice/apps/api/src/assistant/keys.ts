import type { createAuthPool } from '@backoffice/db/auth-pool';

import { createHash, randomBytes } from 'node:crypto';

type AuthPool = ReturnType<typeof createAuthPool>;

/** How long a key works (ADR-0008); the database refuses longer. */
export const ASSISTANT_KEY_DAYS = 90;
/** How many keys someone may have at once: one per program they use. */
export const ASSISTANT_KEYS = 5;
/** How long an expired key stays listed in Ajustes, so its person sees why their assistant stopped, before it goes. */
export const EXPIRED_KEY_DAYS = 30;

/** A key: what it is, said in its first letters, and 256 random bits, base64url. */
export const makeAssistantKey = (): string => `asistente_${randomBytes(32).toString('base64url')}`;

const KEY = /^asistente_[\w-]{43}$/u;

/** A key as the database keeps it: its SHA-256, in hex. It is random, so it needs no salt nor a slow hash. */
export const hashAssistantKey = (key: string): string =>
  createHash('sha256').update(key).digest('hex');

export interface AssistantKey {
  id: string;
  name: string;
  createdAt: string;
  expiresAt: string;
  expired: boolean;
  lastUsedAt: string | null;
}

/** Someone's keys, the newest first: never the keys themselves, which nobody can read again. */
export const listAssistantKeys = async (
  pool: AuthPool,
  userId: string,
): Promise<AssistantKey[]> => {
  const { rows } = await pool.query<{
    id: string;
    name: string;
    created_at: Date;
    expires_at: Date;
    expired: boolean;
    last_used_at: Date | null;
  }>(
    `SELECT id, name, created_at, expires_at, expires_at <= now() AS expired, last_used_at
       FROM assistant_keys
      WHERE user_id = $1 ORDER BY created_at DESC, id DESC`,
    [userId],
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    createdAt: row.created_at.toISOString(),
    expiresAt: row.expires_at.toISOString(),
    expired: row.expired,
    lastUsedAt: row.last_used_at?.toISOString() ?? null,
  }));
};

/** A new key for someone, shown this once; undefined when they already have ASSISTANT_KEYS. */
export const addAssistantKey = async (
  pool: AuthPool,
  userId: string,
  name: string,
): Promise<{ id: string; key: string; expiresAt: string } | undefined> => {
  const key = makeAssistantKey();
  const { rows } = await pool.query<{ id: string; expires_at: Date }>(
    `INSERT INTO assistant_keys (user_id, key_hash, name, expires_at)
     SELECT $1, $2, $3, now() + make_interval(days => $4)
      WHERE (SELECT count(*) FROM assistant_keys WHERE user_id = $1) < $5
     RETURNING id, expires_at`,
    [userId, hashAssistantKey(key), name, ASSISTANT_KEY_DAYS, ASSISTANT_KEYS],
  );
  const [row] = rows;
  return row && { id: row.id, key, expiresAt: row.expires_at.toISOString() };
};

/** Revokes one of someone's keys, at once and for good; false when it isn't one of theirs. */
export const revokeAssistantKey = async (
  pool: AuthPool,
  userId: string,
  id: string,
): Promise<boolean> =>
  (await pool.query('DELETE FROM assistant_keys WHERE id = $1 AND user_id = $2', [id, userId]))
    .rowCount === 1;

/**
 * Whose key a request carries (`Authorization: Bearer <key>`), while it is good, or undefined; noting its use, once a
 * minute at most. Whether that person may still write the pages is the database's to say, at each of its policies.
 */
export const keyHolder = async (
  pool: AuthPool,
  authorization: string | undefined,
): Promise<string | undefined> => {
  const key = /^Bearer +(\S+)$/iu.exec(authorization ?? '')?.[1];
  if (key === undefined || !KEY.test(key)) {
    return undefined;
  }
  const { rows } = await pool.query<{ id: string; user_id: string; stale: boolean }>(
    `SELECT id, user_id, last_used_at IS NULL OR last_used_at < now() - interval '1 minute' AS stale
       FROM assistant_keys WHERE key_hash = $1 AND expires_at > now()`,
    [hashAssistantKey(key)],
  );
  const [row] = rows;
  if (row?.stale === true) {
    await pool.query('UPDATE assistant_keys SET last_used_at = now() WHERE id = $1', [row.id]);
  }
  return row?.user_id;
};

/** Keys that expired EXPIRED_KEY_DAYS ago: they serve nothing any more. */
export const deleteExpiredAssistantKeys = async (
  pool: AuthPool,
  now: Date = new Date(),
): Promise<number> =>
  (
    await pool.query(
      'DELETE FROM assistant_keys WHERE expires_at < $1::timestamptz - make_interval(days => $2)',
      [now, EXPIRED_KEY_DAYS],
    )
  ).rowCount ?? 0;

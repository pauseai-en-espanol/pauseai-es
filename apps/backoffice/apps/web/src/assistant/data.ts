import { isNullableString, isRecord, isString, readFromApi } from '@/data';

/** One of the signed-in person's keys for a writing assistant (`GET /api/assistant/keys`): never the key itself. */
export interface AssistantKey {
  id: string;
  name: string;
  createdAt: string;
  expiresAt: string;
  expired: boolean;
  lastUsedAt: string | null;
}

const parseKey = (value: unknown): AssistantKey | undefined =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.name) &&
  isString(value.createdAt) &&
  isString(value.expiresAt) &&
  typeof value.expired === 'boolean' &&
  isNullableString(value.lastUsedAt)
    ? {
        id: value.id,
        name: value.name,
        createdAt: value.createdAt,
        expiresAt: value.expiresAt,
        expired: value.expired,
        lastUsedAt: value.lastUsedAt,
      }
    : undefined;

export const parseAssistantKeys = (body: unknown): AssistantKey[] | undefined => {
  if (!isRecord(body) || !Array.isArray(body.keys)) {
    return undefined;
  }
  const keys = body.keys.map(parseKey);
  return keys.every((key) => key !== undefined) ? keys : undefined;
};

/** The signed-in person's keys (ADR-0008). */
export const getAssistantKeys = () => readFromApi('/api/assistant/keys', parseAssistantKeys);

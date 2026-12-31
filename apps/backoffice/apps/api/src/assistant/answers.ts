import type { DB } from '@backoffice/db/generated/db';
import type { CallToolResult } from '@modelcontextprotocol/server';
import type { Transaction } from 'kysely';

/** Something the assistant can put right, or tell its person: words for the model, never the database's own. */
export class ToolRefusal extends Error {}

/** Runs a tool in its person's transaction, once they may write the pages; a refusal is its answer. */
export type Act = (
  run: (trx: Transaction<DB>) => Promise<CallToolResult>,
) => Promise<CallToolResult>;

export const text = (...parts: string[]): CallToolResult => ({
  content: parts.map((part) => ({ type: 'text' as const, text: part })),
});

export const data = (value: unknown): string => JSON.stringify(value, null, 2);

/** What the site shows of something in versions, in the words the tools' descriptions use. */
export const onTheSite = (published: boolean, publishedIsDraft: boolean): string => {
  if (!published) {
    return 'not shown';
  }
  return publishedIsDraft ? 'shows the draft' : 'shows an earlier version';
};

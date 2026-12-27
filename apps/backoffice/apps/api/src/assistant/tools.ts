import type { Actor } from '@backoffice/db/actor';
import type { Database } from '@backoffice/db/client';
import type { DB } from '@backoffice/db/generated/db';
import type { Transaction } from 'kysely';

import { withActor } from '@backoffice/db/actor';
import { type ContentProblem, contentProblems } from '@backoffice/domain/content';
import { type CallToolResult, McpServer } from '@modelcontextprotocol/server';
import { sql } from 'kysely';
import { z } from 'zod';

import {
  CONTENT_PATH,
  type ContentItem,
  createContent,
  getContent,
  listContent,
  saveRevision,
} from '../content/content.js';
import { databaseRefusal } from '../database-errors.js';
import { WRITING_GUIDE } from './guide.js';

/**
 * The writing assistant's tools (ADR-0008): the site's pages listed, one read, and a draft saved. Each runs in its
 * person's transaction through the `assistant` channel, so what they may do is the database's policies': nothing here
 * publishes, moves or withdraws, and nothing here says who anyone is.
 */

/** Something the assistant can put right, or tell its person: words for the model, never the database's own. */
class ToolRefusal extends Error {}

const MAY_WRITE = sql<{
  ok: boolean;
}>`SELECT private.assistant_can('redaccion', 'publicacion') AS ok`;

const NOT_ALLOWED =
  "This key's owner no longer writes the site's pages. They need the Redacción or Publicación role in the backoffice.";

const text = (...parts: string[]): CallToolResult => ({
  content: parts.map((part) => ({ type: 'text' as const, text: part })),
});

const data = (value: unknown): string => JSON.stringify(value, null, 2);

const describeProblem = (problem: ContentProblem): string => {
  switch (problem.kind) {
    case 'html':
      return 'HTML is not allowed: write it in Markdown, or leave it out';
    case 'image':
      return "images can't be added yet: leave it out and tell the person";
    case 'unknownBlock':
      return `there is no block called "${problem.name}": use only the ones in this server's instructions`;
    case 'blockForm':
      return (
        `the block "${problem.name}" is written the wrong way: "recuadro" and "cita" open with ::: and close with ` +
        ':::, and the others are a single line that starts with ::'
      );
    case 'blockAttribute':
      return `the block "${problem.name}" has a wrong or missing "${problem.attribute}"`;
  }
};

/** A body's problems, a line each, for the assistant to put right. */
export const describeProblems = (problems: readonly ContentProblem[]): string =>
  problems.map((problem) => `- Line ${problem.line}: ${describeProblem(problem)}.`).join('\n');

/** What the site shows of a page, in the words the tools' descriptions use. */
const onTheSite = (published: boolean, publishedIsDraft: boolean): string => {
  if (!published) {
    return 'not shown';
  }
  return publishedIsDraft ? 'shows the draft' : 'shows an earlier version';
};

const idAt = async (trx: Transaction<DB>, path: string): Promise<string | undefined> =>
  (
    await trx
      .selectFrom('app.content_items')
      .select('id')
      .where('path', '=', path)
      .executeTakeFirst()
  )?.id;

const pageAt = async (trx: Transaction<DB>, path: string): Promise<ContentItem | undefined> => {
  const id = await idAt(trx, path);
  return id === undefined ? undefined : getContent(trx, id);
};

const PATH = z
  .string()
  .max(200)
  .regex(new RegExp(CONTENT_PATH, 'u'))
  .describe(
    'The page’s address on the site, as list_pages gives it: "/pausa", "/riesgos/empleo". Lower case letters without ' +
      'accents, digits and single hyphens, with no slash at the end.',
  );

export interface AssistantServerOptions {
  app: Database;
  actor: Actor;
  staffOrigin: string;
  /** Told about a failure that is ours, not the assistant's to put right. */
  onError: (error: unknown) => void;
}

/** The MCP server one request is answered by, acting for one person. */
export const createAssistantServer = ({
  app,
  actor,
  staffOrigin,
  onError,
}: AssistantServerOptions): McpServer => {
  const server = new McpServer(
    { name: 'site-pages', version: '1.0.0' },
    { instructions: WRITING_GUIDE, capabilities: { tools: { listChanged: false } } },
  );

  /** Runs `run` in the person's transaction once they may write the pages; a refusal is the tool's answer. */
  const act = async (
    run: (trx: Transaction<DB>) => Promise<CallToolResult>,
  ): Promise<CallToolResult> => {
    const refuse = (message: string): CallToolResult => ({ ...text(message), isError: true });
    try {
      return await withActor(app, actor, async (trx) => {
        if ((await MAY_WRITE.execute(trx)).rows[0]?.ok !== true) {
          throw new ToolRefusal(NOT_ALLOWED);
        }
        return run(trx);
      });
    } catch (error) {
      if (error instanceof ToolRefusal) {
        return refuse(error.message);
      }
      const { hint } = (error ?? {}) as { hint?: unknown };
      if (hint === 'redirected') {
        return refuse(
          'That address already redirects to another page. Choose another one, or ask the person to have the redirect ' +
            'removed in the backoffice first.',
        );
      }
      const refusal = databaseRefusal(error);
      if (refusal.error === 'taken') {
        return refuse('Something else is already at that address. Choose another one.');
      }
      onError(error);
      return refuse('The backoffice could not do it. Nothing was saved. Try again in a moment.');
    }
  };

  server.registerTool(
    'list_pages',
    {
      description:
        'Lists every page of the site, drafts included: its path, its draft’s title, when that was saved, and what ' +
        'visitors see of it ("not shown", "shows the draft" or "shows an earlier version"). Call it first, to see what ' +
        'exists before you write, link to or change a page.',
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () =>
      act(async (trx) => {
        const pages = await listContent(trx);
        return text(
          data(
            pages
              .map((page) => ({
                path: page.path,
                title: page.title,
                draft_saved_at: page.savedAt,
                on_the_site: onTheSite(page.published, page.publishedIsDraft),
              }))
              .sort((a, b) => a.path.localeCompare(b.path)),
          ),
        );
      }),
  );

  server.registerTool(
    'read_page',
    {
      description:
        'Reads a page’s draft, which is its latest version: its title, description and draft_revision, and then its ' +
        'whole body in Markdown. Call it before you change a page, even one you have just saved: save_draft needs the ' +
        'draft_revision it returns, and replaces the whole body.',
      inputSchema: z.object({ path: PATH }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ path }) =>
      act(async (trx) => {
        const page = await pageAt(trx, path);
        if (!page) {
          throw new ToolRefusal(
            `There is no page at ${path}. list_pages shows the ones there are.`,
          );
        }
        const { draft, publishedRevisionId } = page;
        return text(
          data({
            path: page.path,
            title: draft.title,
            description: draft.description,
            draft_revision: draft.id,
            draft_saved_at: draft.savedAt,
            on_the_site: onTheSite(publishedRevisionId !== null, publishedRevisionId === draft.id),
          }),
          draft.body,
        );
      }),
  );

  server.registerTool(
    'save_draft',
    {
      description:
        'Saves a page’s next draft: a new page, or a new version of one that exists. Visitors don’t see it until a ' +
        'person publishes it. It replaces the title, the description and the whole body, so send the page complete, ' +
        'with what doesn’t change too. Returns the address where the person reads and publishes it: give it to them. ' +
        'If the body has something the site can’t show, nothing is saved and the answer says what to fix, line by line.',
      inputSchema: z.object({
        path: PATH,
        title: z
          .string()
          .trim()
          .min(1)
          .max(200)
          .describe('The page’s title, shown above the body. Sentence case.'),
        description: z
          .string()
          .trim()
          .max(300)
          .describe(
            'One or two sentences on what the page says, for search engines and the cards shown when it is shared: 300 ' +
              'characters at most, best under 160. It doesn’t appear on the page.',
          ),
        body: z
          .string()
          .max(200_000)
          .describe('The whole body, in Markdown with the site’s blocks, without the title.'),
        base_revision: z
          .uuid()
          .nullable()
          .describe(
            'The draft_revision read_page gave you for this page, so nobody’s later changes are lost. null only for a ' +
              'new page, at a path that has none.',
          ),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({ path, title, description, body, base_revision: base }) =>
      act(async (trx) => {
        const problems = contentProblems(body);
        if (problems.length > 0) {
          throw new ToolRefusal(
            `Nothing was saved. Fix this and save again:\n${describeProblems(problems)}`,
          );
        }
        const revision = {
          title,
          description: description === '' ? null : description,
          body,
          happenedOn: null,
          byline: null,
        };
        const saved = (id: string, revisionId: string) =>
          text(
            data({
              saved: true,
              draft_revision: revisionId,
              review_at: `${staffOrigin}/contenido/${id}`,
            }),
          );

        const page = await pageAt(trx, path);
        if (!page) {
          if (base !== null) {
            throw new ToolRefusal(
              `Nothing was saved: there is no page at ${path}. To add it, send base_revision as null.`,
            );
          }
          const created = await createContent(trx, 'page', path, revision);
          return saved(created.id, created.revisionId);
        }
        if (base !== page.draft.id) {
          throw new ToolRefusal(
            base === null
              ? `Nothing was saved: there is already a page at ${path}. Read it with read_page before changing it.`
              : `Nothing was saved: ${path} has a newer draft than the one you read. Read it again with read_page and ` +
                  'apply your changes to it.',
          );
        }
        if (page.draft.byline !== null) {
          throw new ToolRefusal(
            'Nothing was saved: this page is signed, and a draft from here would lose the byline. Give the person your ' +
              'text so they save it in the backoffice.',
          );
        }
        const revisionId = await saveRevision(trx, page.id, revision);
        if (revisionId === undefined) {
          throw new ToolRefusal(`Nothing was saved: there is no page at ${path}.`);
        }
        return saved(page.id, revisionId);
      }),
  );

  return server;
};

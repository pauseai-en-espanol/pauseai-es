import type { Actor } from '@backoffice/db/actor';
import type { Database } from '@backoffice/db/client';
import type { DB } from '@backoffice/db/generated/db';
import type { Transaction } from 'kysely';

import { withActor } from '@backoffice/db/actor';
import { MAX_ADDRESS } from '@backoffice/domain/addresses';
import {
  type Authorship,
  byAssistant,
  NOT_SAID,
  WRITTEN_BY,
  type WrittenBy,
} from '@backoffice/domain/authorship';
import { contentProblems, sectionsOf } from '@backoffice/domain/content';
import { creditFrom, MAX_IMAGE_ALT, MAX_IMAGE_CREDIT } from '@backoffice/domain/images';
import { languageOf, ORIGINAL_LANGUAGE } from '@backoffice/domain/languages';
import { type LinkProblem, linkProblems, lostSections } from '@backoffice/domain/links';
import { type PageTexts, type Section, textProblems } from '@backoffice/domain/section-pages';
import { type CallToolResult, McpServer } from '@modelcontextprotocol/server';
import { sql } from 'kysely';
import { z } from 'zod';

import type { ImageUploads } from './image-uploads.js';

import {
  CONTENT_PATH,
  type ContentItem,
  createContent,
  getContent,
  listContent,
  listLinks,
  type RevisionToSave,
  saveRevision,
} from '../content/content.js';
import { altOf } from '../content/image-adding.js';
import { imagesToUse } from '../content/images.js';
import { listSections } from '../content/sections.js';
import { databaseRefusal } from '../database-errors.js';
import { type Act, data, onTheSite, text, ToolRefusal } from './answers.js';
import { registerDocumentTools } from './document-tools.js';
import { WRITING_GUIDE } from './guide.js';
import { UPLOAD_MINUTES } from './image-uploads.js';
import { describeProblems } from './problems.js';
import { registerTranslationTools } from './translation-tools.js';

/**
 * The writing assistant's tools (ADR-0008): the site's pages listed, one read, and a draft of one saved; and the
 * pictures there are, to put in one, and another added; in document-tools.ts, the home page and the menu; and, in
 * translation-tools.ts, all of it in the site's other languages.
 * Each runs in its person's transaction through the `assistant` channel, so what they may do is the database's
 * policies': nothing here publishes, moves or withdraws, and nothing here says who anyone is.
 */

export const MAY_WRITE = sql<{
  ok: boolean;
}>`SELECT private.assistant_can('redaccion', 'publicacion') AS ok`;

const NOT_ALLOWED =
  "This key's owner no longer writes the site's pages. They need the Redacción or Publicación role in the backoffice.";

const describeLink = ({ kind, path, anchor }: LinkProblem): string => {
  const link = anchor === null ? path : `${path}#${anchor}`;
  switch (kind) {
    case 'noPage':
      return `${link}: list_pages has no page at ${path}`;
    case 'noSection':
      return `${link}: ${path} has no heading with that address; read_page gives the ones it has`;
    case 'notShown':
      return `${link}: visitors don't see what it leads to yet, so it has to be published first`;
  }
};

/** What to look at in the links of what was just saved, and in those that led to a heading it no longer has. */
const linksToCheck = async (trx: Transaction<DB>, path: string): Promise<string[]> => {
  const site = await listLinks(trx);
  const page = site.pages.find((one) => one.path === path);
  return page === undefined
    ? []
    : [
        ...linkProblems(page, site).map(describeLink),
        ...lostSections(page, site).map(
          ({ anchor, from }) => `${from.path} links to ${path}#${anchor}, which is not here now`,
        ),
      ];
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

/** What a page says besides its body, as save_draft takes it: what it has of it. */
const textsIn = (page: PageTexts & { theme: string | null }) =>
  Object.fromEntries(
    (['theme', 'claim', 'answer', 'sources', 'keywords'] as const).flatMap((field) =>
      page[field] === null ? [] : [[field, page[field]]],
    ),
  );

/** The section the page at `path` is in, or goes in: the page its address hangs from, where that one shows those under it. */
const sectionFor = async (trx: Transaction<DB>, path: string): Promise<Section | undefined> => {
  const above = path.slice(0, path.lastIndexOf('/'));
  return (await listSections(trx)).find((one) => one.path === above);
};

/** The theme so called of the page's section. */
const themeCalled = (section: Section | undefined, path: string, name: string): string => {
  const theme = section?.themes.find((one) => one.name.toLowerCase() === name.toLowerCase());
  if (!theme) {
    const themes = (section?.themes ?? []).map((one) => `"${one.name}"`).join(', ');
    throw new ToolRefusal(
      section === undefined
        ? `Nothing was saved: ${path} is in no section, so it has no theme. Leave "theme" out.`
        : `Nothing was saved: ${section.path} has no theme "${name}". ${themes === '' ? 'It has none yet' : `It has ${themes}`}. ` +
            'If none fits, tell the person: they add one where they edit that page.',
    );
  }
  return theme.id;
};

const PATH = z
  .string()
  .max(200)
  .regex(new RegExp(CONTENT_PATH, 'u'))
  .describe(
    'The page’s address on the site, as list_pages gives it: "/pausa", "/riesgos/empleo". Lower case letters without ' +
      'accents, digits and single hyphens, with no slash at the end. Never /buscar, which is the site’s search.',
  );

const PERCENTAGE = z.number().int().min(0).max(100).default(50);

const BASE = z
  .uuid()
  .nullable()
  .describe(
    'The draft_revision read_page gave you for this address, so nobody’s later changes are lost. null only for ' +
      'something new, at a path that has nothing.',
  );

/** How the text was made, as save_draft takes it (content spec §3e). */
const MADE = {
  written_by: z
    .enum(WRITTEN_BY)
    .optional()
    .describe(
      'How the text was written, which the site shows with it: "ai" for one you wrote; "people_with_ai" for one people ' +
        'wrote that you corrected, shortened or put in order. Leave it out to keep what the page says, as far as you can ' +
        'say it: that people wrote it alone ("people"), or read through what you wrote ("ai_reviewed"), only a person ' +
        'says, in the backoffice. In a translation of yours it’s how the original was written, any of the four. A new ' +
        'page that doesn’t say is "ai".',
    ),
  translated_by: z
    .literal('ai')
    .nullable()
    .optional()
    .describe(
      '"ai" when the text is a translation you made, from any language; null when it isn’t a translation. Leave it out ' +
        'to keep what the page says.',
    ),
};

/** How what is saved after `before` was made: as told or as it was, and never more than the assistant may say. */
const madeAfter = (
  before: { authorship: Authorship } | undefined,
  written: WrittenBy | undefined,
  translated: 'ai' | null | undefined,
): Authorship => {
  const was = before?.authorship ?? { ...NOT_SAID, written: 'ai' };
  return byAssistant({
    written: written ?? was.written,
    translated: translated === undefined ? was.translated : translated,
  });
};

const madeTexts = ({ written, translated }: Authorship) => ({
  written_by: written,
  translated_by: translated,
});

export interface AssistantServerOptions {
  app: Database;
  actor: Actor;
  staffOrigin: string;
  /** Where a picture is sent (image-uploads.ts); undefined where there's nowhere to keep one. */
  uploads: ImageUploads | undefined;
  /** Told about a failure that is ours, not the assistant's to put right. */
  onError: (error: unknown) => void;
}

/** The MCP server one request is answered by, acting for one person. */
export const createAssistantServer = ({
  app,
  actor,
  staffOrigin,
  uploads,
  onError,
}: AssistantServerOptions): McpServer => {
  const server = new McpServer(
    { name: 'site-pages', version: '1.0.0' },
    { instructions: WRITING_GUIDE, capabilities: { tools: { listChanged: false } } },
  );

  /** Runs `run` in the person's transaction once they may write the pages; a refusal is the tool's answer. */
  const act: Act = async (run) => {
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
      const { hint, constraint } = (error ?? {}) as { hint?: unknown; constraint?: unknown };
      if (hint === 'redirected') {
        return refuse(
          'That address already redirects to another page. Choose another one, or ask the person to have the redirect ' +
            'removed in the backoffice first.',
        );
      }
      if (hint === 'imageGone') {
        return refuse(
          'Nothing was saved: it has an image that isn’t in the library. Use only the ones list_images shows.',
        );
      }
      if (constraint === 'content_revisions_theme_id_check') {
        return refuse(
          'Nothing was saved: its theme is gone. list_pages gives the ones its section has.',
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

  /**
   * Saves the next version of the page at `path`, once nobody saved another since: what `write` makes of the one before,
   * if there is one.
   */
  const save = async (
    trx: Transaction<DB>,
    path: string,
    section: Section | undefined,
    base: string | null,
    write: (before: ContentItem['draft'] | undefined) => RevisionToSave,
  ): Promise<CallToolResult> => {
    const saved = async (id: string, revisionId: string, next: RevisionToSave) => {
      const links = await linksToCheck(trx, path);
      return text(
        data({
          saved: true,
          draft_revision: revisionId,
          ...madeTexts(next.authorship ?? NOT_SAID),
          review_at: `${staffOrigin}/contenido/${id}`,
          ...(links.length === 0 ? {} : { links_to_check: links }),
          ...(section?.view === 'questions' && next.answer === null
            ? {
                to_complete: `${section.path} shows its pages as questions: it needs its "answer".`,
              }
            : {}),
        }),
      );
    };
    if (languageOf(path) !== ORIGINAL_LANGUAGE) {
      throw new ToolRefusal(
        `Nothing was saved: ${path} is an address for a translation. Save it with save_translation, by the address of ` +
          'the page in Spanish.',
      );
    }
    const page = await pageAt(trx, path);
    if (!page) {
      if (base !== null) {
        throw new ToolRefusal(
          `Nothing was saved: there is no page at ${path}. To add it, send base_revision as null.`,
        );
      }
      const first = write(undefined);
      const created = await createContent(trx, path, first);
      return saved(created.id, created.revisionId, first);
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
    const next = write(page.draft);
    const revisionId = await saveRevision(trx, page.id, next);
    if (revisionId === undefined) {
      throw new ToolRefusal(`Nothing was saved: there is no page at ${path}.`);
    }
    return saved(page.id, revisionId, next);
  };

  server.registerTool(
    'list_pages',
    {
      description:
        'Lists every page of the site, drafts included: its path, its draft’s title, when that was saved, and what ' +
        'visitors see of it ("not shown", "shows the draft" or "shows an earlier version"). Call it first, to see what ' +
        'exists before you write, link to or change a page. One that shows those right under its path is a section: ' +
        '"shows_its_pages_as" says "cards" or "questions", and "themes", where it has them, those its pages go under; ' +
        'a page under one has it in "theme". "translations" has what a page is ' +
        'translated to, each at its own address, and whether it says what the Spanish says now; read_translation reads it.',
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () =>
      act(async (trx) => {
        const every = await listContent(trx);
        const pages = every.filter((one) => one.translationOf === null);
        const translationsOf = (id: string) =>
          every
            .filter((one) => one.translationOf === id)
            .map(({ language, path, published, publishedIsDraft, isBehind }) => ({
              language,
              address: path,
              on_the_site: onTheSite(published, publishedIsDraft),
              up_to_date: !isBehind,
            }));
        const sections = new Map((await listSections(trx)).map((one) => [one.id, one]));
        const sectionAt = (id: string) => {
          const { view, themes = [] } = sections.get(id) ?? {};
          return {
            ...(view && { shows_its_pages_as: view }),
            ...(themes.length > 0 && { themes: themes.map(({ name }) => name) }),
          };
        };
        return text(
          data(
            pages
              .map((page) => ({
                path: page.path,
                title: page.title,
                ...(page.theme === null ? {} : { theme: page.theme }),
                ...sectionAt(page.id),
                draft_saved_at: page.savedAt,
                on_the_site: onTheSite(page.published, page.publishedIsDraft),
                translations: translationsOf(page.id),
              }))
              .sort((a, b) => a.path.localeCompare(b.path)),
          ),
        );
      }),
  );

  server.registerTool(
    'list_images',
    {
      description:
        'Lists the images of the site’s library, the last added first: the id that puts each in a page, what is seen in ' +
        'it ("alt", empty for one that only decorates), how big it is, and whether the library says whose it is ' +
        '("credited"), which the site then shows beside it. add_image adds another.',
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => act(async (trx) => text(data(await imagesToUse(trx)))),
  );

  server.registerTool(
    'add_image',
    {
      description:
        'Adds an image to the site’s library, from a file: a JPEG, PNG, WebP or AVIF (a HEIC, as an iPhone ' +
        'takes, made a JPEG first), 20 MB at most. It answers with an address that takes that one file, once and within ' +
        `${UPLOAD_MINUTES} minutes, and the command that sends it; what that answers has the image as a page’s body is ` +
        'to have it, for save_draft. Call it once for each image, after list_images, since it may be there already, and ' +
        'after looking at the file, to say what is seen in it. Only an image the person gave you or chose: they answer ' +
        'for its licence, and for whoever is in it. You can’t change or delete one once it’s there: a person does.',
      inputSchema: z.object({
        alt: z
          .string()
          .max(MAX_IMAGE_ALT)
          .describe(
            'What is seen in it, in Spanish and in one sentence, for whoever can’t see it: "Tres personas con carteles ' +
              'en una plaza". Not what it means, nor anyone’s name. Empty only for one that merely decorates.',
          ),
        credit: z
          .string()
          .max(MAX_IMAGE_CREDIT)
          .optional()
          .describe(
            'Whose it is, and its licence if it has one, as it’s to be read beside it wherever the site shows it: ' +
              '"Foto: Nombre y apellidos". As the person tells you: if they haven’t, ask them, and never guess.',
          ),
        credit_url: z
          .string()
          .max(MAX_ADDRESS)
          .optional()
          .describe(
            'Where to find whoever it’s by, or its licence: an https address. Only with credit.',
          ),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({ alt, credit: whose = '', credit_url: whoseUrl = '' }) =>
      act(async () => {
        const credit = creditFrom(whose, whoseUrl);
        if (typeof credit === 'string') {
          throw new ToolRefusal(
            'credit_url is an https address, whole, and goes with credit, whose words it’s put under.',
          );
        }
        if (!uploads) {
          throw new ToolRefusal('The backoffice has nowhere to keep images. Tell the person.');
        }
        const ticket = uploads.open({
          userId: actor.userId,
          alt: altOf(alt),
          credit,
        });
        const url = `${staffOrigin}/api/mcp/images?ticket=${ticket}`;
        return text(
          data({
            upload_url: url,
            method: 'PUT',
            minutes: UPLOAD_MINUTES,
            command: `curl -sS --upload-file 'FILE' '${url}'`,
          }),
        );
      }),
  );

  server.registerTool(
    'read_page',
    {
      description:
        'Reads a page’s draft, which is its latest version: its title, description, cover, how it was made and ' +
        'draft_revision, and then its whole body in Markdown. Call it before you change a page, even one you have just saved: save_draft needs the ' +
        'draft_revision it returns, and replaces the whole body. "headings" has the address of each heading, to link to ' +
        'it from any page. It has its theme, claim, short answer, sources and search words too, those it has.',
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
        const sections = sectionsOf(draft.body);
        return text(
          data({
            path: page.path,
            title: draft.title,
            description: draft.description,
            description_shown: draft.descriptionShown,
            findable: draft.findable,
            ...textsIn(draft),
            cover: draft.cover && {
              image: draft.cover.id,
              across: draft.cover.x,
              down: draft.cover.y,
            },
            ...madeTexts(draft.authorship),
            draft_revision: draft.id,
            draft_saved_at: draft.savedAt,
            on_the_site: onTheSite(publishedRevisionId !== null, publishedRevisionId === draft.id),
            ...(sections.length === 0
              ? {}
              : { headings: sections.map(({ anchor }) => `${page.path}#${anchor}`) }),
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
        'with what doesn’t change too; what it says of the rest, left out, stays as it is. In a section that shows its ' +
        'pages as questions, the title is the question, and its "answer" opens under it. Returns the address where the person reads and publishes it: give it to them; and ' +
        'in "links_to_check" the links that don’t lead where they say. ' +
        'If the body has something the site can’t show, nothing is saved and the answer says what to fix, line by line.',
      inputSchema: z.object({
        path: PATH,
        title: z
          .string()
          .trim()
          .min(1)
          .max(200)
          .describe(
            'The page’s title, shown above the body, in sentence case; the question, where its section shows them as ' +
              'such: "¿Bastaría con desenchufarla?".',
          ),
        description: z
          .string()
          .trim()
          .max(300)
          .describe(
            'One or two sentences on what the page says, shown under its title, by search engines and on the cards when it ' +
              'is shared: 300 characters at most, best under 160. Empty for none: its short answer, if it has one, ' +
              'does for it then.',
          ),
        body: z
          .string()
          .max(200_000)
          .describe(
            'The whole body, in Markdown with the site’s blocks, without the title. What follows the short answer, in a ' +
              'page that has one, and empty if that says it all.',
          ),
        claim: z
          .string()
          .trim()
          .max(200)
          .optional()
          .describe(
            'How what the page answers is usually said, without quotation marks. Empty for none.',
          ),
        answer: z
          .string()
          .trim()
          .max(3000)
          .optional()
          .describe(
            'What the page answers, in short: about 100 words, in Markdown without blocks or headings. Empty for none.',
          ),
        sources: z
          .string()
          .trim()
          .max(5000)
          .optional()
          .describe(
            'Where it comes from, in Markdown without blocks: a list of links, each with who published it and when, and ' +
              'the credit of any text it adapts. Empty for none.',
          ),
        keywords: z
          .string()
          .trim()
          .max(300)
          .optional()
          .describe(
            'Words people would look for it with that are nowhere else in it, with spaces between. Empty for none.',
          ),
        theme: z
          .string()
          .trim()
          .max(60)
          .optional()
          .describe(
            'One of its section’s "themes", which list_pages gives. Empty for none. You can’t add one: a person does, in ' +
              'the backoffice.',
          ),
        description_shown: z
          .boolean()
          .optional()
          .describe(
            'Whether the description is under the title too, or for search engines and cards alone. Leave it out to keep ' +
              'it as it is; a new page has it there.',
          ),
        cover: z
          .object({
            image: z.uuid().describe('Its id, as list_images gives it.'),
            across: PERCENTAGE.describe(
              'Which part of it stays in sight when its sides are cropped: 0 its left, 100 its right.',
            ),
            down: PERCENTAGE.describe(
              'Which part of it stays in sight when its top and foot are cropped: 0 its top, 100 its foot.',
            ),
          })
          .nullable()
          .optional()
          .describe(
            'The image on the cards that lead to the page and on the one shown when it’s shared, where it may lose its ' +
              'sides or its top and foot: best one twice as wide as it’s tall, or nearly, without words in it. Leave it ' +
              'out to keep the one it has; null for none.',
          ),
        ...MADE,
        base_revision: BASE,
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({
      path,
      title,
      description,
      description_shown,
      cover,
      body,
      claim,
      answer,
      sources,
      keywords,
      theme,
      written_by,
      translated_by,
      base_revision: base,
    }) =>
      act(async (trx) => {
        const inBody = contentProblems(body);
        const wrong = Object.entries({
          ...textProblems({ answer: answer ?? null, sources: sources ?? null }),
          ...(inBody.length > 0 ? { body: inBody } : {}),
        });
        if (wrong.length > 0) {
          throw new ToolRefusal(
            `Nothing was saved. Fix this and save again:\n${wrong
              .map(([field, problems]) => `In ${field}:\n${describeProblems(problems)}`)
              .join('\n')}`,
          );
        }
        const section = await sectionFor(trx, path);
        const themeId = theme ? themeCalled(section, path, theme) : null;
        // What it doesn't say stays as it was; a theme, while it's its section's.
        const kept = (now: string | undefined, was: string | null | undefined): string | null =>
          now === undefined ? (was ?? null) : now === '' ? null : now;
        return save(trx, path, section, base, (before) => ({
          title,
          description: description === '' ? null : description,
          descriptionShown: description_shown ?? before?.descriptionShown ?? true,
          findable: before?.findable ?? true,
          body,
          happenedOn: null,
          byline: null,
          cover: cover && { id: cover.image, x: cover.across, y: cover.down },
          authorship: madeAfter(before, written_by, translated_by),
          claim: kept(claim, before?.claim),
          answer: kept(answer, before?.answer),
          sources: kept(sources, before?.sources),
          keywords: kept(keywords, before?.keywords),
          themeId:
            theme === undefined
              ? (section?.themes.find(({ id }) => id === before?.themeId)?.id ?? null)
              : themeId,
        }));
      }),
  );

  registerDocumentTools(server, act, staffOrigin);
  registerTranslationTools(server, act, staffOrigin);
  return server;
};

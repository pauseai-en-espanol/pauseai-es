import type { DB } from '@backoffice/db/generated/db';
import type { McpServer } from '@modelcontextprotocol/server';
import type { Transaction } from 'kysely';

import { feedsOf, HOME_LIMITS, homeProblems, type SiteHome } from '@backoffice/domain/home';
import {
  NAVIGATION_LIMITS,
  navigationProblems,
  type SiteNavigation,
} from '@backoffice/domain/navigation';
import { z } from 'zod';

import type { Versions } from '../content/versions.js';

import { listOriginals } from '../content/content.js';
import { home } from '../content/home.js';
import { navigation } from '../content/surroundings.js';
import { type Act, data, onTheSite, text, ToolRefusal } from './answers.js';

/**
 * The writing assistant's tools for the home page and the menu with the footer (ADR-0008, amended 2026-12-31): each one
 * document, read whole and saved whole as its next draft. They name the site's pages by their addresses, as the pages'
 * own tools do, where the document has their ids. Nothing here publishes, and the database's policies say so too.
 */

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;

/** The document with each link's page (`page`) as `named` gives it. */
const withPages = (value: unknown, named: (page: string) => string): unknown => {
  if (Array.isArray(value)) {
    return value.map((one) => withPages(one, named));
  }
  if (typeof value !== 'object' || value === null) {
    return value;
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, one]) => [
      key,
      key === 'page' && typeof one === 'string' ? named(one) : withPages(one, named),
    ]),
  );
};

/** Every page the document's links name. */
const pagesIn = (document: unknown): Set<string> => {
  const pages = new Set<string>();
  withPages(document, (page) => {
    pages.add(page);
    return page;
  });
  return pages;
};

/** What is wrong with a part of the document, for the assistant to put right. */
const PROBLEMS = {
  shape:
    'isn’t as it has to be: a field is missing, isn’t one there is, or has a value it can’t have',
  required: 'can’t be empty',
  label: `is a name of 1 to ${NAVIGATION_LIMITS.label} characters, with no spaces around it`,
  long: 'is too long',
  target:
    'has to lead somewhere: "page", the path of one of the site’s, or "url", a whole address that starts with https://',
  empty: 'has nothing in it',
  tooMany: 'has too many things in it',
  feeds: 'needs a feed: keep those it has',
  markdown:
    'has something the home page can’t show: HTML, an image that isn’t the library’s, or a block there isn’t',
};
type Problem = { at: string; kind: keyof typeof PROBLEMS };

const LINK =
  'A link is {"label", and either "page", the path of one of the site’s pages ("/pausa"), or "url", another site’s ' +
  'whole address}';
const REPLACES =
  'It replaces all of it, so send back everything read gave you, with what doesn’t change as it was: the order is the ' +
  'one it’s shown in. Visitors don’t see it until a person publishes it. Returns the address where the person reads ' +
  'and publishes it: give it to them, with what you changed.';

/** What the home page may have in it, for whoever writes a block (domain, home.ts); a test keeps every one here. */
export const HOME_BLOCKS = `Each block has its "type" and:
- "hero", the first and one alone: "kicker", "title", "lead", "buttons" (links, each with "highlighted" if it stands out).
- "photos", behind the blocks right after it that say "onPhotos": true: "photos" ({"image", and "x" and "y", the point of
  it always in sight, in % from its left and its top}) and "seconds", how long each is in sight.
- "cards": "title", "columns", "cards" ({"kicker", "title", "text", "link": a link or null}).
- "news" and "events", from the feeds: their "feeds" are ids only a person can add, so keep those there are; "title",
  "count", "look" ("carousel", "grid" or "list"), "columns", "photo", "feedLinks", "link"; "news" has "order", "date" and
  "summary" too, and "events" "empty", what it says with none to come.
- "quotes": "title", "columns", "quotes" ({"text", "who", "role", and "image", their portrait, if there is one}).
- "stats": "title", "columns", "people" (true draws each percentage as people of ten), "stats" ({"figure", "text",
  "source": who measured it, a link that may lead nowhere, or null}).
- "press": "title", "outlets" ({"name", "url": the article’s, and "image", its logo in the place of its name}).
- "letter": "title", "text", "link". "text": "title", "body" in Markdown.
All but the hero may have "hidden": true, out of the site and kept. An image is one of list_images, "imagen:<its id>";
without one, leave the field out. A text there isn’t is "", never missing.`;

const BASE = (read: string) =>
  z
    .uuid()
    .nullable()
    .describe(
      `The draft_revision ${read} gave you, so nobody’s later changes are lost. null only if it gave you null.`,
    );
const NEXT_DRAFT = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };

interface DocumentTools<T> {
  /** What it is, as the tools are called: `read_home`, `save_home`. */
  name: 'home' | 'menu';
  versions: {
    list: (trx: Transaction<DB>) => Promise<Versions<T>>;
    save: (trx: Transaction<DB>, document: T) => Promise<string>;
  };
  problemsOf: (document: unknown) => readonly Problem[];
  /** What else is wrong with it, for this assistant: words for it, or none. */
  refusalOf?: (document: T, before: T | undefined) => string | undefined;
  /** Where the person reads it, in the staff app. */
  path: string;
  readDescription: string;
  saveDescription: string;
}

const register = <T extends object>(
  server: McpServer,
  act: Act,
  staffOrigin: string,
  { name, versions, problemsOf, refusalOf, path, ...tool }: DocumentTools<T>,
): void => {
  const [read, save] = [`read_${name}`, `save_${name}`];
  const reviewAt = `${staffOrigin}${path}`;

  server.registerTool(
    read,
    {
      description: tool.readDescription,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () =>
      act(async (trx) => {
        const { draft, revisions } = await versions.list(trx);
        const paths = new Map((await listOriginals(trx)).map((page) => [page.id, page.path]));
        return text(
          data({
            draft_revision: draft?.id ?? null,
            draft_saved_at: draft?.savedAt ?? null,
            on_the_site: onTheSite(
              revisions.some(({ shown }) => shown),
              revisions[0]?.shown === true,
            ),
            review_at: reviewAt,
          }),
          data(draft && withPages(draft.document, (page) => paths.get(page) ?? page)),
        );
      }),
  );

  server.registerTool(
    save,
    {
      description: tool.saveDescription,
      inputSchema: z.object({
        document: z
          .record(z.string(), z.unknown())
          .describe(`The whole of it, as ${read} gives it in its second part.`),
        base_revision: BASE(read),
      }),
      annotations: NEXT_DRAFT,
    },
    async ({ document: sent, base_revision: base }) =>
      act(async (trx) => {
        const { draft } = await versions.list(trx);
        if ((draft?.id ?? null) !== base) {
          throw new ToolRefusal(
            `Nothing was saved: there is a newer draft than the one you read. Read it again with ${read} and apply ` +
              'your changes to it.',
          );
        }
        const pages = await listOriginals(trx);
        const ids = new Map(pages.map((page) => [page.path, page.id]));
        const known = new Set([...ids.values(), ...pagesIn(draft?.document)]);
        const lost = [...pagesIn(sent)].filter(
          (page) => !ids.has(page) && !(UUID.test(page) && known.has(page)),
        );
        if (lost.length > 0) {
          throw new ToolRefusal(
            `Nothing was saved: there is no page at ${lost.join(', ')}. list_pages shows the ones there are.`,
          );
        }
        const document = withPages(sent, (page) => ids.get(page) ?? page);
        const problems = problemsOf(document);
        if (problems.length > 0) {
          throw new ToolRefusal(
            `Nothing was saved. Fix this and save again:\n${problems
              .map(({ at, kind }) => `- ${at === '' ? 'The document' : at} ${PROBLEMS[kind]}.`)
              .join('\n')}`,
          );
        }
        const checked = document as T;
        const refusal = refusalOf?.(checked, draft?.document);
        if (refusal !== undefined) {
          throw new ToolRefusal(`Nothing was saved: ${refusal}`);
        }
        const linked = pagesIn(document);
        const unseen = pages.filter((page) => !page.published && linked.has(page.id));
        return text(
          data({
            saved: true,
            draft_revision: await versions.save(trx, checked),
            review_at: reviewAt,
            ...(unseen.length === 0
              ? {}
              : { links_not_shown_yet: unseen.map((page) => page.path) }),
          }),
        );
      }),
  );
};

export const registerDocumentTools = (server: McpServer, act: Act, staffOrigin: string): void => {
  register<SiteHome>(server, act, staffOrigin, {
    name: 'home',
    versions: home,
    problemsOf: homeProblems,
    refusalOf: (document, before) => {
      const there = new Set(before === undefined ? [] : feedsOf(before));
      return feedsOf(document).every((feed) => there.has(feed))
        ? undefined
        : 'it has a feed the home page didn’t have. You can’t see which there are: a person adds it in the backoffice.';
    },
    path: '/contenido/portada',
    readDescription:
      'Reads the home page’s draft, which is its latest version: its draft_revision and what visitors see of it, and ' +
      'then the page whole, as one JSON document of blocks. Call it before you change it, every time: save_home needs ' +
      'both. null, there is none yet.',
    saveDescription:
      `Saves the home page’s next draft: {"blocks": […]}, from 1 to ${HOME_LIMITS.blocks}. ${REPLACES} If something in ` +
      `it can’t be, nothing is saved and the answer says where.\n${LINK}.\n${HOME_BLOCKS}`,
  });
  register<SiteNavigation>(server, act, staffOrigin, {
    name: 'menu',
    versions: navigation,
    problemsOf: navigationProblems,
    path: '/contenido/menu',
    readDescription:
      'Reads the draft of the site’s menu and footer, which is its latest version: its draft_revision and what visitors ' +
      'see of it, and then all of it as one JSON document. Call it before you change it, every time: save_menu needs ' +
      'both. null, there is none yet.',
    saveDescription:
      `Saves the next draft of the site’s menu and footer: {"menu": […], "footer": {"columns": […]}, "icons": […]}. ` +
      `${REPLACES} It’s on every page, so change only what the person asked for. If something in it can’t be, nothing ` +
      `is saved and the answer says where.\n${LINK}; "highlighted": true makes it a button.\n` +
      `- "menu": up to ${NAVIGATION_LIMITS.entries} links and groups. A group is {"label", "links"}, and may be ` +
      '"highlighted"; each of its links may have "text", a few words under its name on what is there, of ' +
      `${NAVIGATION_LIMITS.text} characters at most and best under 45.\n` +
      '- "footer": its columns are {"label", "links"}.\n' +
      '- "icons": the footer’s, {"icon": Font Awesome’s style and name ("brands/whatsapp", "solid/envelope"), "label": ' +
      'what a screen reader says, "url": an https address, or a mailto: or tel: one}.',
  });
};

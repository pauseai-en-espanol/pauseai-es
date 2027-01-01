import type pg from 'pg';

import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * The site in Spain's other languages (ADR-0005 of the repository, migration translations), each rule broken by a
 * mutation in scripts/mutations/translations.json.
 */

const CHECK = '23514';
const UNIQUE = '23505';
const NOT_ALLOWED = '42501';

const as = (client: pg.Client, user: string = USERS.writer, channel: 'assistant' | 'web' = 'web') =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel });

const ADD = `INSERT INTO app.content_items (path, language, translation_of) VALUES ($1, $2, $3) RETURNING id`;
const add = async (
  client: pg.Client,
  path: string,
  language: string,
  of: string | null,
): Promise<string> => {
  const { rows } = await client.query<{ id: string }>(ADD, [path, language, of]);
  return rows[0]?.id ?? '';
};
const inCatalan = (client: pg.Client) => add(client, '/ca/pagina', 'ca', CONTENT.page);

interface Words {
  title?: string;
  description?: string | null;
  body?: string;
  claim?: string | null;
  answer?: string | null;
  sources?: string | null;
  keywords?: string | null;
}
const SAVE = `INSERT INTO app.content_revisions
                (item_id, title, description, body, claim, answer, sources, keywords, translated_from, translated_by)
              VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`;
const values = (item: string, words: Words, from: string | null, by: string | null) => [
  item,
  words.title ?? 'Pàgina d’exemple',
  words.description ?? null,
  words.body ?? 'Text d’exemple.',
  words.claim ?? null,
  words.answer ?? null,
  words.sources ?? null,
  words.keywords ?? null,
  from,
  by,
];
const save = async (
  client: pg.Client,
  item: string,
  words: Words = {},
  from: string | null = CONTENT.pageRevision,
  by: string | null = 'people',
): Promise<string> => {
  const { rows } = await client.query<{ id: string }>(SAVE, values(item, words, from, by));
  return rows[0]?.id ?? '';
};
const publish = (client: pg.Client, item: string, revision: string | null) =>
  client.query(
    `INSERT INTO app.content_publications (item_id, published_revision_id) VALUES ($1, $2)
     ON CONFLICT (item_id) DO UPDATE SET published_revision_id = excluded.published_revision_id`,
    [item, revision],
  );
const isBehind = async (client: pg.Client, from: string) =>
  (
    await client.query<{ behind: boolean }>('SELECT private.words_have_changed($1) AS behind', [
      from,
    ])
  ).rows[0]?.behind;

describe('a translation', () => {
  it('is of a page in Spanish, one for each language, by whoever writes pages', async () => {
    await inRolledBackTransaction(async (client) => {
      for (const [user, channel] of [
        [USERS.writer, 'web'],
        [USERS.publisher, 'web'],
        [USERS.writer, 'assistant'],
      ] as const) {
        await client.query('SAVEPOINT one');
        await as(client, user, channel);
        for (const language of ['ca', 'gl', 'eu']) {
          await add(client, `/${language}/pagina`, language, CONTENT.page);
          await add(client, `/${language}/dubtes/un`, language, CONTENT.question);
          expect(
            await errorCode(client, ADD, [`/${language}/una-altra`, language, CONTENT.page]),
          ).toBe(UNIQUE);
        }
        await client.query('ROLLBACK TO SAVEPOINT one');
      }
      // Whoever doesn't write pages doesn't see the original either, so there is nothing for it to be of.
      await as(client, USERS.onboarder);
      expect(await errorCode(client, ADD, ['/ca/pagina', 'ca', CONTENT.page])).not.toBeNull();
    });
  });

  it('is of one that is there, in Spanish', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client);
      const catalan = await inCatalan(client);
      for (const [why, ...item] of [
        ['of a translation', '/gl/pagina', 'gl', catalan],
        ['of nothing there', '/gl/pagina', 'gl', CONTENT.redirect],
        ['of nothing', '/gl/pagina', 'gl', null],
        ['in Spanish', '/otra', 'es', CONTENT.page],
        ['in a language there isn’t', '/fr/page', 'fr', CONTENT.page],
      ] as const) {
        expect(await errorCode(client, ADD, [...item]), why).toBe(CHECK);
      }
    });
  });

  it('is at an address that starts with its language, and nothing in Spanish is', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      for (const path of ['/pagina', '/gl/pagina', '/ca', '/catala/pagina']) {
        expect(await errorCode(client, ADD, [path, 'ca', CONTENT.page]), path).toBe(CHECK);
      }
      for (const path of ['/ca', '/ca/pagina', '/gl/pagina', '/eu/orria']) {
        expect(await errorCode(client, ADD, [path, 'es', null]), path).toBe(CHECK);
      }
      expect(await errorCode(client, ADD, ['/calendario', 'es', null])).toBeNull();

      const catalan = await inCatalan(client);
      const MOVE = 'UPDATE app.content_items SET path = $2 WHERE id = $1';
      expect(await errorCode(client, MOVE, [catalan, '/ca/una-altra'])).toBeNull();
      expect(await errorCode(client, MOVE, [catalan, '/una-altra'])).toBe(CHECK);
      expect(await errorCode(client, MOVE, [CONTENT.page, '/ca/original'])).toBe(CHECK);
    });
  });

  it('stays of the same original and in the same language', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      await inCatalan(client);
      expect(await errorCode(client, "UPDATE app.content_items SET language = 'gl'")).toBe(
        NOT_ALLOWED,
      );
      expect(await errorCode(client, 'UPDATE app.content_items SET translation_of = NULL')).toBe(
        NOT_ALLOWED,
      );
    });
  });
});

describe('a translation’s version', () => {
  it('is made from one of its original’s, and says how it was translated', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client);
      const catalan = await inCatalan(client);
      const own = await save(client, catalan);
      // A draft of the original's too, for a page to be published in every language at once.
      await save(client, catalan, {}, CONTENT.pageDraft);
      for (const [why, from, by] of [
        ['from none', null, 'people'],
        ['from another page’s', CONTENT.questionRevision, 'people'],
        ['from its own', own, 'people'],
        ['without saying how', CONTENT.pageRevision, null],
      ] as const) {
        expect(await errorCode(client, SAVE, values(catalan, {}, from, by)), why).toBe(CHECK);
      }
      // What isn't a translation is made from no other text.
      expect(
        await errorCode(client, SAVE, values(CONTENT.page, {}, CONTENT.pageRevision, 'people')),
      ).toBe(CHECK);
    });
  });

  it('has its own words, and takes the rest from what it was made from', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const { rows: from } = await client.query<{ id: string }>(
        `INSERT INTO app.content_revisions (item_id, title, description, description_shown, findable, body, byline, written_by,
                                            translated_by, cover_image, cover_x, cover_y)
         VALUES ($1, 'Una', 'De qué va.', false, false, 'Texto.', 'Persona de ejemplo', 'people', 'ai_reviewed', $2, 10, 90)
         RETURNING id`,
        [CONTENT.page, CONTENT.image],
      );
      const catalan = await inCatalan(client);
      const { rows } = await client.query(
        `INSERT INTO app.content_revisions (item_id, title, description, body, happened_on, byline, written_by,
                                            translated_by, cover_image, cover_x, cover_y, translated_from)
         VALUES ($1, 'Una', 'De què va.', 'Text.', current_date - 1, 'Una altra persona', 'ai', 'ai', $2, 50, 50, $3)
         RETURNING title, description, description_shown, findable, body, happened_on, byline, written_by, translated_by,
                   cover_image, cover_x, cover_y`,
        [catalan, CONTENT.image, from[0]?.id],
      );
      expect(rows).toEqual([
        {
          title: 'Una',
          description: 'De què va.',
          description_shown: false,
          findable: false,
          body: 'Text.',
          happened_on: null,
          byline: null,
          written_by: 'people',
          translated_by: 'ai',
          cover_image: null,
          cover_x: null,
          cover_y: null,
        },
      ]);
    });
  });

  it('is under its original’s theme, without holding on to it', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const catalan = await add(client, '/ca/dubtes/un', 'ca', CONTENT.question);
      const words = { title: 'Un dubte?', body: '', answer: 'Resposta.' };
      const revision = await save(client, catalan, words, CONTENT.questionRevision, 'ai');
      await publish(client, catalan, revision);
      const { rows } = await client.query(
        'SELECT theme, theme_id FROM app.content_revisions WHERE id = $1',
        [revision],
      );
      expect(rows).toEqual([{ theme: 'Tema de ejemplo', theme_id: null }]);
      // Nor by naming one: where it is isn't the translation's to say.
      const { rows: named } = await client.query(
        `INSERT INTO app.content_revisions (item_id, title, body, answer, theme_id, translated_from, translated_by)
         VALUES ($1, 'Un dubte?', '', 'Resposta.', $2, $3, 'ai') RETURNING theme, theme_id`,
        [catalan, CONTENT.themeToFill, CONTENT.questionRevision],
      );
      expect(named).toEqual([{ theme: 'Tema de ejemplo', theme_id: null }]);

      // The original goes under another theme, and the one it leaves can go: the translation goes where it does.
      const { rows: moved } = await client.query<{ id: string }>(
        `INSERT INTO app.content_revisions (item_id, title, body, answer, theme_id)
         VALUES ($1, '¿Una duda?', '', 'Respuesta.', $2) RETURNING id`,
        [CONTENT.question, CONTENT.themeToFill],
      );
      await publish(client, CONTENT.question, moved[0]?.id ?? '');
      const REMOVE = 'UPDATE app.section_themes SET removed = true WHERE id = $1';
      expect(await errorCode(client, REMOVE, [CONTENT.theme])).toBeNull();
      await publish(client, catalan, null);
      await publish(client, catalan, revision);
    });
  });

  it('by an assistant says the AI translated it, whoever wrote the original', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer, 'assistant');
      const catalan = await inCatalan(client);
      await save(client, catalan, {}, CONTENT.pageRevision, 'ai');
      for (const by of ['people', 'ai_reviewed']) {
        expect(await errorCode(client, SAVE, values(catalan, {}, CONTENT.pageRevision, by))).toBe(
          CHECK,
        );
      }
    });
  });
});

describe('a translation is behind', () => {
  it('once the site shows its original in other words, and not for anything else', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      expect(await isBehind(client, CONTENT.pageRevision)).toBe(false);
      // Saved and not published, a draft leaves nothing behind.
      expect(await isBehind(client, CONTENT.pageDraft)).toBe(true);
      await publish(client, CONTENT.page, CONTENT.pageDraft);
      expect(await isBehind(client, CONTENT.pageRevision)).toBe(true);
      expect(await isBehind(client, CONTENT.pageDraft)).toBe(false);

      // The same words, with a cover and how they were written.
      const { rows } = await client.query<{ id: string }>(
        `INSERT INTO app.content_revisions (item_id, title, description, body, description_shown, byline, written_by,
                                            cover_image, cover_x, cover_y)
         SELECT item_id, title, description, body, false, 'Persona de ejemplo', 'people', $2, 10, 90
           FROM app.content_revisions WHERE id = $1 RETURNING id`,
        [CONTENT.pageDraft, CONTENT.image],
      );
      await publish(client, CONTENT.page, rows[0]?.id ?? '');
      expect(await isBehind(client, CONTENT.pageDraft)).toBe(false);
      // Nothing shown is nothing to be behind of.
      await publish(client, CONTENT.page, null);
      expect(await isBehind(client, CONTENT.pageRevision)).toBe(false);
    });
  });

  it('by any of its words', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const words = {
        title: 'Título',
        body: 'Texto.',
        claim: 'Es una duda.',
        answer: 'Respuesta.',
        sources: 'Fuente.',
        keywords: 'palabra',
      };
      const saved = async (item: string, theme: string | null, all: Words) => {
        const { rows } = await client.query<{ id: string }>(
          `INSERT INTO app.content_revisions (item_id, theme_id, title, description, body, claim, answer, sources, keywords)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
          [
            item,
            theme,
            all.title,
            all.description,
            all.body,
            all.claim,
            all.answer,
            all.sources,
            all.keywords,
          ],
        );
        return rows[0]?.id ?? '';
      };
      const question = await saved(CONTENT.question, CONTENT.theme, words);
      for (const [field, other] of [
        ['title', 'Otro'],
        ['body', 'Otro.'],
        ['claim', null],
        ['answer', 'Otra.'],
        ['sources', null],
        ['keywords', 'otra'],
      ] as const) {
        await publish(
          client,
          CONTENT.question,
          await saved(CONTENT.question, CONTENT.theme, { ...words, [field]: other }),
        );
        expect(await isBehind(client, question), field).toBe(true);
      }
      await publish(
        client,
        CONTENT.question,
        await saved(CONTENT.question, CONTENT.themeToFill, words),
      );
      expect(await isBehind(client, question)).toBe(false);

      const page = await saved(CONTENT.page, null, { title: 'Una', body: 'Texto.' });
      await publish(
        client,
        CONTENT.page,
        await saved(CONTENT.page, null, {
          title: 'Una',
          body: 'Texto.',
          description: 'De qué va.',
        }),
      );
      expect(await isBehind(client, page)).toBe(true);
    });
  });
});

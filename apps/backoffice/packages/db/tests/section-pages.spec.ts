import type pg from 'pg';

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * The pages of a section (content spec §3d; migrations one_kind_of_page, section_themes and published_pages): what any
 * page may say besides its text, the themes a section has for its pages, and what the site reads of them all. Each rule
 * is broken by a mutation in scripts/mutations/section-pages.json. Who may do what is the access matrix's. The fixtures:
 * a question the site shows, under one of the two themes of the page it hangs from, with a later draft that says more.
 */

const CHECK = '23514';
const FORBIDDEN = '42501';
const TAKEN = '23505';

const QUESTION = '/pagina-de-ejemplo/una-pregunta';

const as = (client: pg.Client, user: string) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel: 'web' });
const asSite = (client: pg.Client) => actAs(client, 'pauseai_backoffice_public');

const save = (client: pg.Client, item: string, over: Record<string, string | null> = {}) => {
  const fields = { title: '¿Otra?', body: '', ...over };
  const names = Object.keys(fields);
  return errorCode(
    client,
    `INSERT INTO app.content_revisions (item_id, ${names.join(', ')})
     VALUES ($1, ${names.map((_, index) => `$${index + 2}`).join(', ')})`,
    [item, ...Object.values(fields)],
  );
};
const draftOf = async (client: pg.Client, item: string) =>
  (
    await client.query<{ theme: string | null; theme_id: string | null }>(
      `SELECT theme, theme_id FROM app.content_revisions WHERE item_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1`,
      [item],
    )
  ).rows[0];
const publish = (client: pg.Client, item: string, revision: string | null) =>
  errorCode(
    client,
    `INSERT INTO app.content_publications (item_id, published_revision_id) VALUES ($1, $2)
     ON CONFLICT (item_id) DO UPDATE SET published_revision_id = excluded.published_revision_id`,
    [item, revision],
  );
const listed = async (client: pg.Client) => {
  await asSite(client);
  return (await client.query<Record<string, unknown>>('SELECT * FROM private.published_pages()'))
    .rows;
};
const at = async (client: pg.Client, path: string) => {
  await asSite(client);
  return (
    await client.query<Record<string, unknown>>('SELECT * FROM private.published_page($1)', [path])
  ).rows[0];
};

describe('everything the site has (content spec §3)', () => {
  it('is a page, whatever the API of before says it adds', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      for (const kind of ['doubt', 'article', 'page']) {
        await client.query('INSERT INTO app.content_items (kind, path) VALUES ($1, $2)', [
          kind,
          `/de-antes/${kind}`,
        ]);
      }
      await client.query(`INSERT INTO app.content_items (path) VALUES ('/de-ahora')`);
      const { rows } = await client.query('SELECT DISTINCT kind::text FROM app.content_items');
      expect(rows).toEqual([{ kind: 'page' }]);
    });
  });

  it('was made one without a word of it changing, nor the audit log being told (migration one_kind_of_page)', async () => {
    await inRolledBackTransaction(async (client) => {
      const file = new URL(
        '../../../db/migrations/20270101100000_one_kind_of_page.sql',
        import.meta.url,
      );
      const text = readFileSync(file, 'utf8');
      const from = text.indexOf('ALTER TABLE app.content_items DISABLE TRIGGER USER;');
      const migration = text.slice(from, text.indexOf('-- migrate:down'));
      await client.query('RESET ROLE');
      await client.query('ALTER TABLE app.content_items DISABLE TRIGGER USER');
      await client.query(`UPDATE app.content_items SET kind = 'doubt' WHERE id = $1`, [
        CONTENT.question,
      ]);
      const count = async () =>
        (await client.query('SELECT count(*)::int AS n FROM app.audit_log')).rows[0] as unknown;
      const before = await count();
      await client.query(migration);
      const { rows } = await client.query('SELECT DISTINCT kind::text FROM app.content_items');
      expect(rows).toEqual([{ kind: 'page' }]);
      expect(await count()).toEqual(before);
      const { rows: off } = await client.query(
        `SELECT tgname FROM pg_trigger WHERE tgrelid = 'app.content_items'::regclass AND tgenabled = 'D'`,
      );
      expect(off).toEqual([]);
    });
  });
});

describe('what a page may say besides its text (content spec §3d)', () => {
  it('is any of it or none, in any page, with a description and a cover or without', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const fields = {
        claim: 'Eso.',
        answer: 'Otra.',
        sources: 'De ahí.',
        keywords: 'eso',
        description: 'Una descripción.',
      };
      for (const item of [CONTENT.page, CONTENT.question]) {
        expect(await save(client, item)).toBeNull();
        expect(await save(client, item, fields)).toBeNull();
        for (const [field, value] of Object.entries(fields)) {
          expect(await save(client, item, { [field]: value }), field).toBeNull();
        }
      }
      const cover = { cover_image: CONTENT.image, cover_x: '50', cover_y: '50' };
      expect(
        await save(client, CONTENT.question, { ...fields, ...cover, theme_id: CONTENT.theme }),
      ).toBeNull();
    });
  });

  it('is of a bounded size, and an answer isn’t blank', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      for (const [field, most] of [
        ['claim', 200],
        ['answer', 3000],
        ['sources', 5000],
        ['keywords', 300],
      ] as const) {
        expect(await save(client, CONTENT.page, { [field]: 'x'.repeat(most) }), field).toBeNull();
        expect(await save(client, CONTENT.page, { [field]: 'x'.repeat(most + 1) }), field).toBe(
          CHECK,
        );
      }
      expect(await save(client, CONTENT.page, { answer: ' ' })).toBe(CHECK);
    });
  });
});

describe('what the site reads of its pages (content spec §6)', () => {
  it('is each as published at its address, and of them all what its lists need', async () => {
    await inRolledBackTransaction(async (client) => {
      expect(await at(client, QUESTION)).toEqual({
        path: QUESTION,
        title: '¿Una duda de ejemplo?',
        description: null,
        description_shown: true,
        cover_image: null,
        cover_x: null,
        cover_y: null,
        body: '',
        published_at: expect.any(Date),
        theme: 'Tema de ejemplo',
        claim: 'Es una duda.',
        answer: 'Respuesta de ejemplo.',
        sources: 'Fuente de ejemplo.',
        written_by: null,
        translated_by: null,
        language: 'es',
        original_path: null,
        is_behind: false,
        findable: true,
      });
      const none = { description: null, cover_image: null, cover_x: null, cover_y: null };
      expect(await listed(client)).toEqual([
        {
          ...none,
          path: '/pagina-de-ejemplo',
          title: 'Página de ejemplo',
          published_at: expect.any(Date),
          theme: null,
          position: null,
          claim: null,
          answer: null,
          keywords: null,
          has_more: true,
          language: 'es',
          original_path: null,
          findable: true,
        },
        {
          ...none,
          path: QUESTION,
          title: '¿Una duda de ejemplo?',
          published_at: expect.any(Date),
          theme: 'Tema de ejemplo',
          position: 0,
          claim: 'Es una duda.',
          answer: 'Respuesta de ejemplo.',
          keywords: 'palabra',
          has_more: false,
          language: 'es',
          original_path: null,
          findable: true,
        },
      ]);
      expect(await errorCode(client, 'SELECT theme FROM app.content_revisions')).toBe(FORBIDDEN);
    });
  });

  it('is never what isn’t published', async () => {
    await inRolledBackTransaction(async (client) => {
      const question = async () =>
        (await listed(client)).filter(({ path }) => path === QUESTION).map(({ title }) => title);
      await as(client, USERS.publisher);
      await publish(client, CONTENT.question, CONTENT.questionDraft);
      expect(await question()).toEqual(['¿Una duda de ejemplo, corregida?']);
      expect(await at(client, QUESTION)).toMatchObject({ body: 'Más de ejemplo.' });
      await as(client, USERS.publisher);
      await publish(client, CONTENT.question, null);
      expect(await question()).toEqual([]);
      expect(await at(client, QUESTION)).toBeUndefined();
      expect(await at(client, '/pagina-firmada')).toBeUndefined();
    });
  });

  it('is what it was for the API of before: a page with a theme is a doubt, which has an answer', async () => {
    await inRolledBackTransaction(async (client) => {
      const before = async () => {
        await asSite(client);
        const read = async (sql: string) => (await client.query<{ path: string }>(sql)).rows;
        return {
          doubts: await read('SELECT * FROM private.published_doubts()'),
          doubtIndex: (await read(`SELECT path FROM private.published_index('doubt')`)).map(
            ({ path }) => path,
          ),
          pages: (await read(`SELECT path FROM private.published_index('page')`)).map(
            ({ path }) => path,
          ),
          articles: await read(`SELECT path FROM private.published_index('article')`),
          one: (await read(`SELECT * FROM private.published_content('${QUESTION}')`))[0],
          other: (await read(`SELECT * FROM private.published_content('/pagina-de-ejemplo')`))[0],
        };
      };
      expect(await before()).toMatchObject({
        doubts: [
          {
            path: QUESTION,
            theme: 'Tema de ejemplo',
            answer: 'Respuesta de ejemplo.',
            page: '/pagina-de-ejemplo',
            position: 0,
          },
        ],
        doubtIndex: [QUESTION],
        pages: ['/pagina-de-ejemplo'],
        articles: [],
        one: { kind: 'doubt', answer: 'Respuesta de ejemplo.', happened_on: null, byline: null },
        other: { kind: 'page', theme: null, answer: null },
      });
      await as(client, USERS.publisher);
      const { rows } = await client.query<{ id: string }>(
        `INSERT INTO app.content_revisions (item_id, title, body, theme_id, description)
         VALUES ($1, '¿Otra?', '', $2, 'De qué va.') RETURNING id`,
        [CONTENT.question, CONTENT.theme],
      );
      await publish(client, CONTENT.question, rows[0]?.id ?? '');
      expect(await before()).toMatchObject({
        doubts: [{ answer: 'De qué va.' }],
        one: { kind: 'doubt', answer: 'De qué va.' },
      });
    });
  });
});

describe('the themes of a section (content spec §3d)', () => {
  const add = (client: pg.Client, name: string, page: string = CONTENT.page) =>
    errorCode(client, 'INSERT INTO app.section_themes (page_id, name) VALUES ($1, $2)', [
      page,
      name,
    ]);
  const change = (client: pg.Client, theme: string, set: string) =>
    errorCode(client, `UPDATE app.section_themes SET ${set} WHERE id = $1`, [theme]);
  const under = (client: pg.Client, theme: string, item: string = CONTENT.question) =>
    save(client, item, { theme_id: theme });
  const shown = async (client: pg.Client) =>
    (await listed(client))
      .filter(({ path }) => path === QUESTION)
      .map(({ theme, position }) => ({ theme, position }))[0];

  it('are a page’s in Spanish, one after another, each with a name of its own', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      for (const name of ['Uno, dos y «tres»', 'á'.repeat(60)]) {
        expect(await add(client, name), name).toBeNull();
      }
      for (const name of ['', ' Europa', 'Europa ', 'a'.repeat(61)]) {
        expect(await add(client, name), name).toBe(CHECK);
      }
      expect(await add(client, 'TEMA DE EJEMPLO')).toBe(TAKEN);
      expect(await add(client, 'De cualquier página', CONTENT.signed)).toBeNull();
      const { rows: made } = await client.query<{ id: string }>(
        `INSERT INTO app.content_items (path, language, translation_of) VALUES ('/ca/pagina', 'ca', $1) RETURNING id`,
        [CONTENT.page],
      );
      expect(await add(client, 'D’una traducció', made[0]?.id)).toBe(CHECK);
      const { rows } = await client.query(
        'SELECT name, position FROM app.section_themes WHERE page_id = $1 ORDER BY position LIMIT 3',
        [CONTENT.page],
      );
      expect(rows).toEqual([
        { name: 'Tema de ejemplo', position: 0 },
        { name: 'Tema sin dudas', position: 1 },
        { name: 'Uno, dos y «tres»', position: 2 },
      ]);
    });
  });

  it('name each version as they are called when it’s saved, and the site as they are called now', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      expect(
        await change(client, CONTENT.theme, `name = 'Con otro nombre', position = 7`),
      ).toBeNull();
      expect(await draftOf(client, CONTENT.question)).toEqual({
        theme: 'Tema de ejemplo',
        theme_id: CONTENT.theme,
      });
      // Nobody else says what it's called.
      expect(
        await save(client, CONTENT.question, { theme: 'Inventado', theme_id: CONTENT.theme }),
      ).toBeNull();
      expect(await draftOf(client, CONTENT.question)).toEqual({
        theme: 'Con otro nombre',
        theme_id: CONTENT.theme,
      });
      expect(await save(client, CONTENT.question, { theme: 'Inventado' })).toBeNull();
      expect(await draftOf(client, CONTENT.question)).toEqual({ theme: null, theme_id: null });
      expect(await shown(client)).toEqual({ theme: 'Con otro nombre', position: 7 });
      expect(await at(client, QUESTION)).toMatchObject({ theme: 'Con otro nombre' });
    });
  });

  it('are for the pages right under it, not for it nor for another’s', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const { rows } = await client.query<{ id: string }>(
        `INSERT INTO app.content_items (path) VALUES ('/pagina-de-ejemplo/una-pregunta/mas-abajo'), ('/una-pregunta')
         RETURNING id`,
      );
      for (const item of [CONTENT.page, CONTENT.signed, ...rows.map(({ id }) => id)]) {
        expect(await under(client, CONTENT.theme, item), item).toBe(CHECK);
      }
    });
  });

  it('stay behind when a page moves to another section', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const move = (path: string) =>
        client.query('UPDATE app.content_items SET path = $2 WHERE id = $1', [
          CONTENT.question,
          path,
        ]);
      await move('/otra-seccion/una-pregunta');
      const theme = async (path: string) => {
        const one = (await listed(client)).find((page) => page.path === path);
        return [one?.theme, one?.position, (await at(client, path))?.theme];
      };
      expect(await theme('/otra-seccion/una-pregunta')).toEqual([null, null, null]);
      // So nothing keeps the theme from going, nor the page from being shown again where it is.
      await as(client, USERS.publisher);
      expect(await change(client, CONTENT.theme, 'removed = true')).toBeNull();
      expect(await change(client, CONTENT.theme, 'removed = false')).toBeNull();
      await move(QUESTION);
      expect(await theme(QUESTION)).toEqual(['Tema de ejemplo', 0, 'Tema de ejemplo']);
    });
  });

  it('aren’t removed while a page has them, by its draft or by what the site shows of it', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const remove = () => change(client, CONTENT.theme, 'removed = true');
      expect(await remove()).toBe(CHECK);
      expect(await under(client, CONTENT.themeToFill)).toBeNull();
      expect(await remove(), 'the site shows it').toBe(CHECK);
      expect(await publish(client, CONTENT.question, null)).toBeNull();
      expect(await remove()).toBeNull();
      expect(await change(client, CONTENT.themeToFill, 'removed = true'), 'its draft').toBe(CHECK);

      // One that is gone takes no version, and doesn't come back with an older one; its name is free.
      expect(await under(client, CONTENT.theme)).toBe(CHECK);
      expect(await publish(client, CONTENT.question, CONTENT.questionRevision)).toBe(CHECK);
      expect(await add(client, 'Tema de ejemplo')).toBeNull();
    });
  });

  it('are where the API of before looks for them, with the same rules (view doubt_themes)', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const old = (sql: string, ...values: string[]) => errorCode(client, sql, values);
      expect(
        await old(
          `INSERT INTO app.doubt_themes (page_id, name) VALUES ($1, 'De antes')`,
          CONTENT.page,
        ),
      ).toBeNull();
      expect(
        await old(`UPDATE app.doubt_themes SET name = 'Otro' WHERE id = $1`, CONTENT.theme),
      ).toBeNull();
      expect(
        await old('UPDATE app.doubt_themes SET removed = true WHERE id = $1', CONTENT.theme),
      ).toBe(CHECK);
      await as(client, USERS.onboarder);
      expect((await client.query('SELECT 1 FROM app.doubt_themes')).rowCount).toBe(0);
    });
  });
});

describe('the page of arguments that became the questions’ (migration doubts_address)', () => {
  const migrate = async (client: pg.Client) => {
    const file = new URL(
      '../../../db/migrations/20261228170200_doubts_address.sql',
      import.meta.url,
    );
    const [up] = readFileSync(file, 'utf8').split('-- migrate:down');
    await client.query('RESET ROLE');
    await client.query(up ?? '');
  };
  const add = async (client: pg.Client, path: string) =>
    (
      await client.query<{ id: string }>(
        `INSERT INTO app.content_items (kind, path) VALUES ('page', $1) RETURNING id`,
        [path],
      )
    ).rows[0]?.id;
  const pathOf = async (client: pg.Client, id: string | undefined) =>
    (await client.query<{ path: string }>('SELECT path FROM app.content_items WHERE id = $1', [id]))
      .rows[0]?.path;

  it('moves, and what led to it leads there', async () => {
    await inRolledBackTransaction(async (client) => {
      const id = await add(client, '/contraargumentos');
      await client.query(
        `INSERT INTO app.redirects (from_path, to_path) VALUES ('/counterarguments', '/contraargumentos')`,
      );
      await migrate(client);
      expect(await pathOf(client, id)).toBe('/dudas');
      const { rows } = await client.query(
        `SELECT from_path FROM app.redirects WHERE to_path = '/dudas' ORDER BY from_path`,
      );
      expect(rows).toEqual([
        { from_path: '/contraargumentos' },
        { from_path: '/counterarguments' },
      ]);
    });
  });

  it('stays where it is when something is there already', async () => {
    await inRolledBackTransaction(async (client) => {
      const id = await add(client, '/contraargumentos');
      await add(client, '/dudas');
      await migrate(client);
      expect(await pathOf(client, id)).toBe('/contraargumentos');
    });
  });
});

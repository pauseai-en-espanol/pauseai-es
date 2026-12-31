import type pg from 'pg';

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * How a text was made (content spec §3e; migrations authorship and pages_say_how_they_were_made), each rule broken by a
 * mutation in scripts/mutations/authorship.json.
 */

const CHECK = '23514';

const WRITTEN = ['people', 'people_with_ai', 'ai_reviewed', 'ai'] as const;
const TRANSLATED = ['people', 'ai_reviewed', 'ai'] as const;

const as = (client: pg.Client, channel: 'assistant' | 'web', user: string = USERS.writer) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel });
const SAVE = `INSERT INTO app.content_revisions (item_id, title, body, written_by, translated_by)
              VALUES ($1, 'Página', 'Texto.', $2, $3) RETURNING id`;
const save = (client: pg.Client, written: string | null, translated: string | null) =>
  errorCode(client, SAVE, [CONTENT.page, written, translated]);

describe('how a text was made (content spec §3e)', () => {
  it('is any of the ways there are, for its writing and for its translation, or isn’t said', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, 'web');
      for (const written of [null, ...WRITTEN]) {
        for (const translated of [null, ...TRANSLATED]) {
          expect(await save(client, written, translated), `${written} ${translated}`).toBeNull();
        }
      }
      expect(await save(client, 'nobody', null)).toBe(CHECK);
      expect(await save(client, null, 'nobody')).toBe(CHECK);
      // Nobody translates with some help: whoever does it answers for it, or the AI did it.
      expect(await save(client, null, 'people_with_ai')).toBe(CHECK);
    });
  });

  it('is never people’s, nor read through by them, in what the assistant wrote', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, 'assistant');
      expect(await save(client, null, null)).toBeNull();
      expect(await save(client, 'ai', null)).toBeNull();
      expect(await save(client, 'people_with_ai', null)).toBeNull();
      expect(await save(client, 'people', null)).toBe(CHECK);
      expect(await save(client, 'ai_reviewed', null)).toBe(CHECK);
    });
  });

  it('says the AI translated what the assistant did, whoever wrote the original', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, 'assistant');
      for (const written of [null, ...WRITTEN]) {
        expect(await save(client, written, 'ai'), String(written)).toBeNull();
        expect(await save(client, written, 'people'), String(written)).toBe(CHECK);
        expect(await save(client, written, 'ai_reviewed'), String(written)).toBe(CHECK);
      }
    });
  });

  it('is anything a migration says, which nobody’s program is', async () => {
    await inRolledBackTransaction(async (client) => {
      expect(await save(client, 'people', null)).toBeNull();
      expect(await save(client, 'people', 'ai_reviewed')).toBeNull();
    });
  });

  it('reaches the site with the version it shows', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, 'web', USERS.publisher);
      const { rows } = await client.query<{ id: string }>(SAVE, [CONTENT.page, 'people', 'ai']);
      await client.query(
        'UPDATE app.content_publications SET published_revision_id = $2 WHERE item_id = $1',
        [CONTENT.page, rows[0]?.id],
      );
      await save(client, 'ai', null);
      await actAs(client, 'pauseai_backoffice_public');
      const shown = await client.query(
        'SELECT written_by, translated_by FROM private.published_content($1)',
        ['/pagina-de-ejemplo'],
      );
      expect(shown.rows).toEqual([{ written_by: 'people', translated_by: 'ai' }]);
    });
  });
});

describe('the pages there were (migration pages_say_how_they_were_made)', () => {
  const [, migration = ''] = /-- migrate:up(.*)-- migrate:down/su.exec(
    readFileSync(
      new URL(
        '../../../db/migrations/20261231130000_pages_say_how_they_were_made.sql',
        import.meta.url,
      ),
      'utf8',
    ),
  ) ?? [''];
  const ASK = '**¿Tienes dudas? Escríbenos.**';

  /** A page of these versions, the site showing the one at `shown`, or none. */
  const add = async (client: pg.Client, path: string, bodies: string[], shown = 0) => {
    const { rows } = await client.query<{ id: string }>(
      "INSERT INTO app.content_items (kind, path) VALUES ('page', $1) RETURNING id",
      [path],
    );
    const id = rows[0]?.id;
    const ids: (string | undefined)[] = [];
    for (const body of bodies) {
      const { rows: saved } = await client.query<{ id: string }>(
        `INSERT INTO app.content_revisions
                (item_id, title, description, description_shown, body, cover_image, cover_x, cover_y, created_at)
         VALUES ($1, 'Una', 'De qué va.', false, $2, $3, 10, 90, clock_timestamp()) RETURNING id`,
        [id, body, CONTENT.image],
      );
      ids.push(saved[0]?.id);
    }
    await client.query(
      'INSERT INTO app.content_publications (item_id, published_revision_id) VALUES ($1, $2)',
      [id, ids[shown] ?? null],
    );
    // As if some time had passed: the migration's own versions come after.
    await client.query("SET LOCAL session_replication_role = 'replica'");
    await client.query(
      `UPDATE app.content_revisions SET created_at = created_at - interval '1 day' WHERE item_id = $1`,
      [id],
    );
    await client.query("SET LOCAL session_replication_role = 'origin'");
  };
  const shownAt = async (client: pg.Client, path: string) =>
    (
      await client.query<{ body: string; written_by: string | null; translated_by: string | null }>(
        'SELECT body, written_by, translated_by FROM private.published_content($1)',
        [path],
      )
    ).rows[0];
  const versions = async (client: pg.Client, path: string) =>
    (
      await client.query(
        `SELECT r.id FROM app.content_revisions r JOIN app.content_items i ON i.id = r.item_id
          WHERE i.path = $1`,
        [path],
      )
    ).rowCount;

  it('say it as they do now, without the line they had by hand, wherever it was', async () => {
    await inRolledBackTransaction(async (client) => {
      const line = '✍️*Esta página fue redactada al 100% por un humano*';
      const document = '✍️*Este documento fue redactado al 100% por humanos.*';
      const bodies: [path: string, before: string, after: string][] = [
        ['/pausa', `Uno.\n\n---\n\n${line}\n\n${ASK}`, `Uno.\n\n---\n\n${ASK}`],
        ['/nosotros', `Uno.\n\n---\n\n${line}.\n\n${ASK}`, `Uno.\n\n---\n\n${ASK}`],
        ['/riesgos/empleo', `Uno.\n\n---\n\n${document}\n`, 'Uno.'],
        ['/riesgos/noticias-falsas', `Uno.\n\n${document}`, 'Uno.'],
        ['/riesgos/la-carrera', `Uno.\n\n---\n\n${document}\n\nDos.`, 'Uno.\n\n---\n\nDos.'],
      ];
      for (const [path, before] of bodies) {
        await add(client, path, [before]);
      }
      await client.query(migration);
      for (const [path, , after] of bodies) {
        const shown = await shownAt(client, path);
        expect(shown, path).toEqual({ body: after, written_by: 'people', translated_by: null });
      }
    });
  });

  it('keep all the rest of what they were, their earlier version too', async () => {
    await inRolledBackTransaction(async (client) => {
      const body = 'Uno.\n\n---\n\nDos, redactado al 100% por humanos.';
      await add(client, '/viabilidad', [body]);
      await client.query(migration);
      const { rows } = await client.query(
        `SELECT title, description, description_shown, body, cover_image, cover_x, cover_y, written_by, translated_by
           FROM private.published_content('/viabilidad')`,
      );
      expect(rows).toEqual([
        {
          title: 'Una',
          description: 'De qué va.',
          description_shown: false,
          body,
          cover_image: CONTENT.image,
          cover_x: 10,
          cover_y: 90,
          written_by: 'people',
          translated_by: 'ai_reviewed',
        },
      ]);
      expect(await versions(client, '/viabilidad')).toBe(2);
    });
  });

  it('are the doubts too, each with its theme, its answer and its sources', async () => {
    await inRolledBackTransaction(async (client) => {
      const doubt = async () =>
        (
          await client.query<Record<string, unknown>>(
            `SELECT title, theme, theme_id, claim, answer, sources, keywords, r.written_by, r.translated_by
               FROM app.content_publications p JOIN app.content_revisions r ON r.id = p.published_revision_id
              WHERE p.item_id = $1`,
            [CONTENT.doubt],
          )
        ).rows[0];
      const before = await doubt();
      expect(before).toMatchObject({ theme_id: CONTENT.theme, written_by: null });
      // Someone has corrected it since: it's theirs to say. Published, its latest version is the one shown.
      await client.query(migration);
      expect(await doubt()).toEqual(before);
      await client.query(
        `UPDATE app.content_publications SET published_revision_id = $2 WHERE item_id = $1`,
        [CONTENT.doubt, CONTENT.doubtDraft],
      );
      const corrected = await doubt();
      await client.query(migration);
      expect(await doubt()).toEqual({ ...corrected, written_by: 'people' });
    });
  });

  it('are left to whoever is changing one, has said it or doesn’t show it', async () => {
    await inRolledBackTransaction(async (client) => {
      await add(client, '/pausa', ['Uno.', 'Uno y medio.']);
      await add(client, '/debate', ['Uno.'], -1);
      await add(client, '/otra', ['Uno.']);
      await client.query(migration);
      expect(await shownAt(client, '/pausa')).toEqual({
        body: 'Uno.',
        written_by: null,
        translated_by: null,
      });
      expect(await versions(client, '/pausa')).toBe(2);
      expect(await versions(client, '/debate')).toBe(1);
      expect(await versions(client, '/otra')).toBe(1);
      // Once is enough: what says it already is as someone left it.
      await add(client, '/valores', ['Uno.']);
      await client.query(migration);
      await client.query(migration);
      expect(await versions(client, '/valores')).toBe(2);
    });
  });
});

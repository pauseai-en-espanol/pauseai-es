import type pg from 'pg';

import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { USERS } from './fixtures.js';

/**
 * The site's short texts in its other languages (ADR-0005 of the repository, migration site_texts). Each rule is
 * broken by a mutation in scripts/mutations/site-texts.json; who may write which is the matrix's.
 */

const FORBIDDEN = '42501';
const CHECK = '23514';
const TWICE = '23505';

const as = (client: pg.Client, user: string = USERS.publisher) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel: 'web' });
const add =
  'INSERT INTO app.site_texts (language, published, spanish, text) VALUES ($1, $2, $3, $4)';

/** What the site is given in a language: each text's words in Spanish, and what it says. */
const said = async (client: pg.Client, language: string) => {
  await actAs(client, 'pauseai_backoffice_public');
  return Object.fromEntries(
    (
      await client.query<{ spanish: string; text: string }>(
        'SELECT * FROM private.site_texts($1)',
        [language],
      )
    ).rows.map(({ spanish, text }) => [spanish, text]),
  );
};
const turn = (client: pg.Client, language: string, isOn = true) =>
  client.query('UPDATE app.site_languages SET shown = $2 WHERE language = $1', [language, isOn]);

describe('the site’s short texts', () => {
  it('are the site’s once published and while their language is on, each language with its own', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client);
      await client.query(add, ['gl', true, 'Menú', 'O menú']);
      await client.query(add, ['ca', false, 'Riesgos', 'Riscos']);
      expect(await said(client, 'ca')).toEqual({});
      await as(client);
      await turn(client, 'ca');
      expect(await said(client, 'ca')).toEqual({ Menú: 'Menú' });
      expect(await said(client, 'gl')).toEqual({});
      expect(await errorCode(client, 'SELECT * FROM app.site_texts')).toBe(FORBIDDEN);
    });
  });

  it('have one translation in each language, besides the one that is being changed', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client);
      expect(await errorCode(client, add, ['ca', false, 'Menú', 'Un altre'])).toBe(TWICE);
      expect(await errorCode(client, add, ['ca', true, 'Menú', 'Un altre'])).toBe(TWICE);
      // Longer than an index takes, which keeps them compressed: by chance, so that they aren't. Told apart by their end.
      const long = randomBytes(4000).toString('hex');
      await client.query(add, ['ca', false, `${long}uno`, 'Un']);
      await client.query(add, ['ca', false, `${long}dos`, 'Dos']);
    });
  });

  it('are never empty: a text without a translation has no row', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client);
      expect(await errorCode(client, add, ['ca', false, 'Riesgos', '  '])).toBe(CHECK);
      expect(await errorCode(client, add, ['ca', false, ' ', 'Riscos'])).toBe(CHECK);
    });
  });
});

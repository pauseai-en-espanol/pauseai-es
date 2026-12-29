import { createAuthPool } from '@backoffice/db/auth-pool';
import { createDatabase } from '@backoffice/db/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { buildApp } from '../src/app.js';
import { createAuth } from '../src/auth/auth.js';
import {
  browser,
  createAccount,
  deleteAccount,
  limiterAddress,
  PASSWORD,
  SECRET,
  STAFF_ORIGIN,
  testAddress,
  TOTP_ISSUER,
  totpCode,
} from './auth-fixtures.js';
import './db.js';

const env = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set. Copy .env.example to .env.`);
  }
  return value;
};

const authPool = createAuthPool({
  connectionString: env('TEST_AUTH_DATABASE_URL'),
  maxConnections: 4,
});
const superuser = createAuthPool({
  connectionString: env('TEST_SUPERUSER_DATABASE_URL'),
  maxConnections: 1,
});
const appDb = createDatabase({ connectionString: env('TEST_APP_DATABASE_URL'), maxConnections: 2 });

const app = buildApp({
  api: {
    auth: {
      auth: createAuth({
        pool: authPool,
        secret: SECRET,
        staffOrigin: STAFF_ORIGIN,
        totpIssuer: TOTP_ISSUER,
      }),
      staffOrigin: STAFF_ORIGIN,
    },
    app: appDb,
  },
});

const accounts: string[] = [];
const addresses: string[] = [];

const staffMember = async (...roles: string[]) => {
  const created = await createAccount(authPool);
  accounts.push(created.id);
  const address = testAddress();
  addresses.push(address);
  const who = browser(app, address);
  await who.send('POST', '/api/auth/sign-in/email', { email: created.email, password: PASSWORD });
  const { totpURI } = (
    await who.send('POST', '/api/auth/two-factor/enable', { password: PASSWORD })
  ).json<{ totpURI: string }>();
  await who.send('POST', '/api/auth/two-factor/verify-totp', { code: totpCode(totpURI) });
  await superuser.query(
    'INSERT INTO app.staff (user_id, display_name) SELECT id, name FROM auth.users WHERE id = $1',
    [created.id],
  );
  for (const role of roles) {
    await superuser.query('INSERT INTO app.staff_roles (user_id, role) VALUES ($1, $2)', [
      created.id,
      role,
    ]);
  }
  return { ...created, who };
};

/** Every name these tests make starts so, for the clean-up; all fictional. */
const unique = () => crypto.randomUUID().slice(0, 8);
const slugOf = () => `prueba-${unique()}`;

let outreacher: Awaited<ReturnType<typeof staffMember>>;
let colleague: Awaited<ReturnType<typeof staffMember>>;
let onboarder: Awaited<ReturnType<typeof staffMember>>;
let admin: Awaited<ReturnType<typeof staffMember>>;

beforeAll(async () => {
  await app.ready();
  outreacher = await staffMember('outreach');
  colleague = await staffMember('outreach');
  onboarder = await staffMember('onboarding');
  admin = await staffMember('admin');
});

afterAll(async () => {
  await superuser.query("SET session_replication_role = 'replica'");
  const campaigns = `(SELECT id FROM app.campaigns WHERE slug LIKE 'prueba-%')`;
  const contacts = `(SELECT id FROM app.contacts WHERE created_by = ANY ('{${accounts.join(',')}}'::uuid[]))`;
  await superuser.query(`DELETE FROM app.contact_events WHERE contact_id IN ${contacts}`);
  await superuser.query(`DELETE FROM app.campaign_targets WHERE campaign_id IN ${campaigns}
                            OR contact_id IN ${contacts}`);
  await superuser.query(`DELETE FROM app.campaign_templates WHERE campaign_id IN ${campaigns}`);
  await superuser.query("DELETE FROM app.campaigns WHERE slug LIKE 'prueba-%'");
  await superuser.query(`DELETE FROM app.contacts WHERE id IN ${contacts}`);
  const organisations = `(SELECT id FROM app.organisations WHERE name LIKE 'Prueba %')`;
  await superuser.query(
    `DELETE FROM app.organisation_notes WHERE organisation_id IN ${organisations}`,
  );
  await superuser.query(`DELETE FROM app.organisations WHERE id IN ${organisations}`);
  await superuser.query('DELETE FROM app.staff_roles WHERE user_id = ANY($1::uuid[])', [accounts]);
  await superuser.query('DELETE FROM app.staff WHERE user_id = ANY($1::uuid[])', [accounts]);
  await superuser.query("SET session_replication_role = 'origin'");
  for (const id of accounts) {
    await deleteAccount(authPool, id);
  }
  for (const address of addresses) {
    await authPool.query(
      `DELETE FROM rate_limits WHERE key LIKE $1 || '|%' OR key LIKE $2 || '|%'`,
      [address, limiterAddress(address)],
    );
  }
  await app.close();
  await appDb.destroy();
  await superuser.end();
  await authPool.end();
});

const newContact = async (fields: Record<string, unknown> = {}) => {
  const made = await outreacher.who.send('POST', '/api/outreach/contacts', {
    personName: 'Berta Ejemplo',
    role: 'Presidencia',
    emails: [`Berta.${unique()}@Ejemplo.test`],
    ...fields,
  });
  expect(made.statusCode).toBe(201);
  return made.json<{ id: string }>().id;
};

describe('organisations and contacts (M3)', () => {
  it('are outreach staff’s to keep, never onboarding staff’s', async () => {
    const org = await outreacher.who.send('POST', '/api/outreach/organisations', {
      name: `Prueba Sindicato ${unique()}`,
      kind: 'union',
      territory: 'Aragón',
      website: 'https://ejemplo.test',
    });
    expect(org.statusCode).toBe(201);
    const organisationId = org.json<{ id: string }>().id;
    const id = await newContact({
      organisationId,
      phones: ['612 345 678', ' ', '+34 612 345 678', '0034 976 000 000'],
      websites: ['https://ejemplo.test/berta'],
      socials: [
        'https://www.instagram.com/Berta.Ejemplo/?igsh=abc',
        ' ',
        'instagram.com/berta.ejemplo',
        '@berta@social.ejemplo.test',
      ],
    });

    const listed = await outreacher.who.send(
      'GET',
      `/api/outreach/contacts?q=${encodeURIComponent('Berta')}&kind=union&stage=to_contact`,
    );
    const summary = listed
      .json<{ contacts: Record<string, unknown>[] }>()
      .contacts.find((contact) => contact.id === id);
    expect(summary).toMatchObject({
      personName: 'Berta Ejemplo',
      organisation: { id: organisationId, kind: 'union' },
      stage: 'to_contact',
    });
    // Lists never carry contact details.
    expect(summary).not.toHaveProperty('emails');
    expect(listed.body).not.toContain('@ejemplo.test');

    const page = (await outreacher.who.send('GET', `/api/outreach/contacts/${id}`)).json<{
      contact: { emails: string[]; phones: string[]; websites: string[]; socials: string[] };
      timeline: { kind: string }[];
    }>();
    // Normalised as identities are, blanks dropped, each once.
    expect(page.contact.emails).toEqual([
      expect.stringMatching(/^berta\.[\da-f]{8}@ejemplo\.test$/u),
    ]);
    expect(page.contact).toMatchObject({
      phones: ['+34612345678', '+34976000000'],
      websites: ['https://ejemplo.test/berta'],
      socials: ['https://instagram.com/berta.ejemplo', 'https://social.ejemplo.test/@berta'],
    });
    expect(page.timeline.map((event) => event.kind)).toEqual(['created']);

    expect(
      (
        await outreacher.who.send('PATCH', `/api/outreach/contacts/${id}`, {
          stage: 'engaged',
          role: 'Secretaría',
        })
      ).statusCode,
    ).toBe(204);
    expect(
      (
        await outreacher.who.send('POST', `/api/outreach/contacts/${id}/notes`, {
          body: 'Una nota',
        })
      ).statusCode,
    ).toBe(201);
    const after = (await outreacher.who.send('GET', `/api/outreach/contacts/${id}`)).json<{
      contact: { stage: string };
      timeline: { kind: string; body: string | null }[];
    }>();
    expect(after.contact.stage).toBe('engaged');
    expect(after.timeline.map((event) => event.kind)).toEqual(
      expect.arrayContaining(['note', 'stage_changed']),
    );

    const orgPage = (
      await outreacher.who.send('GET', `/api/outreach/organisations/${organisationId}`)
    ).json<{ organisation: { kind: string }; contacts: { id: string }[] }>();
    expect(orgPage.organisation.kind).toBe('union');
    expect(orgPage.contacts.map((contact) => contact.id)).toEqual([id]);

    // Nobody's: the contact above has no owner yet; once someone takes it, it isn't.
    const nobodys = async () =>
      (await outreacher.who.send('GET', '/api/outreach/contacts?owner=none'))
        .json<{ contacts: { id: string }[] }>()
        .contacts.map((contact) => contact.id);
    expect(await nobodys()).toContain(id);
    expect(
      (
        await outreacher.who.send('PATCH', `/api/outreach/contacts/${id}`, {
          ownerId: outreacher.id,
        })
      ).statusCode,
    ).toBe(204);
    expect(await nobodys()).not.toContain(id);
    const mine = (await outreacher.who.send('GET', '/api/outreach/contacts?owner=me')).json<{
      contacts: { id: string }[];
    }>();
    expect(mine.contacts.map((contact) => contact.id)).toContain(id);

    expect((await onboarder.who.send('GET', '/api/outreach/contacts')).statusCode).toBe(403);
    expect((await onboarder.who.send('GET', `/api/outreach/contacts/${id}`)).statusCode).toBe(403);
  });

  it('are found by any 2 of their phone’s digits, however spaced, in Contactos and the search (PLAN R96)', async () => {
    // Letters only around the number, so no digit matches a name, an organisation or an email by chance.
    const tag = unique().replaceAll(/\d/gu, (digit) => 'ghijklmnop'.charAt(Number(digit)));
    const number = Math.floor(Math.random() * 1e8)
      .toString()
      .padStart(8, '0');
    // Their second phone is the one sought.
    const id = await newContact({
      personName: `Prueba Persona ${tag}`,
      phones: ['976 000 000', `6${number}`],
      emails: [`berta.${tag}@ejemplo.test`],
    });
    const other = await newContact({ emails: [`otra.${tag}@ejemplo.test`] });
    const contacts = new Set([id, other]);
    // Of this test's contacts only: one with no phone is never found by digits.
    const listed = async (q: string) =>
      (await outreacher.who.send('GET', `/api/outreach/contacts?q=${encodeURIComponent(q)}`))
        .json<{ contacts: { id: string }[] }>()
        .contacts.map((contact) => contact.id)
        .filter((found) => contacts.has(found));
    const spaced = `${number.slice(0, 2)} ${number.slice(2, 5)} ${number.slice(5)}`;
    for (const q of [
      `6${number}`,
      `+34 6${spaced}`,
      `0034 6${number}`,
      spaced,
      number.slice(-4),
      `${number.slice(-4, -2)} ${number.slice(-2)}`,
      `${number.slice(3, 4)}-${number.slice(4, 5)}`,
      number.slice(3, 5),
    ]) {
      expect(await listed(q), q).toEqual([id]);
    }
    // A single digit is no phone.
    expect(await listed(number.slice(-1))).toEqual([]);
    // An email, whole or in part, finds its contact too (PLAN R101).
    expect(await listed(`otra.${tag}`)).toEqual([other]);

    const found = async (q: string) =>
      (await outreacher.who.send('GET', `/api/search?q=${encodeURIComponent(q)}`))
        .json<{ contacts: { id: string }[] }>()
        .contacts.map((contact) => contact.id);
    expect(await found(spaced)).toContain(id);
    expect(await found(`+34 6${number}`)).toContain(id);
  });

  it('are found by a profile’s link or how its user name starts, never by its network (PLAN R123)', async () => {
    const tag = unique();
    const id = await newContact({
      personName: 'Berta Ejemplo',
      socials: [`https://www.tiktok.com/@berta.${tag}`, `https://linkedin.com/in/zeta-${tag}`],
    });
    const listed = async (q: string) =>
      (await outreacher.who.send('GET', `/api/outreach/contacts?q=${encodeURIComponent(q)}`))
        .json<{ contacts: { id: string }[] }>()
        .contacts.map((contact) => contact.id);
    for (const q of [
      `https://www.tiktok.com/@Berta.${tag}?lang=es`,
      `@berta.${tag}`,
      `berta.${tag.slice(0, 4)}`,
      `ZETA-${tag}`,
    ]) {
      expect(await listed(q), q).toContain(id);
    }
    for (const q of ['tiktok', 'linkedin', `https://x.com/zeta_${tag}`, tag]) {
      expect(await listed(q), q).not.toContain(id);
    }
    const found = (
      await outreacher.who.send('GET', `/api/search?q=${encodeURIComponent(`@berta.${tag}`)}`)
    ).json<{ contacts: { id: string }[] }>();
    expect(found.contacts.map((contact) => contact.id)).toEqual([id]);
  });

  it('keep notes on a timeline, an organisation’s too, each dated when it happened if not today (PLAN M5)', async () => {
    const org = await outreacher.who.send('POST', '/api/outreach/organisations', {
      name: `Prueba Fundación ${unique()}`,
      kind: 'ngo',
    });
    const organisationId = org.json<{ id: string }>().id;
    const id = await newContact({ organisationId });
    const note = (path: string, body: Record<string, unknown>) =>
      outreacher.who.send('POST', `/api/outreach/${path}/notes`, body);

    expect(
      (await note(`contacts/${id}`, { body: 'Nos vimos en una jornada', happenedOn: '2026-03-01' }))
        .statusCode,
    ).toBe(201);
    expect((await note(`contacts/${id}`, { body: 'Hoy' })).statusCode).toBe(201);
    const timeline = (await outreacher.who.send('GET', `/api/outreach/contacts/${id}`)).json<{
      timeline: { kind: string; body: string | null; happenedOn: string | null }[];
    }>().timeline;
    // By the day it happened: today's first, the one in March last, after the contact was created today.
    expect(timeline.map(({ kind, body, happenedOn }) => ({ kind, body, happenedOn }))).toEqual([
      { kind: 'note', body: 'Hoy', happenedOn: null },
      { kind: 'created', body: null, happenedOn: null },
      { kind: 'note', body: 'Nos vimos en una jornada', happenedOn: '2026-03-01' },
    ]);

    // Written today, then one from February: the day it happened orders them, not when they were written.
    expect(
      (await note(`organisations/${organisationId}`, { body: 'Quieren una charla' })).statusCode,
    ).toBe(201);
    expect(
      (
        await note(`organisations/${organisationId}`, {
          body: 'Su junta nos recibió',
          happenedOn: '2026-02-10',
        })
      ).statusCode,
    ).toBe(201);
    const page = (
      await outreacher.who.send('GET', `/api/outreach/organisations/${organisationId}`)
    ).json<{
      organisation: Record<string, unknown>;
      notes: { body: string; happenedOn: string | null; actor: { userId: string } }[];
    }>();
    expect(page.organisation).not.toHaveProperty('notes');
    expect(page.notes.map(({ body, happenedOn }) => ({ body, happenedOn }))).toEqual([
      { body: 'Quieren una charla', happenedOn: null },
      { body: 'Su junta nos recibió', happenedOn: '2026-02-10' },
    ]);
    expect(page.notes[0]?.actor.userId).toBe(outreacher.id);

    // Never a day to come, never empty; the notes field is the timeline's now; outsiders can't.
    const tomorrow = new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10);
    for (const path of [`contacts/${id}`, `organisations/${organisationId}`]) {
      expect((await note(path, { body: 'Mañana', happenedOn: tomorrow })).statusCode).toBe(422);
      expect((await note(path, { body: '  ' })).statusCode).toBe(400);
      expect((await note(path, { body: 'Una', happenedOn: '1 de marzo' })).statusCode).toBe(400);
    }
    expect(
      (
        await outreacher.who.send('PATCH', `/api/outreach/organisations/${organisationId}`, {
          notes: 'Otra',
        })
      ).statusCode,
    ).toBe(400);
    expect((await note(`organisations/${crypto.randomUUID()}`, { body: 'Nadie' })).statusCode).toBe(
      404,
    );
    expect(
      (
        await onboarder.who.send('POST', `/api/outreach/organisations/${organisationId}/notes`, {
          body: 'Yo',
        })
      ).statusCode,
    ).toBe(403);
  });

  it('may be someone at no organisation, but never nobody', async () => {
    const name = `Prueba Persona ${unique()}`;
    const id = await newContact({ personName: name });
    const contact = await outreacher.who.send('GET', `/api/outreach/contacts/${id}`);
    expect(contact.json<{ contact: unknown }>().contact).toMatchObject({
      organisation: null,
      organisationId: null,
      personName: name,
    });
    const listed = await outreacher.who.send(
      'GET',
      `/api/outreach/contacts?q=${encodeURIComponent(name)}`,
    );
    expect(listed.json<{ contacts: unknown[] }>().contacts).toEqual([
      expect.objectContaining({ id, organisation: null }),
    ]);
    // An organisation alone, its general inbox, is a contact too.
    const org = (
      await outreacher.who.send('POST', '/api/outreach/organisations', {
        name: `Prueba Medio ${unique()}`,
        kind: 'media',
      })
    ).json<{ id: string }>().id;
    const inbox = await outreacher.who.send('POST', '/api/outreach/contacts', {
      organisationId: org,
      emails: [`redaccion.${unique()}@ejemplo.test`],
    });
    expect(inbox.statusCode).toBe(201);
    for (const fields of [{}, { personName: ' ' }]) {
      const nobody = await outreacher.who.send('POST', '/api/outreach/contacts', fields);
      expect(nobody.json()).toEqual({ error: 'invalid', field: 'personName' });
    }
    const nameless = await outreacher.who.send('PATCH', `/api/outreach/contacts/${id}`, {
      personName: null,
    });
    expect(nameless.json()).toEqual({ error: 'invalid', field: 'personName' });
  });

  it('take valid emails, phones, webs and profiles only, ten of each at most', async () => {
    for (const [fields, field] of [
      [{ emails: ['bien@ejemplo.test', 'no-es-correo'] }, 'emails'],
      [{ phones: ['12'] }, 'phones'],
      [{ websites: ['ejemplo.test'] }, 'websites'],
      // A user name with no network, and a post.
      [{ socials: ['@berta'] }, 'socials'],
      [{ socials: ['https://x.com/berta/status/1'] }, 'socials'],
      [{ socials: Array.from({ length: 11 }, (_, n) => `https://x.com/berta_${n}`) }, undefined],
      [{ emails: Array.from({ length: 11 }, (_, n) => `n${n}@ejemplo.test`) }, undefined],
      [{ stage: 'qualified' }, undefined],
    ] as const) {
      const refused = await outreacher.who.send('POST', '/api/outreach/contacts', {
        personName: `Prueba Persona ${unique()}`,
        ...fields,
      });
      expect(refused.statusCode).toBe(400);
      if (field) {
        expect(refused.json()).toEqual({ error: 'invalid', field });
      }
    }
    // The old fields are gone (PLAN R101).
    for (const fields of [{ tier: 'A' }, { orgDisplay: 'Una' }, { reason: 'Porque sí' }]) {
      const refused = await outreacher.who.send('POST', '/api/outreach/contacts', {
        personName: `Prueba Persona ${unique()}`,
        ...fields,
      });
      expect(refused.statusCode).toBe(400);
    }
  });

  it('are erased by admins only, and stay erased', async () => {
    const id = await newContact();
    expect(
      (await outreacher.who.send('POST', `/api/outreach/contacts/${id}/erase`)).statusCode,
    ).toBe(403);
    expect((await admin.who.send('POST', `/api/outreach/contacts/${id}/erase`)).statusCode).toBe(
      204,
    );
    expect((await admin.who.send('POST', `/api/outreach/contacts/${id}/erase`)).statusCode).toBe(
      409,
    );
    const page = (await admin.who.send('GET', `/api/outreach/contacts/${id}`)).json<{
      contact: {
        personName: string | null;
        emails: string[];
        phones: string[];
        anonymised: boolean;
      };
    }>();
    expect(page.contact).toMatchObject({
      personName: null,
      emails: [],
      phones: [],
      anonymised: true,
    });
    expect(
      (await admin.who.send('PATCH', `/api/outreach/contacts/${id}`, { personName: 'Otra vez' }))
        .statusCode,
    ).toBe(404);
  });
});

describe('campaigns, letters and Siguiente (M3)', () => {
  it('write each letter from the campaign’s one template, hand it over, and record that it went', async () => {
    const created = await outreacher.who.send('POST', '/api/outreach/campaigns', {
      slug: slugOf(),
      name: 'Prueba de campaña',
      signature: 'Equipo de ejemplo',
      status: 'active',
    });
    expect(created.statusCode).toBe(201);
    const campaign = created.json<{ id: string }>().id;

    const unknownField = await outreacher.who.send(
      'PUT',
      `/api/outreach/campaigns/${campaign}/template`,
      { subject: 'Hola {{org}}', body: '{{saludo}} {{anchor}}', sources: [] },
    );
    expect(unknownField.json()).toEqual({ error: 'invalid', field: 'body', fields: ['anchor'] });
    const template = {
      subject: 'Para {{org}}',
      body: '{{saludo}}\n\nComo {{role}}, le escribimos.\n\n{{firma}}',
      maxWords: 200,
      sources: ['https://ejemplo.test/carta'],
    };
    // A first draft, then the letter: two versions of the campaign's one letter.
    for (const version of [{ ...template, body: '{{saludo}}\n\n{{firma}}' }, template]) {
      expect(
        (await outreacher.who.send('PUT', `/api/outreach/campaigns/${campaign}/template`, version))
          .statusCode,
      ).toBe(204);
    }

    const org = (
      await outreacher.who.send('POST', '/api/outreach/organisations', {
        name: `Prueba Sindicato ${unique()}`,
        kind: 'union',
      })
    ).json<{ id: string }>().id;
    const copy = `copia.${unique()}@ejemplo.test`;
    const ready = await newContact({
      organisationId: org,
      emails: [`Berta.${unique()}@Ejemplo.test`, copy],
      phones: ['+34 612 000 222', '976 000 000'],
    });
    // Erased once added: counted, never offered.
    const erased = await newContact();
    const added = await outreacher.who.send('POST', `/api/outreach/campaigns/${campaign}/targets`, {
      contactIds: [ready, erased],
    });
    expect(added.json()).toEqual({ added: 2 });
    expect(
      (
        await outreacher.who.send('POST', `/api/outreach/campaigns/${campaign}/targets`, {
          contactIds: [ready],
        })
      ).json(),
    ).toEqual({ added: 0 });
    expect(
      (await admin.who.send('POST', `/api/outreach/contacts/${erased}/erase`)).statusCode,
    ).toBe(204);

    const page = (await outreacher.who.send('GET', `/api/outreach/campaigns/${campaign}`)).json<{
      template: { subject: string; version: number };
      targets: { id: string; status: string; contact: { id: string } }[];
    }>();
    expect(page.template).toMatchObject({ subject: 'Para {{org}}', version: 2 });
    const targetOf = (contact: string) =>
      page.targets.find((target) => target.contact.id === contact)?.id ?? '';

    // Siguiente: the one that can go, with its letter; the erased one is counted, not offered.
    const next = (
      await outreacher.who.send('GET', `/api/outreach/next?campaign=${campaign}`)
    ).json<{
      target: { id: string };
      handover: {
        letter: { ok: boolean; subject: string; body: string; sources: string[] };
        to: string[];
        cc: string[];
        mailto: string;
        whatsapp: string;
        templateVersion: number;
      };
      remaining: number;
      blocked: number;
    }>();
    expect(next.target.id).toBe(targetOf(ready));
    expect(next).toMatchObject({ remaining: 1, blocked: 1 });
    // "Ahora no": left for later in this visit, it isn't offered again.
    expect(
      (
        await outreacher.who.send(
          'GET',
          `/api/outreach/next?campaign=${campaign}&skip=${targetOf(ready)}`,
        )
      ).json(),
    ).toMatchObject({ target: null, remaining: 0, blocked: 1 });
    expect(
      (await outreacher.who.send('GET', `/api/outreach/next?skip=no-es-un-id`)).statusCode,
    ).toBe(400);
    expect(next.handover.letter).toMatchObject({
      ok: true,
      body: expect.stringContaining(
        'Estimado/a Berta Ejemplo:\n\nComo Presidencia, le escribimos.',
      ),
      sources: ['https://ejemplo.test/carta'],
    });
    expect(next.handover.letter).toMatchObject({
      subject: expect.stringMatching(/^Para Prueba Sindicato /u),
    });
    // To the first email, the others in copy; by WhatsApp to the first phone.
    expect(next.handover.to).toEqual([expect.stringMatching(/^berta\.[\da-f]{8}@ejemplo\.test$/u)]);
    expect(next.handover.cc).toEqual([copy]);
    expect(next.handover.mailto).toMatch(/^mailto:berta\.[\da-f]{8}@ejemplo\.test\?cc=/u);
    expect(next.handover.whatsapp).toMatch(/^https:\/\/wa\.me\/34612000222\?text=/u);
    expect(next.handover.templateVersion).toBe(2);

    // The erased one is written to by nobody: no address, and it can't be made ready.
    const blocked = (
      await outreacher.who.send('GET', `/api/outreach/targets/${targetOf(erased)}/letter`)
    ).json<{ to: string[]; mailto: string | null; whatsapp: string | null }>();
    expect(blocked).toMatchObject({ to: [], mailto: null, whatsapp: null });
    expect(
      (
        await outreacher.who.send('PATCH', `/api/outreach/targets/${targetOf(erased)}`, {
          status: 'ready',
        })
      ).json(),
    ).toEqual({ error: 'erased' });

    // "Sí, enviado", once.
    const sent = await outreacher.who.send('POST', `/api/outreach/targets/${next.target.id}/sent`, {
      templateVersion: next.handover.templateVersion,
    });
    expect(sent.statusCode).toBe(204);
    expect(
      (await outreacher.who.send('POST', `/api/outreach/targets/${next.target.id}/sent`, {}))
        .statusCode,
    ).toBe(409);
    const contact = (await outreacher.who.send('GET', `/api/outreach/contacts/${ready}`)).json<{
      contact: { stage: string };
      targets: { status: string; sentAt: string | null }[];
    }>();
    expect(contact.contact.stage).toBe('contacted');
    expect(contact.targets[0]).toMatchObject({ status: 'sent', sentAt: expect.any(String) });
    expect(
      (await outreacher.who.send('GET', `/api/outreach/next?campaign=${campaign}`)).json(),
    ).toMatchObject({ target: null, remaining: 0, blocked: 1 });

    // Someone written to stays.
    expect(
      (await outreacher.who.send('DELETE', `/api/outreach/targets/${next.target.id}`)).json(),
    ).toEqual({ error: 'sent' });
    expect(
      (await outreacher.who.send('DELETE', `/api/outreach/targets/${targetOf(erased)}`)).statusCode,
    ).toBe(204);

    // Plantillas: the preview for anyone, a target or not.
    const preview = await outreacher.who.send(
      'GET',
      `/api/outreach/campaigns/${campaign}/preview?contact=${ready}`,
    );
    expect(preview.json<{ letter: { ok: boolean } }>().letter.ok).toBe(true);
    // A campaign with no letter yet: nothing to open in a mail client, though the address is there.
    const unwritten = (
      await outreacher.who.send('POST', '/api/outreach/campaigns', {
        slug: slugOf(),
        name: 'Prueba sin carta',
      })
    ).json<{ id: string }>().id;
    expect(
      (
        await outreacher.who.send(
          'GET',
          `/api/outreach/campaigns/${unwritten}/preview?contact=${ready}`,
        )
      ).json(),
    ).toMatchObject({
      letter: { ok: false, problems: [{ kind: 'noTemplate' }] },
      to: [expect.stringMatching(/@ejemplo\.test$/u)],
      mailto: null,
      whatsapp: null,
    });

    const listed = (await outreacher.who.send('GET', '/api/outreach/campaigns')).json<{
      campaigns: { id: string; counts: Record<string, number> }[];
    }>();
    expect(listed.campaigns.find((c) => c.id === campaign)?.counts).toEqual({ sent: 1 });
    expect((await onboarder.who.send('GET', '/api/outreach/campaigns')).statusCode).toBe(403);
  });

  it('let one person take a target, so Siguiente offers it to nobody else, and keep its history', async () => {
    const campaign = (
      await outreacher.who.send('POST', '/api/outreach/campaigns', {
        slug: slugOf(),
        name: 'Prueba de reparto',
        status: 'active',
        signature: 'Firma',
      })
    ).json<{ id: string }>().id;
    // An empty signature stays empty, never null.
    expect(
      (await outreacher.who.send('PATCH', `/api/outreach/campaigns/${campaign}`, { signature: '' }))
        .statusCode,
    ).toBe(204);
    await outreacher.who.send('PUT', `/api/outreach/campaigns/${campaign}/template`, {
      subject: 'Asunto',
      body: '{{saludo}}',
      sources: [],
    });
    const contact = await newContact();
    await outreacher.who.send('POST', `/api/outreach/campaigns/${campaign}/targets`, {
      contactIds: [contact],
    });
    const colleague = await staffMember('outreach');
    const next = (who: typeof outreacher) =>
      who.who
        .send('GET', `/api/outreach/next?campaign=${campaign}`)
        .then((answer) => answer.json<{ target: { id: string } | null }>());
    const offered = (await next(outreacher)).target?.id ?? '';
    expect((await next(colleague)).target?.id).toBe(offered);

    // Taken by one: the other isn't offered it, can't take it, and can't record it as sent.
    expect(
      (await outreacher.who.send('POST', `/api/outreach/targets/${offered}/claim`)).statusCode,
    ).toBe(204);
    expect((await next(colleague)).target).toBeNull();
    expect(
      (await colleague.who.send('POST', `/api/outreach/targets/${offered}/claim`)).json(),
    ).toEqual({ error: 'taken' });
    expect(
      (await colleague.who.send('POST', `/api/outreach/targets/${offered}/sent`, {})).json(),
    ).toEqual({ error: 'taken' });

    // Sent, with a template version the campaign never had: the send is kept, the version isn't.
    expect(
      (
        await outreacher.who.send('POST', `/api/outreach/targets/${offered}/sent`, {
          templateVersion: 99,
        })
      ).statusCode,
    ).toBe(204);
    const kept = await superuser.query(
      'SELECT status::text, template_version FROM app.campaign_targets WHERE id = $1',
      [offered],
    );
    expect(kept.rows[0]).toEqual({ status: 'sent', template_version: null });
    // Written to: it never goes back to the queue.
    expect(
      (
        await outreacher.who.send('PATCH', `/api/outreach/targets/${offered}`, {
          status: 'pending',
        })
      ).json(),
    ).toEqual({ error: 'sent' });
    expect((await next(outreacher)).target).toBeNull();
  });

  it('refuse a slug already taken', async () => {
    const slug = slugOf();
    expect(
      (await outreacher.who.send('POST', '/api/outreach/campaigns', { slug, name: 'Una' }))
        .statusCode,
    ).toBe(201);
    expect(
      (await outreacher.who.send('POST', '/api/outreach/campaigns', { slug, name: 'Otra' })).json(),
    ).toMatchObject({ error: 'taken' });
  });
});

describe('private records, "Solo yo" (PLAN M5, step 6)', () => {
  type Page = {
    contact: { private: boolean; emails: string[] };
    timeline: { kind: string; body: string | null; private: boolean }[];
  };
  const page = async (who: typeof outreacher, id: string) =>
    (await who.who.send('GET', `/api/outreach/contacts/${id}`)).json<Page>();
  const listed = async (who: typeof outreacher, query = '') =>
    (await who.who.send('GET', `/api/outreach/contacts${query}`))
      .json<{ contacts: { id: string; private: boolean }[] }>()
      .contacts.map((contact) => contact.id);

  it('are their own person’s alone: nobody else on the team sees them, an admin neither', async () => {
    const email = `privada.${unique()}@ejemplo.test`;
    const id = await newContact({ emails: [email], private: true });
    expect((await page(outreacher, id)).contact.private).toBe(true);
    expect(await listed(outreacher, '?visibility=private')).toContain(id);
    expect(await listed(outreacher, '?visibility=team')).not.toContain(id);
    for (const other of [colleague, admin]) {
      expect(await listed(other)).not.toContain(id);
      expect((await other.who.send('GET', `/api/outreach/contacts/${id}`)).statusCode).toBe(404);
      expect(
        (await other.who.send('PATCH', `/api/outreach/contacts/${id}`, { stage: 'contacted' }))
          .statusCode,
      ).toBe(404);
      expect(
        (await other.who.send('POST', `/api/outreach/contacts/${id}/notes`, { body: 'Hola' }))
          .statusCode,
      ).toBe(404);
    }
    // Nor do they block anyone: a colleague's team contact with the same address just goes in.
    const theirs = await colleague.who.send('POST', '/api/outreach/contacts', {
      personName: 'Prueba Periodista',
      emails: [email],
    });
    expect(theirs.statusCode).toBe(201);
  });

  it('keep private notes on a team contact, and once shared stay the team’s', async () => {
    const id = await newContact();
    const note = (body: Record<string, unknown>) =>
      outreacher.who.send('POST', `/api/outreach/contacts/${id}/notes`, body);
    expect((await note({ body: 'Para el equipo' })).statusCode).toBe(201);
    expect((await note({ body: 'Solo para mí', private: true })).statusCode).toBe(201);
    const notes = async (who: typeof outreacher) =>
      (await page(who, id)).timeline
        .filter((event) => event.kind === 'note')
        .map(({ body, private: isPrivate }) => ({ body, private: isPrivate }));
    expect(await notes(outreacher)).toEqual(
      expect.arrayContaining([
        { body: 'Para el equipo', private: false },
        { body: 'Solo para mí', private: true },
      ]),
    );
    expect(await notes(colleague)).toEqual([{ body: 'Para el equipo', private: false }]);
    expect(
      (
        await outreacher.who.send('PATCH', `/api/outreach/contacts/${id}`, { private: true })
      ).json(),
    ).toEqual({ error: 'shared' });
  });

  it('are shared when their person says, into a team contact that is the same person if there is one', async () => {
    const email = `doble.${unique()}@ejemplo.test`;
    const other = `otra.${unique()}@ejemplo.test`;
    const mine = await newContact({ emails: [other], private: true });
    const team = await newContact({ emails: [email] });
    await outreacher.who.send('PATCH', `/api/outreach/contacts/${mine}`, {
      emails: [other, email],
    });
    await outreacher.who.send('POST', `/api/outreach/contacts/${mine}/notes`, {
      body: 'Lo que hablamos',
    });
    const matches = (
      await outreacher.who.send('GET', `/api/outreach/contacts/${mine}/matches`)
    ).json<{ contacts: { id: string }[] }>().contacts;
    expect(matches.map((contact) => contact.id)).toEqual([team]);
    // Only its own person merges it.
    expect(
      (
        await colleague.who.send('POST', `/api/outreach/contacts/${mine}/merge`, { into: team })
      ).json(),
    ).toEqual({ error: 'stale' });
    expect(
      (await outreacher.who.send('POST', `/api/outreach/contacts/${mine}/merge`, { into: team }))
        .statusCode,
    ).toBe(204);
    expect((await outreacher.who.send('GET', `/api/outreach/contacts/${mine}`)).statusCode).toBe(
      404,
    );
    const merged = await page(outreacher, team);
    // The team's address stays first; the private one's own joins it.
    expect(merged.contact).toMatchObject({ emails: [email, other] });
    expect(merged.timeline.map((event) => [event.kind, event.private])).toEqual(
      expect.arrayContaining([
        ['shared', false],
        ['note', true],
      ]),
    );
    expect((await page(colleague, team)).timeline.map((event) => event.kind)).not.toContain('note');

    // Sharing without a match: the contact becomes the team's, and its timeline says so.
    const alone = await newContact({ private: true });
    expect(
      (await outreacher.who.send('PATCH', `/api/outreach/contacts/${alone}`, { private: false }))
        .statusCode,
    ).toBe(204);
    expect((await page(colleague, alone)).timeline.map((event) => event.kind)).toEqual(['shared']);
  });

  it('are the same person as a team contact with one of their profiles (PLAN R123)', async () => {
    const user = `doble_${unique().slice(0, 8)}`;
    const own = `propia_${unique().slice(0, 8)}`;
    const mine = await newContact({
      socials: [`https://threads.net/@${own}`, `https://twitter.com/${user}`],
      private: true,
    });
    const team = await newContact({ socials: [`https://x.com/${user}/`] });
    const matches = (
      await outreacher.who.send('GET', `/api/outreach/contacts/${mine}/matches`)
    ).json<{ contacts: { id: string }[] }>().contacts;
    expect(matches.map((contact) => contact.id)).toEqual([team]);
    await outreacher.who.send('POST', `/api/outreach/contacts/${mine}/merge`, { into: team });
    expect((await page(outreacher, team)).contact).toMatchObject({
      socials: [`https://x.com/${user}`, `https://threads.com/@${own}`],
    });
  });

  it('take their notes along when shared or merged, if their person ticks it (PLAN R52)', async () => {
    const notesSeenBy = async (who: typeof outreacher, id: string) =>
      (await page(who, id)).timeline
        .filter((event) => event.kind === 'note')
        .map((event) => event.body);

    const alone = await newContact({ private: true });
    await outreacher.who.send('POST', `/api/outreach/contacts/${alone}/notes`, {
      body: 'Lo que hablamos a solas',
    });
    expect(
      (
        await outreacher.who.send('PATCH', `/api/outreach/contacts/${alone}`, {
          private: false,
          shareHistory: true,
        })
      ).statusCode,
    ).toBe(204);
    expect(await notesSeenBy(colleague, alone)).toEqual(['Lo que hablamos a solas']);

    const email = `historial.${unique()}@ejemplo.test`;
    const mine = await newContact({
      emails: [`mia.${unique()}@ejemplo.test`, email],
      private: true,
    });
    const team = await newContact({ emails: [email] });
    await outreacher.who.send('POST', `/api/outreach/contacts/${mine}/notes`, {
      body: 'Antes de fusionar',
    });
    expect(
      (
        await outreacher.who.send('POST', `/api/outreach/contacts/${mine}/merge`, {
          into: team,
          shareHistory: true,
        })
      ).statusCode,
    ).toBe(204);
    expect(await notesSeenBy(colleague, team)).toEqual(['Antes de fusionar']);

    const org = (
      await outreacher.who.send('POST', '/api/outreach/organisations', {
        name: `Prueba Historial ${unique()}`,
        kind: 'ngo',
        private: true,
      })
    ).json<{ id: string }>().id;
    await outreacher.who.send('POST', `/api/outreach/organisations/${org}/notes`, {
      body: 'De la organización',
    });
    await outreacher.who.send('PATCH', `/api/outreach/organisations/${org}`, {
      private: false,
      shareHistory: true,
    });
    const orgNotes = (await colleague.who.send('GET', `/api/outreach/organisations/${org}`)).json<{
      notes: { body: string }[];
    }>().notes;
    expect(orgNotes.map((note) => note.body)).toEqual(['De la organización']);
  });

  it('keep a team contact out of a private organisation, and campaigns to team contacts', async () => {
    const org = (
      await outreacher.who.send('POST', '/api/outreach/organisations', {
        name: `Prueba Privada ${unique()}`,
        kind: 'ngo',
        private: true,
      })
    ).json<{ id: string }>().id;
    const orgs = async (who: typeof outreacher) =>
      (await who.who.send('GET', '/api/outreach/organisations?visibility=private'))
        .json<{ organisations: { id: string; private: boolean }[] }>()
        .organisations.map((organisation) => organisation.id);
    expect(await orgs(outreacher)).toContain(org);
    expect(await orgs(colleague)).not.toContain(org);
    expect(
      (await outreacher.who.send('POST', '/api/outreach/contacts', { organisationId: org })).json(),
    ).toEqual({ error: 'organisationPrivate' });

    const campaign = (
      await outreacher.who.send('POST', '/api/outreach/campaigns', {
        slug: slugOf(),
        name: 'Prueba privada',
      })
    ).json<{ id: string }>().id;
    const mine = await newContact({ private: true });
    const added = await outreacher.who.send('POST', `/api/outreach/campaigns/${campaign}/targets`, {
      contactIds: [mine],
    });
    expect(added.json()).toEqual({ added: 0 });
  });

  it('reach a rights request through admins, and a departed member’s go to whoever an admin chooses', async () => {
    const email = `derechos.${unique()}@ejemplo.test`;
    const id = (
      await colleague.who.send('POST', '/api/outreach/contacts', {
        personName: 'Prueba Derechos',
        emails: [email],
        private: true,
      })
    ).json<{ id: string }>().id;
    await colleague.who.send('POST', `/api/outreach/contacts/${id}/notes`, {
      body: 'Nos contó algo',
    });

    expect((await outreacher.who.send('GET', `/api/outreach/rights?q=${email}`)).statusCode).toBe(
      403,
    );
    const found = (
      await admin.who.send(
        'GET',
        `/api/outreach/rights?q=${encodeURIComponent(email.toUpperCase())}`,
      )
    ).json<{ contacts: { id: string; private: boolean }[] }>().contacts;
    expect(found).toEqual([expect.objectContaining({ id, private: true })]);
    const exported = await admin.who.send('GET', `/api/outreach/contacts/${id}/export`);
    expect(exported.statusCode).toBe(200);
    expect(exported.headers['content-disposition']).toContain('attachment');
    expect(exported.body).toContain('Nos contó algo');
    expect(exported.body).not.toContain(colleague.id);
    expect(
      (
        await superuser.query(
          "SELECT count(*)::int AS n FROM app.exports WHERE kind = 'contact_json' AND filter->>'contact' = $1",
          [id],
        )
      ).rows,
    ).toEqual([{ n: 1 }]);

    // The colleague leaves: their records wait, counted, until an admin hands them over.
    expect(
      (await admin.who.send('PATCH', `/api/staff/${colleague.id}`, { active: false })).statusCode,
    ).toBe(204);
    const records = (await admin.who.send('GET', '/api/staff/private-records')).json<{
      records: { userId: string; contacts: number; notes: number }[];
    }>().records;
    expect(records.find((record) => record.userId === colleague.id)).toMatchObject({
      contacts: 1,
      notes: 1,
    });
    expect((await outreacher.who.send('GET', '/api/staff/private-records')).statusCode).toBe(403);
    const handOver = (to: string, from = colleague.id) =>
      admin.who.send('POST', `/api/staff/${from}/private-records`, { to });
    expect((await handOver(onboarder.id)).json()).toEqual({ error: 'heir' });
    expect((await handOver(admin.id, outreacher.id)).json()).toEqual({ error: 'stillActive' });
    expect((await handOver(outreacher.id)).json()).toMatchObject({ moved: expect.any(Number) });
    expect((await page(outreacher, id)).contact.private).toBe(true);
    expect(
      (await admin.who.send('PATCH', `/api/staff/${colleague.id}`, { active: true })).statusCode,
    ).toBe(204);
  });
});

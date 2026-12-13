import type pg from 'pg';

import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { MAILINGS, PEOPLE, tokenHash, type UserKey, USERS } from './fixtures.js';

/**
 * Emails to members (ADR-0007; member emails spec, step E1): who may get one, the press, delivery's claim and close,
 * and the link that says no. People here are made as superuser, fictional, in a transaction that is rolled back.
 */

const asStaff = (
  client: pg.Client,
  user: UserKey,
  channel: 'web' | 'bot' = 'web',
  aal: 1 | 2 = 2,
) => actAs(client, 'pauseai_backoffice_app', { userId: USERS[user], aal, channel });
/** The API's and the job's delivery: the app role, outside any actor. */
const asDelivery = (client: pg.Client) => actAs(client, 'pauseai_backoffice_app');
const asSuperuser = (client: pg.Client) => client.query('RESET ROLE');

/** A person, with emails (the first verified if said), as superuser. */
const person = async (
  client: pg.Client,
  {
    name = 'Persona de ejemplo',
    stage = 'new',
    emails = [],
    verified = [],
  }: { name?: string | null; stage?: string; emails?: string[]; verified?: string[] } = {},
): Promise<string> => {
  await asSuperuser(client);
  const { rows } = await client.query<{ id: string }>(
    `INSERT INTO app.people (full_name, stage) VALUES ($1, $2::app.stage) RETURNING id`,
    [name, stage],
  );
  const id = rows[0]!.id;
  for (const email of emails) {
    await client.query(
      `INSERT INTO app.identities (person_id, kind, value, source, verified) VALUES ($1, 'email', $2, 'manual', $3)`,
      [id, email, verified.includes(email)],
    );
  }
  return id;
};

/** Their answer to email, given at `at` (an SQL expression), as the census records it. */
const answer = async (client: pg.Client, who: string, granted: boolean, at = 'now()') => {
  await asSuperuser(client);
  await client.query(
    `INSERT INTO app.consents (person_id, kind, granted, wording_version, source, given_at)
     VALUES ($1, 'email', $2, 'v1', 'census', ${at})`,
    [who, granted],
  );
};

const audience = async (client: pg.Client, ids: string[], user: UserKey = 'adminA') => {
  await asStaff(client, user);
  const { rows } = await client.query<{
    person_id: string;
    identity_id: string | null;
    left_out: string | null;
    refused: boolean;
  }>('SELECT * FROM private.mailing_audience($1::uuid[])', [ids]);
  await asSuperuser(client);
  return rows;
};

const identityOf = async (client: pg.Client, value: string): Promise<string> =>
  (await client.query<{ id: string }>('SELECT id FROM app.identities WHERE value = $1', [value]))
    .rows[0]!.id;

/** A draft, as adminA writes it in the staff app. */
const draft = async (
  client: pg.Client,
  body = 'Hola, {nombre}: te esperamos.',
): Promise<string> => {
  await asStaff(client, 'adminA');
  const { rows } = await client.query<{ id: string }>(
    `INSERT INTO app.mailings (subject, body) VALUES ('Reunión de bienvenida', $1) RETURNING id`,
    [body],
  );
  await asSuperuser(client);
  return rows[0]!.id;
};

/** The press, as `user`: how many it went to, or the SQLSTATE it failed with. */
const queue = async (
  client: pg.Client,
  mailing: string,
  people: string[],
  user: UserKey = 'adminA',
  channel: 'web' | 'bot' = 'web',
  aal: 1 | 2 = 2,
): Promise<number | string> => {
  await asStaff(client, user, channel, aal);
  try {
    const code = await errorCode(client, 'SELECT private.queue_mailing($1, $2::uuid[])', [
      mailing,
      people,
    ]);
    if (code) {
      return code;
    }
    const { rows } = await client.query<{ n: number }>(
      'SELECT count(*)::int AS n FROM app.mailing_recipients WHERE mailing_id = $1',
      [mailing],
    );
    return rows[0]!.n;
  } finally {
    await asSuperuser(client);
  }
};

const hash = (n: number): string => n.toString(16).padStart(64, '0');
let tokens = 0;

interface Claimed {
  recipient_id: string;
  token_hash: string;
  address: string;
  name: string | null;
  subject: string;
  body: string;
  body_nameless: string | null;
  reply_to: string | null;
  from_name: string | null;
}

const claim = async (client: pg.Client, count: number, dailyLimit = 100): Promise<Claimed[]> => {
  await asDelivery(client);
  try {
    const { rows } = await client.query<Claimed>(
      'SELECT * FROM private.mailing_claim($1::text[], $2)',
      [Array.from({ length: count }, () => hash((tokens += 1))), dailyLimit],
    );
    return rows;
  } finally {
    await asSuperuser(client);
  }
};

const done = async (
  client: pg.Client,
  recipient: string,
  outcome: string,
  failure: string | null = null,
): Promise<boolean> => {
  await asDelivery(client);
  try {
    const { rows } = await client.query<{ ok: boolean }>(
      'SELECT private.mailing_done($1, $2, $3) AS ok',
      [recipient, outcome, failure],
    );
    return rows[0]!.ok;
  } finally {
    await asSuperuser(client);
  }
};

const recipients = async (client: pg.Client, mailing: string) =>
  (
    await client.query<{
      id: string;
      person_id: string;
      identity_id: string | null;
      status: string;
      reason: string | null;
      tries: number;
      failure: string | null;
      token_hash: string | null;
    }>(
      `SELECT id, person_id, identity_id, status::text, reason, tries, failure, token_hash
         FROM app.mailing_recipients WHERE mailing_id = $1 ORDER BY id`,
      [mailing],
    )
  ).rows;

const mailing = async (client: pg.Client, id: string) =>
  (
    await client.query<{
      status: string;
      sent_by: string | null;
      sent_at: Date | null;
      stopped_by: string | null;
      stopped_at: Date | null;
    }>(
      'SELECT status::text, sent_by, sent_at, stopped_by, stopped_at FROM app.mailings WHERE id = $1',
      [id],
    )
  ).rows[0]!;

describe('who may get an email (member emails spec §4)', () => {
  it('goes to a verified address before the rest, then the oldest', async () => {
    await inRolledBackTransaction(async (client) => {
      const both = await person(client, {
        emails: ['primera@ejemplo.test', 'verificada@ejemplo.test'],
        verified: ['verificada@ejemplo.test'],
      });
      const two = await person(client, { emails: ['antigua@ejemplo.test', 'nueva@ejemplo.test'] });
      const rows = await audience(client, [both, two]);
      const by = new Map(rows.map((row) => [row.person_id, row]));
      expect(by.get(both)?.identity_id).toBe(await identityOf(client, 'verificada@ejemplo.test'));
      expect(by.get(two)?.identity_id).toBe(await identityOf(client, 'antigua@ejemplo.test'));
      expect(rows.every((row) => row.left_out === null)).toBe(true);
    });
  });

  it('leaves out, and says why: erased, a tombstone, Baja, Descartado, a "no" to email, no email', async () => {
    await inRolledBackTransaction(async (client) => {
      const left = await person(client, { stage: 'left', emails: ['baja@ejemplo.test'] });
      const discarded = await person(client, {
        stage: 'discarded',
        emails: ['descartada@ejemplo.test'],
      });
      const refused = await person(client, { emails: ['no@ejemplo.test'] });
      await answer(client, refused, false);
      const none = await person(client);
      const erased = await person(client, { emails: ['borrada@ejemplo.test'] });
      await asStaff(client, 'adminA');
      await client.query('SELECT private.anonymise_person($1)', [erased]);
      const rows = await audience(client, [
        left,
        discarded,
        refused,
        none,
        erased,
        PEOPLE.anaDuplicate,
      ]);
      const why = Object.fromEntries(rows.map((row) => [row.person_id, row.left_out]));
      expect(why).toEqual({
        [left]: 'left',
        [discarded]: 'discarded',
        [refused]: 'refused',
        [none]: 'no_email',
        [erased]: 'erased',
        [PEOPLE.anaDuplicate]: 'merged',
      });
      expect(rows.every((row) => row.identity_id === null)).toBe(true);
    });
  });

  it('reads the latest answer to email, by when it was given, in the person and whoever was merged into them', async () => {
    await inRolledBackTransaction(async (client) => {
      const changedMind = await person(client, { emails: ['cambio@ejemplo.test'] });
      await answer(client, changedMind, true, "now() - interval '1 day'");
      await answer(client, changedMind, false, "now() - interval '2 days'");
      const saidNoLast = await person(client, { emails: ['ultimo@ejemplo.test'] });
      await answer(client, saidNoLast, true, "now() - interval '2 days'");
      await answer(client, saidNoLast, false, "now() - interval '1 day'");
      // A "no" on a record later merged into them is still theirs.
      const survivor = await person(client, { emails: ['superviviente@ejemplo.test'] });
      const duplicate = await person(client);
      await answer(client, duplicate, false);
      await client.query('UPDATE app.people SET merged_into = $1 WHERE id = $2', [
        survivor,
        duplicate,
      ]);
      const rows = await audience(client, [changedMind, saidNoLast, survivor]);
      const why = Object.fromEntries(
        rows.map((row) => [row.person_id, [row.left_out, row.refused]]),
      );
      expect(why).toEqual({
        [changedMind]: [null, false],
        [saidNoLast]: ['refused', true],
        [survivor]: ['refused', true],
      });
    });
  });

  it('answers through the staff app only of whom the caller may see: nothing for outreach', async () => {
    await inRolledBackTransaction(async (client) => {
      const someone = await person(client, { emails: ['alguien@ejemplo.test'] });
      expect(await audience(client, [someone], 'onboarder')).toHaveLength(1);
      expect(await audience(client, [someone], 'outreacher')).toEqual([]);
    });
  });
});

describe('the press (member emails spec §6)', () => {
  it('queues whoever may get it, at their address, and sends the email, stamped with its sender', async () => {
    await inRolledBackTransaction(async (client) => {
      const one = await person(client, { emails: ['uno@ejemplo.test'] });
      const two = await person(client, { emails: ['dos@ejemplo.test'] });
      const gone = await person(client, { stage: 'left', emails: ['fuera@ejemplo.test'] });
      const id = await draft(client);
      expect(await queue(client, id, [one, two, gone, PEOPLE.ana])).toBe(2);
      const rows = await recipients(client, id);
      const byPerson = Object.fromEntries(
        rows.map((row) => [row.person_id, [row.status, row.tries]]),
      );
      expect(byPerson).toEqual({ [one]: ['queued', 0], [two]: ['queued', 0] });
      expect(rows.find((row) => row.person_id === one)?.identity_id).toBe(
        await identityOf(client, 'uno@ejemplo.test'),
      );
      const sent = await mailing(client, id);
      expect(sent.status).toBe('sending');
      expect(sent.sent_by).toBe(USERS.adminA);
      expect(sent.sent_at).not.toBeNull();
    });
  });

  it('is an active admin’s, through the staff app, with the second factor', async () => {
    await inRolledBackTransaction(async (client) => {
      const one = await person(client, { emails: ['uno@ejemplo.test'] });
      const id = await draft(client);
      expect(await queue(client, id, [one], 'onboarder')).toBe('42501');
      expect(await queue(client, id, [one], 'adminA', 'bot')).toBe('42501');
      expect(await queue(client, id, [one], 'adminA', 'web', 1)).toBe('42501');
      expect(await queue(client, id, [one], 'adminB')).toBe(1);
    });
  });

  it('refuses an email that went out, an audience of nobody, and more than 5,000 people', async () => {
    await inRolledBackTransaction(async (client) => {
      const one = await person(client, { emails: ['uno@ejemplo.test'] });
      expect(await queue(client, MAILINGS.sending, [one])).toBe('55000');
      const id = await draft(client);
      expect(await queue(client, id, [PEOPLE.ana])).toBe('21000');
      expect(await queue(client, id, [])).toBe('21000');
      const many = Array.from({ length: 5001 }, () => PEOPLE.ana);
      expect(await queue(client, id, many)).toBe('22023');
      expect((await mailing(client, id)).status).toBe('draft');
    });
  });
});

describe('an email (member emails spec §3)', () => {
  const write = async (
    client: pg.Client,
    {
      subject = 'Asunto',
      body,
      bodyNameless = null,
    }: { subject?: string; body: string; bodyNameless?: string | null },
  ) => {
    await asStaff(client, 'adminA');
    try {
      return await errorCode(
        client,
        'INSERT INTO app.mailings (subject, body, body_nameless) VALUES ($1, $2, $3)',
        [subject, body, bodyNameless],
      );
    } finally {
      await asSuperuser(client);
    }
  };

  it('takes {nombre} alone, a version without a name only when it names someone, and a plain subject', async () => {
    await inRolledBackTransaction(async (client) => {
      expect(await write(client, { body: 'Hola, {nombre}.' })).toBeNull();
      expect(await write(client, { body: 'Hola, {nombre}.', bodyNameless: 'Hola.' })).toBeNull();
      expect(await write(client, { body: 'Hola, {name}.' })).toBe('23514');
      expect(await write(client, { body: 'Hola {.' })).toBe('23514');
      expect(
        await write(client, { body: 'Hola, {nombre}.', bodyNameless: 'Hola, {nombre}.' }),
      ).toBe('23514');
      expect(await write(client, { body: 'Hola.', bodyNameless: 'Hola.' })).toBe('23514');
      expect(await write(client, { subject: 'Hola, {nombre}', body: 'Hola.' })).toBe('23514');
      expect(await write(client, { subject: 'Dos\nlíneas', body: 'Hola.' })).toBe('23514');
    });
  });

  it('changes while a draft; once sending, only stops, stamped with who stopped it', async () => {
    await inRolledBackTransaction(async (client) => {
      const id = await draft(client);
      await asStaff(client, 'adminA');
      expect(
        await errorCode(client, "UPDATE app.mailings SET subject = 'Otro' WHERE id = $1", [id]),
      ).toBeNull();
      expect(
        await errorCode(client, "UPDATE app.mailings SET status = 'sending' WHERE id = $1", [id]),
      ).toBe('23001');
      const sending = MAILINGS.sending;
      expect(
        await errorCode(client, "UPDATE app.mailings SET subject = 'Otro' WHERE id = $1", [
          sending,
        ]),
      ).toBe('23001');
      expect(
        await errorCode(client, "UPDATE app.mailings SET status = 'sent' WHERE id = $1", [sending]),
      ).toBe('23001');
      await asStaff(client, 'adminB');
      expect(
        await errorCode(client, "UPDATE app.mailings SET status = 'stopped' WHERE id = $1", [
          sending,
        ]),
      ).toBeNull();
      await asSuperuser(client);
      const stopped = await mailing(client, sending);
      expect([stopped.status, stopped.stopped_by]).toEqual(['stopped', USERS.adminB]);
      expect(stopped.stopped_at).not.toBeNull();
    });
  });
});

describe('delivery (member emails spec §6)', () => {
  /** A sent email to the given people, through the press. */
  const sending = async (client: pg.Client, people: string[]): Promise<string> => {
    const id = await draft(client);
    expect(await queue(client, id, people)).toBe(people.length);
    return id;
  };

  it('is outside any actor: the staff app and the bot can neither claim nor close', async () => {
    await inRolledBackTransaction(async (client) => {
      await asStaff(client, 'adminA');
      expect(
        await errorCode(client, 'SELECT * FROM private.mailing_claim($1::text[], 10)', [[hash(1)]]),
      ).toBe('42501');
      expect(
        await errorCode(client, "SELECT private.mailing_done($1, 'sent')", [MAILINGS.recipient]),
      ).toBe('42501');
      await asStaff(client, 'adminA', 'bot');
      expect(
        await errorCode(client, 'SELECT * FROM private.mailing_claim($1::text[], 10)', [[hash(1)]]),
      ).toBe('42501');
    });
  });

  it('claims what is queued, with the address, the name and the email, oldest email first', async () => {
    await inRolledBackTransaction(async (client) => {
      const named = await person(client, { name: 'Persona Uno', emails: ['uno@ejemplo.test'] });
      const nameless = await person(client, { name: null, emails: ['dos@ejemplo.test'] });
      const first = await sending(client, [named]);
      const second = await sending(client, [nameless]);
      const rows = await claim(client, 5);
      expect(rows.map((row) => [row.address, row.name, row.subject])).toEqual([
        ['uno@ejemplo.test', 'Persona Uno', 'Reunión de bienvenida'],
        ['dos@ejemplo.test', null, 'Reunión de bienvenida'],
      ]);
      const [mine] = await recipients(client, first);
      expect([mine!.status, mine!.tries, mine!.token_hash]).toEqual([
        'sending',
        1,
        rows[0]!.token_hash,
      ]);
      expect((await recipients(client, second))[0]!.status).toBe('sending');
      // Still being sent until each row is closed.
      expect((await mailing(client, first)).status).toBe('sending');
      // Nothing left to claim.
      expect(await claim(client, 5)).toEqual([]);
    });
  });

  it('hands over who pressed send, and where replies go: the email’s own, else Ajustes’ (PLAN R103)', async () => {
    await inRolledBackTransaction(async (client) => {
      const own = await person(client, { emails: ['propia@ejemplo.test'] });
      const settled = await person(client, { emails: ['ajustes@ejemplo.test'] });
      await sending(client, [settled]);
      const withOwn = await draft(client);
      await client.query("UPDATE app.mailings SET reply_to = 'propia@ejemplo.test' WHERE id = $1", [
        withOwn,
      ]);
      expect(await queue(client, withOwn, [own])).toBe(1);
      await client.query(
        "UPDATE app.settings SET mailing_from_name = 'Asociación de ejemplo', mailing_reply_to = 'hola@ejemplo.test'",
      );
      const rows = Object.fromEntries((await claim(client, 5)).map((row) => [row.address, row]));
      // Ajustes' name is no longer whose the email is: the admin who pressed send is.
      expect(rows['ajustes@ejemplo.test']).toMatchObject({
        reply_to: 'hola@ejemplo.test',
        from_name: 'Persona adminA',
      });
      expect(rows['propia@ejemplo.test']).toMatchObject({
        reply_to: 'propia@ejemplo.test',
        from_name: 'Persona adminA',
      });
    });
  });

  it('claims no more than the budget leaves of the last 24 hours', async () => {
    await inRolledBackTransaction(async (client) => {
      const people = [
        await person(client, { emails: ['a@ejemplo.test'] }),
        await person(client, { emails: ['b@ejemplo.test'] }),
        await person(client, { emails: ['c@ejemplo.test'] }),
      ];
      const id = await sending(client, people);
      expect(await claim(client, 10, 2)).toHaveLength(2);
      expect(await claim(client, 10, 2)).toEqual([]);
      // A day later, the budget is whole again.
      await client.query(
        "UPDATE app.mailing_recipients SET claimed_at = now() - interval '25 hours' WHERE mailing_id = $1",
        [id],
      );
      expect(await claim(client, 10, 2)).toHaveLength(1);
    });
  });

  it('skips, for nothing, whoever may no longer get it or whose address went, with the reason', async () => {
    await inRolledBackTransaction(async (client) => {
      const saysNo = await person(client, { emails: ['no@ejemplo.test'] });
      const leaves = await person(client, { emails: ['sale@ejemplo.test'] });
      const loses = await person(client, { emails: ['pierde@ejemplo.test'] });
      const stays = await person(client, { emails: ['sigue@ejemplo.test'] });
      // The address it was meant for goes, though they have another: it was that one the admin sent to.
      const swaps = await person(client, { emails: ['vieja@ejemplo.test', 'nueva@ejemplo.test'] });
      const id = await sending(client, [saysNo, leaves, loses, stays, swaps]);
      await answer(client, saysNo, false);
      await client.query("UPDATE app.people SET stage = 'left' WHERE id = $1", [leaves]);
      await client.query("DELETE FROM app.identities WHERE value = 'pierde@ejemplo.test'");
      await client.query("DELETE FROM app.identities WHERE value = 'vieja@ejemplo.test'");
      // A budget of two, and one goes: the four skipped cost nothing.
      const rows = await claim(client, 10, 2);
      expect(rows.map((row) => row.address)).toEqual(['sigue@ejemplo.test']);
      const why = Object.fromEntries(
        (await recipients(client, id)).map((row) => [row.person_id, [row.status, row.reason]]),
      );
      expect(why).toEqual({
        [saysNo]: ['skipped', 'refused'],
        [leaves]: ['skipped', 'left'],
        [loses]: ['skipped', 'no_email'],
        [stays]: ['sending', null],
        [swaps]: ['skipped', 'no_email'],
      });
    });
  });

  it('follows a merge to the survivor, at the address that moved with it', async () => {
    await inRolledBackTransaction(async (client) => {
      const duplicate = await person(client, { name: 'Duplicado', emails: ['dup@ejemplo.test'] });
      const survivor = await person(client, { name: 'Superviviente' });
      await sending(client, [duplicate]);
      await asStaff(client, 'adminA');
      await client.query('SELECT private.merge_people($1, $2)', [survivor, duplicate]);
      const [row] = await claim(client, 1);
      expect([row?.address, row?.name]).toEqual(['dup@ejemplo.test', 'Superviviente']);
      expect(await done(client, row!.recipient_id, 'sent')).toBe(true);
      const { rows } = await client.query<{ person_id: string }>(
        "SELECT person_id FROM app.person_events WHERE kind = 'emailed'",
      );
      expect(rows.map((event) => event.person_id)).toEqual([survivor]);
    });
  });

  it('never sends twice: what was handed over an hour ago and never closed is unconfirmed', async () => {
    await inRolledBackTransaction(async (client) => {
      const one = await person(client, { emails: ['uno@ejemplo.test'] });
      const id = await sending(client, [one]);
      const [row] = await claim(client, 1);
      await client.query(
        "UPDATE app.mailing_recipients SET claimed_at = now() - interval '61 minutes' WHERE id = $1",
        [row!.recipient_id],
      );
      expect(await claim(client, 1)).toEqual([]);
      expect((await recipients(client, id))[0]!.status).toBe('unconfirmed');
      expect(await done(client, row!.recipient_id, 'sent')).toBe(false);
      expect((await mailing(client, id)).status).toBe('sent');
    });
  });

  it('stops an email whose sender is no longer an active admin, and never claims a stopped one', async () => {
    await inRolledBackTransaction(async (client) => {
      const one = await person(client, { emails: ['uno@ejemplo.test'] });
      const two = await person(client, { emails: ['dos@ejemplo.test'] });
      const byB = await (async () => {
        await asStaff(client, 'adminB');
        const { rows } = await client.query<{ id: string }>(
          "INSERT INTO app.mailings (subject, body) VALUES ('De B', 'Hola.') RETURNING id",
        );
        await asSuperuser(client);
        expect(await queue(client, rows[0]!.id, [one], 'adminB')).toBe(1);
        return rows[0]!.id;
      })();
      const byA = await sending(client, [two]);
      await asStaff(client, 'adminA');
      await client.query("UPDATE app.mailings SET status = 'stopped' WHERE id = $1", [byA]);
      await asSuperuser(client);
      await client.query("DELETE FROM app.staff_roles WHERE user_id = $1 AND role = 'admin'", [
        USERS.adminB,
      ]);
      expect(await claim(client, 5)).toEqual([]);
      const stopped = await mailing(client, byB);
      expect([stopped.status, stopped.stopped_by]).toEqual(['stopped', null]);
      expect((await recipients(client, byA))[0]!.status).toBe('queued');
    });
  });

  it('closes a row: sent with the history’s entry, failed with its code, or back in the queue for 3 tries', async () => {
    await inRolledBackTransaction(async (client) => {
      const one = await person(client, { emails: ['uno@ejemplo.test'] });
      const two = await person(client, { emails: ['dos@ejemplo.test'] });
      const three = await person(client, { emails: ['tres@ejemplo.test'] });
      const id = await sending(client, [one, two, three]);
      const claimed = await claim(client, 3);
      const of = (address: string) => claimed.find((row) => row.address === address)!.recipient_id;
      expect(await done(client, of('uno@ejemplo.test'), 'sent')).toBe(true);
      expect(await done(client, of('uno@ejemplo.test'), 'sent')).toBe(false);
      expect(await done(client, of('dos@ejemplo.test'), 'failed', '550')).toBe(true);
      expect(await done(client, of('tres@ejemplo.test'), 'retry', 'ETIMEDOUT')).toBe(true);
      for (let attempt = 2; attempt <= 3; attempt += 1) {
        const [again] = await claim(client, 1);
        expect(again?.address).toBe('tres@ejemplo.test');
        expect(await done(client, again!.recipient_id, 'retry', '421')).toBe(true);
      }
      const rows = Object.fromEntries(
        (await recipients(client, id)).map((row) => [
          row.person_id,
          [row.status, row.tries, row.failure],
        ]),
      );
      expect(rows).toEqual({
        [one]: ['sent', 1, null],
        [two]: ['failed', 1, '550'],
        [three]: ['failed', 3, '421'],
      });
      const events = await client.query<{
        person_id: string;
        data: unknown;
        actor_id: string | null;
      }>("SELECT person_id, data, actor_id FROM app.person_events WHERE kind = 'emailed'");
      expect(events.rows).toEqual([
        { person_id: one, data: { mailing: id, subject: 'Reunión de bienvenida' }, actor_id: null },
      ]);
      expect((await mailing(client, id)).status).toBe('sent');
      await asDelivery(client);
      expect(
        await errorCode(client, "SELECT private.mailing_done($1, 'perhaps')", [
          of('uno@ejemplo.test'),
        ]),
      ).toBe('22023');
      expect(
        await errorCode(client, 'SELECT * FROM private.mailing_claim($1::text[], 0)', [[hash(1)]]),
      ).toBe('22023');
      expect(
        await errorCode(client, "SELECT * FROM private.mailing_claim('{nope}'::text[], 5)"),
      ).toBe('22023');
    });
  });
});

describe('the link that says no (member emails spec §7)', () => {
  const unsubscribe = async (client: pg.Client, token: string): Promise<boolean> => {
    await actAs(client, 'pauseai_backoffice_public');
    try {
      const { rows } = await client.query<{ ok: boolean }>('SELECT private.unsubscribe($1) AS ok', [
        tokenHash(token),
      ]);
      return rows[0]!.ok;
    } finally {
      await asSuperuser(client);
    }
  };

  /** Someone sent an email whose row got the hash of `token`. */
  const sentTo = async (client: pg.Client, email: string, token: string): Promise<string> => {
    const who = await person(client, { emails: [email] });
    const id = await draft(client);
    expect(await queue(client, id, [who])).toBe(1);
    await client.query('UPDATE app.mailing_recipients SET token_hash = $1 WHERE mailing_id = $2', [
      tokenHash(token),
      id,
    ]);
    return who;
  };

  const answers = async (client: pg.Client, who: string) =>
    (
      await client.query<{ granted: boolean; source: string; wording_version: string }>(
        "SELECT granted, source::text, wording_version FROM app.consents WHERE person_id = $1 AND kind = 'email'",
        [who],
      )
    ).rows;

  it('records a "no" to email once, from the link, for the person its token went to', async () => {
    await inRolledBackTransaction(async (client) => {
      const who = await sentTo(client, 'uno@ejemplo.test', 'token-de-baja-uno');
      expect(await unsubscribe(client, 'token-de-baja-uno')).toBe(true);
      expect(await unsubscribe(client, 'token-de-baja-uno')).toBe(true);
      expect(await answers(client, who)).toEqual([
        { granted: false, source: 'unsubscribe', wording_version: 'baja' },
      ]);
      expect((await audience(client, [who]))[0]?.left_out).toBe('refused');
    });
  });

  it('follows a merge: the "no" is the survivor’s', async () => {
    await inRolledBackTransaction(async (client) => {
      const duplicate = await sentTo(client, 'dup@ejemplo.test', 'token-de-baja-dup');
      const survivor = await person(client, { name: 'Superviviente' });
      await asStaff(client, 'adminA');
      await client.query('SELECT private.merge_people($1, $2)', [survivor, duplicate]);
      await asSuperuser(client);
      expect(await unsubscribe(client, 'token-de-baja-dup')).toBe(true);
      expect(await answers(client, survivor)).toEqual([
        { granted: false, source: 'unsubscribe', wording_version: 'baja' },
      ]);
      expect(await answers(client, duplicate)).toEqual([]);
    });
  });

  it('says false of a token it never gave, and records nothing for someone erased', async () => {
    await inRolledBackTransaction(async (client) => {
      expect(await unsubscribe(client, 'token-que-no-existe')).toBe(false);
      await actAs(client, 'pauseai_backoffice_public');
      expect(
        (await client.query("SELECT private.unsubscribe('no es un hash') AS ok")).rows[0].ok,
      ).toBe(false);
      await asSuperuser(client);
      const who = await sentTo(client, 'borrada@ejemplo.test', 'token-de-baja-borrada');
      await client.query(
        "UPDATE app.mailing_recipients SET status = 'sent', sent_at = now() WHERE person_id = $1",
        [who],
      );
      // Erasure takes the rows with it, the token's too.
      await asStaff(client, 'adminA');
      await client.query('SELECT private.anonymise_person($1)', [who]);
      await asSuperuser(client);
      expect(
        (await client.query('SELECT 1 FROM app.mailing_recipients WHERE person_id = $1', [who]))
          .rowCount,
      ).toBe(0);
      expect(await unsubscribe(client, 'token-de-baja-borrada')).toBe(false);
      expect(await answers(client, who)).toEqual([]);
    });
  });

  it('is the public role’s alone', async () => {
    await inRolledBackTransaction(async (client) => {
      await asDelivery(client);
      expect(await errorCode(client, 'SELECT private.unsubscribe($1)', [hash(1)])).toBe('42501');
    });
  });
});

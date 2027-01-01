import type pg from 'pg';

import { createHash } from 'node:crypto';

/**
 * Fictional staff and invitations for the database tests (the RLS matrix, the data rules) and the API's database
 * tests. Names and addresses are obviously made up (CLAUDE.md); ids are fixed so tests can name them.
 */

const id = (n: number): string =>
  `0190f8c4-0000-7000-8000-0000000001${n.toString().padStart(2, '0')}`;

export const USERS = {
  adminA: id(1),
  adminB: id(2),
  onboarder: id(3),
  outreacher: id(4),
  both: id(5),
  inactive: id(6),
  noRole: id(7),
  /** An account that isn't staff. */
  notStaff: id(8),
  /** An account with a verified email and a pending invitation for it. */
  newcomer: id(9),
  /** Keeps the books (ADR-0006): tesorería alone. */
  treasurer: id(10),
  /** Writes the site's pages (content spec §2): redacción alone. */
  writer: id(11),
  /** Decides what the site shows (content spec §2): publicación alone. */
  publisher: id(12),
} as const;

export type StaffRole =
  'admin' | 'onboarding' | 'outreach' | 'tesoreria' | 'redaccion' | 'publicacion';
export type UserKey = keyof typeof USERS;

/** Each staff member's roles; `inactive` is deactivated. `notStaff` and `newcomer` aren't staff at all. */
export const STAFF: Readonly<Partial<Record<UserKey, readonly StaffRole[]>>> = {
  adminA: ['admin'],
  adminB: ['admin', 'onboarding'],
  onboarder: ['onboarding'],
  outreacher: ['outreach'],
  both: ['onboarding', 'outreach'],
  inactive: ['onboarding'],
  noRole: [],
  treasurer: ['tesoreria'],
  writer: ['redaccion'],
  publisher: ['publicacion'],
};

export const INACTIVE: readonly UserKey[] = ['inactive'];

export const emailOf = (user: UserKey): string => `${user.toLowerCase()}@ejemplo.test`;

export const INVITATION_IDS = {
  pending: '0190f8c4-0000-7000-8000-0000000002a1',
  revoked: '0190f8c4-0000-7000-8000-0000000002a2',
  expired: '0190f8c4-0000-7000-8000-0000000002a3',
} as const;

/** The raw tokens of the fixture invitations; only their SHA-256 is stored. */
export const INVITATION_TOKENS = {
  pending: 'token-de-prueba-pendiente',
  revoked: 'token-de-prueba-revocado',
  expired: 'token-de-prueba-caducado',
} as const;

export const tokenHash = (token: string): string =>
  createHash('sha256').update(token).digest('hex');

/** People for the matrix and the onboarding rules: fictional names, numbers from Spain's fictional-looking ranges. */
export const PEOPLE = {
  /** New, owned by the onboarder, with a phone, an open presence and an intake record. */
  ana: '0190f8c4-0000-7000-8000-0000000003a1',
  /** A tombstone, merged into ana. */
  anaDuplicate: '0190f8c4-0000-7000-8000-0000000003a2',
} as const;

export const ANA_PHONE = '+34600000001';
export const IMPORT_ID = '0190f8c4-0000-7000-8000-0000000004a1';
export const INTAKE_ID = '0190f8c4-0000-7000-8000-0000000004b1';
export const EXPORT_ID = '0190f8c4-0000-7000-8000-0000000004c1';
export const CENSUS_LINK_ID = '0190f8c4-0000-7000-8000-0000000004d1';
/** Ana's personal census link's token; only its hash is stored. */
export const CENSUS_TOKEN = 'token-de-censo-de-ana';
/** A welcome message the team wrote (PLAN M5, Mensajes), at version 1, with its version for someone without a name. */
export const MESSAGE_TEMPLATE_ID = '0190f8c4-0000-7000-8000-0000000004e1';
/** The onboarder's own welcome ("Solo yo", PLAN R71), which only they see. */
export const OWN_MESSAGE_TEMPLATE_ID = '0190f8c4-0000-7000-8000-0000000004e2';

/** Outreach (M3): an organisation, its contacts, and a campaign with its letter and two targets. */
export const OUTREACH = {
  organisation: '0190f8c4-0000-7000-8000-0000000005a1',
  /** Berta, a person at the organisation, owned by the outreacher; pending in the campaign. */
  berta: '0190f8c4-0000-7000-8000-0000000005b1',
  /** The organisation's own inbox, with no person; already sent to. */
  inbox: '0190f8c4-0000-7000-8000-0000000005b2',
  /** A person at no organisation (PLAN R99), owned by nobody; in no campaign. */
  independent: '0190f8c4-0000-7000-8000-0000000005b3',
  campaign: '0190f8c4-0000-7000-8000-0000000005c1',
  pendingTarget: '0190f8c4-0000-7000-8000-0000000005d1',
  sentTarget: '0190f8c4-0000-7000-8000-0000000005d2',
  /** A note on the organisation's timeline (PLAN M5, step 6). */
  organisationNote: '0190f8c4-0000-7000-8000-0000000005e1',
  /** The outreacher's own ("Solo yo", PLAN M5, step 6): an organisation, a contact there, and their notes. */
  privateOrganisation: '0190f8c4-0000-7000-8000-0000000005a2',
  privateContact: '0190f8c4-0000-7000-8000-0000000005b4',
  /** A private note on Berta, a team contact; and one on the team organisation. */
  privateNote: '0190f8c4-0000-7000-8000-0000000005f1',
  privateOrganisationNote: '0190f8c4-0000-7000-8000-0000000005e2',
} as const;

/**
 * The books (M6, ADR-0006), by year relative to today so no test depends on the date: the year before last, closed
 * (an income posted in it, its closing and last year's opening entry made by the database); last year, open with
 * nothing but that opening entry, so it can be closed; this year, open, with two drafts and a posted income.
 */
export const ACCOUNTING = {
  /** Tesorería's bank account, 5720001, under the seeded 572. */
  bank: '0190f8c4-0000-7000-8000-0000000006a1',
  /** A donor, with a tax ID and a province (D24), who gave the posted income. */
  donor: '0190f8c4-0000-7000-8000-0000000006b1',
  /** An organisation nothing names yet. */
  supplier: '0190f8c4-0000-7000-8000-0000000006b2',
  project: '0190f8c4-0000-7000-8000-0000000006c1',
  /** Posted in the year before last, which is closed. */
  closedEntry: '0190f8c4-0000-7000-8000-0000000006d1',
  /** This year's: a draft expense, balanced, without receipts. */
  draft: '0190f8c4-0000-7000-8000-0000000006d2',
  /** This year's: a draft with a receipt. */
  draftWithReceipt: '0190f8c4-0000-7000-8000-0000000006d3',
  /** This year's: a posted income, from the donor, for the project, with a receipt. */
  posted: '0190f8c4-0000-7000-8000-0000000006d4',
  draftLine: '0190f8c4-0000-7000-8000-0000000006e1',
  postedLine: '0190f8c4-0000-7000-8000-0000000006e2',
  receipt: '0190f8c4-0000-7000-8000-0000000006f1',
  draftReceipt: '0190f8c4-0000-7000-8000-0000000006f2',
  /** The bank's statement of the closed year: its one line matched to the closed year's donation. */
  closedStatement: '0190f8c4-0000-7000-8000-0000000006a2',
  closedLine: '0190f8c4-0000-7000-8000-0000000006a3',
  /** This year's first statement: its one line, the posted income, matched to it. */
  statement: '0190f8c4-0000-7000-8000-0000000006a4',
  matchedLine: '0190f8c4-0000-7000-8000-0000000006a5',
  /** This year's second statement: its one line, the draft expense's 12,50 €, not matched yet. */
  openStatement: '0190f8c4-0000-7000-8000-0000000006a6',
  openLine: '0190f8c4-0000-7000-8000-0000000006a7',
  /** The budget: the closed year's for 74 (income), this year's for 62 (expenses). */
  closedBudget: '0190f8c4-0000-7000-8000-0000000006a8',
  budget: '0190f8c4-0000-7000-8000-0000000006a9',
} as const;

/** A link of the site's to another that answered it isn't there, twice. */
export const GONE_LINK = 'https://ejemplo.test/ya-no-esta';

/**
 * The site's content (content spec §3): a page published at its first revision, with a later draft not yet shown, a
 * question under it, a page never published, and the first one's old address redirecting to it. Written by the writer,
 * published and redirected by the publisher, through the staff app.
 */
export const CONTENT = {
  page: '0190f8c4-0000-7000-8000-0000000007a1',
  /** What the site shows of the page. */
  pageRevision: '0190f8c4-0000-7000-8000-0000000007b1',
  /** Saved after it, so the page's draft; not shown. */
  pageDraft: '0190f8c4-0000-7000-8000-0000000007b2',
  /** Never published: signed, as the articles there were. */
  signed: '0190f8c4-0000-7000-8000-0000000007a2',
  signedRevision: '0190f8c4-0000-7000-8000-0000000007b3',
  /** A page right under it, with a short answer and a theme, that the site shows; with a later draft. */
  question: '0190f8c4-0000-7000-8000-0000000007a3',
  questionRevision: '0190f8c4-0000-7000-8000-0000000007b4',
  questionDraft: '0190f8c4-0000-7000-8000-0000000007b5',
  /** The page's themes: the question's, and one that no page is under. */
  theme: '0190f8c4-0000-7000-8000-000000000831',
  themeToFill: '0190f8c4-0000-7000-8000-000000000832',
  /** The page's old address, sent on to it. */
  redirect: '0190f8c4-0000-7000-8000-0000000007c1',
  /** The menu the site shows, which leads to the page and to the one never shown. */
  navigation: '0190f8c4-0000-7000-8000-0000000007d1',
  /** Saved after it, so the menu's draft; not shown. */
  navigationDraft: '0190f8c4-0000-7000-8000-0000000007d2',
  /** On the site now, leading to the page. */
  notice: '0190f8c4-0000-7000-8000-0000000007e1',
  /** Not yet on the site: it starts tomorrow. */
  noticeToCome: '0190f8c4-0000-7000-8000-0000000007e2',
  /** The home page the site shows, with a block of the feed's news. */
  home: '0190f8c4-0000-7000-8000-0000000007f1',
  /** Saved after it, so the home page's draft; not shown. */
  homeDraft: '0190f8c4-0000-7000-8000-0000000007f2',
  /** Read well once: it has a post with a picture, and one Publicación hid. */
  feed: '0190f8c4-0000-7000-8000-000000000801',
  feedItem: '0190f8c4-0000-7000-8000-000000000811',
  feedItemHidden: '0190f8c4-0000-7000-8000-000000000812',
  /** A picture nothing has. */
  image: '0190f8c4-0000-7000-8000-000000000821',
  /** The menu's «Menú» in Catalan, as someone is changing it and as the site says it. */
  text: '0190f8c4-0000-7000-8000-000000000841',
  textShown: '0190f8c4-0000-7000-8000-000000000842',
} as const;

/**
 * Emails to members (ADR-0007), written by adminA through the staff app: a draft, and one sending whose one recipient
 * is Ana, skipped (she has no email); a skipped row carries no token.
 */
export const MAILINGS = {
  draft: '0190f8c4-0000-7000-8000-0000000008a1',
  sending: '0190f8c4-0000-7000-8000-0000000008a2',
  recipient: '0190f8c4-0000-7000-8000-0000000008b1',
} as const;

/** A fictional IBAN (the bank and branch codes are zeros) whose check digits are right. */
export const EXAMPLE_IBAN = 'ES5500000000000000000001';

/** Loads the fixtures as superuser, through the same triggers the app runs. */
export const loadFixtures = async (client: pg.Client): Promise<void> => {
  await client.query('BEGIN');
  try {
    for (const [key, userId] of Object.entries(USERS) as [UserKey, string][]) {
      await client.query(
        `INSERT INTO auth.users (id, name, email, email_verified, two_factor_enabled)
         VALUES ($1, $2, $3, true, true)`,
        [userId, `Persona ${key}`, emailOf(key)],
      );
    }
    for (const [key, roles] of Object.entries(STAFF) as [UserKey, StaffRole[]][]) {
      await client.query('INSERT INTO app.staff (user_id, display_name) VALUES ($1, $2)', [
        USERS[key],
        `Persona ${key}`,
      ]);
      for (const role of roles) {
        await client.query('INSERT INTO app.staff_roles (user_id, role) VALUES ($1, $2)', [
          USERS[key],
          role,
        ]);
      }
    }
    for (const key of INACTIVE) {
      await client.query('UPDATE app.staff SET active = false WHERE user_id = $1', [USERS[key]]);
    }

    // Invitations are stamped with their maker: adminA, through the staff app.
    await client.query(
      `SELECT set_config('app.user_id', $1, true), set_config('app.aal', '2', true),
              set_config('app.channel', 'web', true)`,
      [USERS.adminA],
    );
    await client.query(
      `INSERT INTO app.invitations (id, email, roles, token_hash, expires_at)
       VALUES ($1, $2, '{onboarding}', $3, now() + interval '7 days'),
              ($4, 'revocada@ejemplo.test', '{outreach}', $5, now() + interval '7 days')`,
      [
        INVITATION_IDS.pending,
        emailOf('newcomer'),
        tokenHash(INVITATION_TOKENS.pending),
        INVITATION_IDS.revoked,
        tokenHash(INVITATION_TOKENS.revoked),
      ],
    );
    await client.query('UPDATE app.invitations SET revoked_at = now() WHERE id = $1', [
      INVITATION_IDS.revoked,
    ]);
    await client.query(
      `INSERT INTO app.people (id, full_name, stage, owner_id) VALUES ($1, 'Ana Ejemplo Uno', 'new', $3),
                                                                      ($2, 'Ana Ejemplo', 'new', NULL)`,
      [PEOPLE.ana, PEOPLE.anaDuplicate, USERS.onboarder],
    );
    await client.query(
      `INSERT INTO app.identities (person_id, kind, value, source) VALUES ($1, 'phone', $2, 'manual')`,
      [PEOPLE.ana, ANA_PHONE],
    );
    await client.query(`INSERT INTO app.person_sources (person_id, source) VALUES ($1, 'manual')`, [
      PEOPLE.ana,
    ]);
    await client.query(
      `INSERT INTO app.community_presence (person_id, joined_on, chat) VALUES ($1, current_date, 'Chat de ejemplo')`,
      [PEOPLE.ana],
    );
    await client.query(`UPDATE app.people SET merged_into = $1 WHERE id = $2`, [
      PEOPLE.ana,
      PEOPLE.anaDuplicate,
    ]);
    await client.query(`INSERT INTO app.imports (id, kind, counts) VALUES ($1, 'csv', '{}')`, [
      IMPORT_ID,
    ]);
    await client.query(
      `INSERT INTO app.intake_records (id, source, external_id, payload, status, person_id, import_id)
       VALUES ($1, 'csv', 'fila-de-ejemplo', '{"name": "Ana Ejemplo Uno"}', 'attached', $2, $3)`,
      [INTAKE_ID, PEOPLE.ana, IMPORT_ID],
    );
    await client.query(
      `INSERT INTO app.exports (id, kind, row_count) VALUES ($1, 'people_csv', 1)`,
      [EXPORT_ID],
    );
    await client.query(
      `INSERT INTO app.person_options (person_id, option_id)
       SELECT $1, id FROM app.census_options WHERE kind = 'skill' AND label = 'Diseño'`,
      [PEOPLE.ana],
    );
    await client.query(
      `INSERT INTO app.consents (person_id, kind, granted, wording_version, source)
       VALUES ($1, 'privacy', true, 'v1', 'census')`,
      [PEOPLE.ana],
    );
    await client.query(
      `INSERT INTO app.census_links (id, person_id, token_hash, expires_at)
       VALUES ($1, $2, $3, now() + interval '30 days')`,
      [CENSUS_LINK_ID, PEOPLE.ana, tokenHash(CENSUS_TOKEN)],
    );
    await client.query(
      `INSERT INTO app.message_templates (id, purpose, title, body, body_nameless)
       VALUES ($1, 'welcome', 'Bienvenida de ejemplo', 'Hola, {nombre}: soy {yo}.', 'Hola: soy {yo}.')`,
      [MESSAGE_TEMPLATE_ID],
    );
    await client.query(
      `INSERT INTO app.message_templates (id, purpose, title, body, private_to)
       VALUES ($1, 'welcome', 'Mi bienvenida de ejemplo', '¡Hola! Soy {yo}.', $2)`,
      [OWN_MESSAGE_TEMPLATE_ID, USERS.onboarder],
    );
    await client.query(
      `INSERT INTO app.organisations (id, name, kind, territory) VALUES ($1, 'Asociación Ejemplo', 'association', 'Aragón')`,
      [OUTREACH.organisation],
    );
    await client.query(
      `INSERT INTO app.organisation_notes (id, organisation_id, body)
       VALUES ($1, $2, 'Una nota de ejemplo sobre la asociación')`,
      [OUTREACH.organisationNote, OUTREACH.organisation],
    );
    await client.query(
      `INSERT INTO app.contacts (id, organisation_id, person_name, role, emails, phones, owner_id)
       VALUES ($1, $4, 'Berta Ejemplo', 'Presidencia', '{berta@ejemplo.test}', '{+34600000002}', $5),
              ($2, $4, NULL, NULL, '{info@ejemplo.test}', '{}', NULL),
              ($3, NULL, 'Diego Ejemplo', 'Periodista', '{}', '{}', NULL)`,
      [
        OUTREACH.berta,
        OUTREACH.inbox,
        OUTREACH.independent,
        OUTREACH.organisation,
        USERS.outreacher,
      ],
    );
    await client.query(
      `INSERT INTO app.organisations (id, name, kind, private_to)
       VALUES ($1, 'Asociación Privada de Ejemplo', 'association', $2)`,
      [OUTREACH.privateOrganisation, USERS.outreacher],
    );
    await client.query(
      `INSERT INTO app.contacts (id, organisation_id, person_name, emails, private_to)
       VALUES ($1, $2, 'Carla Ejemplo', '{carla@ejemplo.test}', $3)`,
      [OUTREACH.privateContact, OUTREACH.privateOrganisation, USERS.outreacher],
    );
    await client.query(
      `INSERT INTO app.contact_events (id, contact_id, kind, body, private_to)
       VALUES ($1, $2, 'note', 'Una nota privada sobre Berta', $3)`,
      [OUTREACH.privateNote, OUTREACH.berta, USERS.outreacher],
    );
    await client.query(
      `INSERT INTO app.organisation_notes (id, organisation_id, body, private_to)
       VALUES ($1, $2, 'Una nota privada sobre la asociación', $3)`,
      [OUTREACH.privateOrganisationNote, OUTREACH.organisation, USERS.outreacher],
    );
    await client.query(
      `INSERT INTO app.campaigns (id, slug, name, signature) VALUES ($1, 'campana-de-ejemplo', 'Campaña de ejemplo', 'Firma')`,
      [OUTREACH.campaign],
    );
    await client.query(
      `INSERT INTO app.campaign_templates (campaign_id, subject, body)
       VALUES ($1, 'Asunto de ejemplo', '{{saludo}}\n\nUn párrafo de ejemplo.\n\n{{firma}}')`,
      [OUTREACH.campaign],
    );
    await client.query(
      `INSERT INTO app.campaign_targets (id, campaign_id, contact_id, status, sent_at)
       VALUES ($1, $3, $4, 'pending', NULL), ($2, $3, $5, 'sent', now() - interval '2 days')`,
      [
        OUTREACH.pendingTarget,
        OUTREACH.sentTarget,
        OUTREACH.campaign,
        OUTREACH.berta,
        OUTREACH.inbox,
      ],
    );
    await loadAccounting(client);
    await loadContent(client);
    await loadMailings(client);
    // An expired one can only be made in the past, past the stamp trigger: as superuser, with triggers off.
    await client.query("SET LOCAL session_replication_role = 'replica'");
    await client.query(
      `INSERT INTO app.invitations (id, email, roles, token_hash, expires_at, created_by, created_at)
       VALUES ($1, 'caducada@ejemplo.test', '{onboarding}', $2, now() - interval '1 day', $3,
               now() - interval '8 days')`,
      [INVITATION_IDS.expired, tokenHash(INVITATION_TOKENS.expired), USERS.adminA],
    );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
};

/** The books' fixtures (ACCOUNTING), stamped as the treasurer through the staff app. */
const loadAccounting = async (client: pg.Client): Promise<void> => {
  await client.query(
    `SELECT set_config('app.user_id', $1, true), set_config('app.aal', '2', true),
            set_config('app.channel', 'web', true)`,
    [USERS.treasurer],
  );
  const A = ACCOUNTING;
  const thisYear = `extract(year FROM current_date)::integer`;
  /** An entry with its lines, as [account code, debit, credit]; posted unless `draft`. */
  const entry = async (
    id: string,
    date: string,
    description: string,
    kind: string,
    lines: readonly (readonly [string, number, number, string?])[],
    options: { draft?: boolean; counterparty?: string; project?: string } = {},
  ): Promise<void> => {
    await client.query(
      `INSERT INTO app.journal_entries (id, entry_date, description, kind, counterparty_id, project_id)
       VALUES ($1, ${date}, $2, $3, $4, $5)`,
      [id, description, kind, options.counterparty ?? null, options.project ?? null],
    );
    for (const [code, debit, credit, lineId] of lines) {
      await client.query(
        `INSERT INTO app.journal_lines (id, entry_id, account_id, debit_cents, credit_cents)
         SELECT coalesce($1::uuid, uuidv7()), $2, a.id, $4, $5 FROM app.ledger_accounts a WHERE a.code = $3`,
        [lineId ?? null, id, code, debit, credit],
      );
    }
    if (!options.draft) {
      await client.query(`UPDATE app.journal_entries SET status = 'posted' WHERE id = $1`, [id]);
    }
  };

  /** A day of this January, and none to come while it's still that day or before. */
  const untilToday = (day: number): string =>
    `least(make_date(${thisYear}, 1, ${day}), current_date)`;

  /** A bank statement of the bank account with one line, as [id, day, cents, description]; matched to `entry`. */
  const statement = async (
    id: string,
    startsOn: string,
    endsOn: string,
    [opening, closing]: readonly [number, number],
    [lineId, day, cents, description]: readonly [string, string, number, string],
    entry?: string,
  ): Promise<void> => {
    await client.query(
      `INSERT INTO app.bank_statements (id, account_id, sha256, starts_on, ends_on, opening_cents, closing_cents)
       VALUES ($1, $2, $3, ${startsOn}, ${endsOn}, $4, $5)`,
      [id, A.bank, createHash('sha256').update(id).digest('hex'), opening, closing],
    );
    await client.query(
      `INSERT INTO app.bank_statement_lines (id, statement_id, account_id, booked_on, value_on, common_concept,
                                             amount_cents, description, reference, fingerprint)
       VALUES ($1, $2, $3, ${day}, ${day}, '04', $4, $5, '', $6)`,
      [lineId, id, A.bank, cents, description, createHash('sha256').update(lineId).digest('hex')],
    );
    if (entry) {
      await client.query('UPDATE app.bank_statement_lines SET entry_id = $1 WHERE id = $2', [
        entry,
        lineId,
      ]);
    }
  };

  await client.query(
    `INSERT INTO app.ledger_accounts (id, code, name, kind, parent_code, treasury, iban)
     VALUES ($1, '5720001', 'Cuenta de ejemplo', 'asset', '572', true, $2)`,
    [A.bank, EXAMPLE_IBAN],
  );
  await client.query(
    `INSERT INTO app.counterparties (id, kind, name, tax_id, province)
     VALUES ($1, 'person', 'Persona donante de ejemplo', '00000000T', 'Teruel'),
            ($2, 'organisation', 'Proveedor de ejemplo', NULL, NULL)`,
    [A.donor, A.supplier],
  );
  await client.query(
    `INSERT INTO app.projects (id, name, funder_id, description)
     VALUES ($1, 'Proyecto de ejemplo', $2, 'Una financiación de ejemplo')`,
    [A.project, A.donor],
  );

  await client.query(`INSERT INTO app.fiscal_years (year) VALUES (${thisYear} - 2)`);
  await entry(A.closedEntry, `make_date(${thisYear} - 2, 6, 15)`, 'Donación de ejemplo', 'income', [
    ['5720001', 5000, 0],
    ['7400002', 0, 5000],
  ]);
  await statement(
    A.closedStatement,
    `make_date(${thisYear} - 2, 6, 1)`,
    `make_date(${thisYear} - 2, 6, 30)`,
    [0, 5000],
    [
      A.closedLine,
      `make_date(${thisYear} - 2, 6, 15)`,
      5000,
      'TRANSFERENCIA DE PERSONA DONANTE DE EJEMPLO',
    ],
    A.closedEntry,
  );
  await client.query(
    `INSERT INTO app.budget_lines (id, fiscal_year, account_id, amount_cents)
     SELECT $1, ${thisYear} - 2, a.id, 10000 FROM app.ledger_accounts a WHERE a.code = '74'`,
    [A.closedBudget],
  );
  // Closing it opens last year, with the bank's balance carried forward.
  await client.query(
    `UPDATE app.fiscal_years SET status = 'closed', assembly_on = current_date WHERE year = ${thisYear} - 2`,
  );
  await client.query(`INSERT INTO app.fiscal_years (year) VALUES (${thisYear})`);
  await entry(
    A.draft,
    `make_date(${thisYear}, 1, 2)`,
    'Factura de luz de ejemplo',
    'expense',
    [
      ['628', 1250, 0, A.draftLine],
      ['5720001', 0, 1250],
    ],
    { draft: true },
  );
  await entry(
    A.draftWithReceipt,
    `make_date(${thisYear}, 1, 2)`,
    'Material de ejemplo',
    'expense',
    [
      ['629', 800, 0],
      ['5720001', 0, 800],
    ],
    { draft: true },
  );
  await entry(
    A.posted,
    `make_date(${thisYear}, 1, 2)`,
    'Donación de ejemplo',
    'income',
    [
      ['5720001', 2000, 0, A.postedLine],
      ['7400002', 0, 2000],
    ],
    { counterparty: A.donor, project: A.project },
  );
  await statement(
    A.statement,
    untilToday(1),
    untilToday(3),
    [5000, 7000],
    [A.matchedLine, untilToday(3), 2000, 'TRANSFERENCIA DE PERSONA DONANTE DE EJEMPLO'],
    A.posted,
  );
  await statement(
    A.openStatement,
    untilToday(4),
    untilToday(4),
    [7000, 5750],
    [A.openLine, untilToday(4), -1250, 'RECIBO SUMINISTRO DE EJEMPLO'],
  );
  await client.query(
    `INSERT INTO app.budget_lines (id, fiscal_year, account_id, amount_cents)
     SELECT $1, ${thisYear}, a.id, 50000 FROM app.ledger_accounts a WHERE a.code = '62'`,
    [A.budget],
  );
  await client.query(
    `INSERT INTO app.receipts (id, entry_id, file_name, content_type, byte_size, sha256)
     VALUES ($1, $2, 'justificante-de-ejemplo.pdf', 'application/pdf', 1024, repeat('a', 64)),
            ($3, $4, 'ticket-de-ejemplo.jpg', 'image/jpeg', 2048, repeat('b', 64))`,
    [A.receipt, A.posted, A.draftReceipt, A.draftWithReceipt],
  );
};

/** The site's content (CONTENT): written as the writer, the page published as the publisher, through the staff app. */
const loadContent = async (client: pg.Client): Promise<void> => {
  const as = (userId: string) =>
    client.query(
      `SELECT set_config('app.user_id', $1, true), set_config('app.aal', '2', true),
              set_config('app.channel', 'web', true)`,
      [userId],
    );
  const C = CONTENT;
  await as(USERS.writer);
  await client.query(
    `INSERT INTO app.content_items (id, path) VALUES ($1, '/pagina-de-ejemplo'),
                                                   ($2, '/pagina-firmada'),
                                                   ($3, '/pagina-de-ejemplo/una-pregunta')`,
    [C.page, C.signed, C.question],
  );
  await client.query(
    `INSERT INTO app.section_themes (id, page_id, name)
     VALUES ($1, $3, 'Tema de ejemplo'), ($2, $3, 'Tema sin dudas')`,
    [C.theme, C.themeToFill, C.page],
  );
  await client.query(
    `INSERT INTO app.content_revisions (id, item_id, title, body, theme_id, claim, answer, sources, keywords)
     VALUES ($1, $3, '¿Una duda de ejemplo?', '', $4, 'Es una duda.', 'Respuesta de ejemplo.',
             'Fuente de ejemplo.', 'palabra'),
            ($2, $3, '¿Una duda de ejemplo, corregida?', 'Más de ejemplo.', $4, NULL,
             'Respuesta de ejemplo.', NULL, NULL)`,
    [C.questionRevision, C.questionDraft, C.question, C.theme],
  );
  await client.query(
    `INSERT INTO app.content_revisions (id, item_id, title, body, happened_on, byline)
     VALUES ($1, $2, 'Página de ejemplo', 'Texto de ejemplo.', NULL, NULL),
            ($3, $2, 'Página de ejemplo, corregida', 'Texto de ejemplo, corregido.', NULL, NULL),
            ($4, $5, 'Artículo de ejemplo', 'Texto del artículo.', current_date - 1, 'Persona de ejemplo')`,
    [C.pageRevision, C.page, C.pageDraft, C.signedRevision, C.signed],
  );
  await as(USERS.publisher);
  await client.query(
    `INSERT INTO app.content_publications (item_id, published_revision_id) VALUES ($1, $2), ($3, $4)`,
    [C.page, C.pageRevision, C.question, C.questionRevision],
  );
  await client.query(
    `INSERT INTO app.redirects (id, from_path, to_path) VALUES ($1, '/pagina-antigua', '/pagina-de-ejemplo')`,
    [C.redirect],
  );
  await client.query(
    `INSERT INTO app.site_navigation_revisions (id, document)
     VALUES ($1, jsonb_build_object('footer', '{"columns": []}'::jsonb, 'icons', '[]'::jsonb,
              'menu', jsonb_build_array(
                jsonb_build_object('label', 'Ejemplo', 'page', $3::text),
                jsonb_build_object('label', 'Sin publicar', 'page', $4::text)))),
            ($2, '{"menu": [], "footer": {"columns": []}, "icons": []}')`,
    [C.navigation, C.navigationDraft, C.page, C.signed],
  );
  // In the place of the first version, which a migration published (navigation_first_version).
  await client.query(
    `INSERT INTO app.site_navigation_publication (revision_id) VALUES ($1)
     ON CONFLICT (singleton) DO UPDATE SET revision_id = excluded.revision_id`,
    [C.navigation],
  );
  await client.query(
    `INSERT INTO app.site_notices (id, text, page_id, starts_at, ends_at)
     VALUES ($1, 'Aviso de ejemplo', $3, now() - interval '1 day', now() + interval '1 day'),
            ($2, 'Aviso por venir', NULL, now() + interval '1 day', NULL)`,
    [C.notice, C.noticeToCome, C.page],
  );
  await client.query(
    `INSERT INTO app.content_images (id, alt, width, height) VALUES ($1, 'Imagen de ejemplo', 1600, 900)`,
    [C.image],
  );
  await client.query(
    `INSERT INTO app.site_texts (id, language, published, spanish, text)
     VALUES ($1, 'ca', false, 'Menú', 'El menú'), ($2, 'ca', true, 'Menú', 'Menú')`,
    [C.text, C.textShown],
  );
  await client.query(
    `INSERT INTO app.site_feeds (id, kind, name, url, source_url)
     VALUES ($1, 'rss', 'Fuente de ejemplo', 'https://blog.ejemplo.test', 'https://blog.ejemplo.test/feed')`,
    [C.feed],
  );
  await client.query(
    `INSERT INTO app.site_feed_hidden_items (feed_id, key) VALUES ($1, 'entrada-oculta')`,
    [C.feed],
  );
  // Written directly: what is read of a feed comes through private.record_feed_read (migration site_feeds).
  await client.query(
    `INSERT INTO app.site_feed_items (id, feed_id, key, title, url, happens_at, image_url, image)
     VALUES ($1, $3, 'entrada', 'Entrada de ejemplo', 'https://blog.ejemplo.test/entrada', now() - interval '1 day',
             'https://blog.ejemplo.test/foto.jpg', '\\x0102'),
            ($2, $3, 'entrada-oculta', 'Entrada oculta', 'https://blog.ejemplo.test/oculta', now() - interval '2 days',
             NULL, NULL)`,
    [C.feedItem, C.feedItemHidden, C.feed],
  );
  // Likewise, through private.record_link_checks (migration outside_links).
  await client.query(
    `INSERT INTO app.outside_links (url, checked_at, answer, gone_times, gone_since)
     VALUES ($1, now() - interval '1 day', 'gone', 2, now() - interval '2 days')`,
    [GONE_LINK],
  );
  await client.query(
    `INSERT INTO app.site_feed_reads (feed_id, read_at, succeeded_at) VALUES ($1, now(), now())`,
    [C.feed],
  );
  await client.query(
    `INSERT INTO app.site_home_revisions (id, document)
     VALUES ($1, jsonb_build_object('blocks', jsonb_build_array(
                   '{"type": "hero", "kicker": "", "title": "Portada de ejemplo", "lead": "", "buttons": []}'::jsonb,
                   jsonb_build_object('type', 'news', 'title', 'Novedades', 'link', NULL,
                                      'feeds', jsonb_build_array($3::text))))),
            ($2, '{"blocks": [{"type": "hero", "kicker": "", "title": "Portada corregida", "lead": "", "buttons": []}]}')`,
    [C.home, C.homeDraft, C.feed],
  );
  // In the place of the first version, as the menu's (home_first_version).
  await client.query(
    `INSERT INTO app.site_home_publication (revision_id) VALUES ($1)
     ON CONFLICT (singleton) DO UPDATE SET revision_id = excluded.revision_id`,
    [C.home],
  );
};

/**
 * The emails' fixtures: the draft as the staff app writes it; the one sending as the press leaves it, written directly
 * (Ana has no email, so the press itself would refuse to send it to nobody).
 */
const loadMailings = async (client: pg.Client): Promise<void> => {
  await client.query(
    `SELECT set_config('app.user_id', $1, true), set_config('app.aal', '2', true),
            set_config('app.channel', 'web', true)`,
    [USERS.adminA],
  );
  await client.query(
    `INSERT INTO app.mailings (id, subject, body, body_nameless, criteria)
     VALUES ($1, 'Reunión de bienvenida', 'Hola, {nombre}: te esperamos.', NULL, '{"stages": ["new"]}'),
            ($2, 'Correo de ejemplo', 'Hola: un correo de ejemplo.', NULL, '{}')`,
    [MAILINGS.draft, MAILINGS.sending],
  );
  // As the owner, as private.queue_mailing moves it: the staff app can't (migration mailings).
  await client.query('SET LOCAL ROLE pauseai_backoffice_owner');
  await client.query(
    `UPDATE app.mailings SET status = 'sending', sent_by = $2, sent_at = now() WHERE id = $1`,
    [MAILINGS.sending, USERS.adminA],
  );
  await client.query('RESET ROLE');
  await client.query(
    `INSERT INTO app.mailing_recipients (id, mailing_id, person_id, status, reason)
     VALUES ($1, $2, $3, 'skipped', 'no_email')`,
    [MAILINGS.recipient, MAILINGS.sending, PEOPLE.ana],
  );
};

# Plan: PauseAI España backoffice

This plan covers the milestones, the decisions taken and still open, and the open questions. Scope comes from
[BRIEF.md](BRIEF.md); decisions are recorded in [adr/](adr/); details are in [spec/](spec/).

## How we work

- Claude implements in small commits, each with what was run and what it showed.
- Dani reviews and decides:
  - **Line by line:** migrations, RLS, grants and gitops changes.
  - **By demo:** the UI.
- Each milestone ends with green CI, a deploy and a short demo note, recorded in [Tracking](#tracking).
- Git history stays flat: rebases, not merges.

## This week

Before any code, and not blocked by it:

1. **Agree the rule** with the community's admins: whoever approves or sees a join or a leave reports it. Until M1
   ships, in a shared note; from M1, to the bot.
2. **If the community allows it, require approval to join**, so every arrival passes through an admin who can
   report it.
3. **Create the bot** with BotFather and keep its token for the gitops secret.
4. ~~**Ask Global** for a read-only API token to its Airtable~~: closed in 2026-12 (R107).

## Specs, written just in time

Each spec is reviewed by Dani before the milestone that builds it starts:

| Spec                                   | Ready before                    | Status                                            |
| -------------------------------------- | ------------------------------- | ------------------------------------------------- |
| [Data model](spec/data-model.md)       | M0 (its M0 tables), then M1, M3 | M0 tables drafted; awaits review                  |
| [Onboarding](spec/onboarding.md)       | M1                              | Drafted from the specification                    |
| [Personal data](spec/personal-data.md) | M2                              | Drafted; D9 and D12 decided; the notice is Dani's |
| [Outreach](spec/outreach.md)           | M3                              | Drafted from the specification                    |
| [Accounting](spec/accounting.md)       | M6                              | Approved 2026-10-30 with ADR-0006                 |
| [Member emails](spec/member-emails.md) | M8                              | Drafted 2026-12-13 from ADR-0007, accepted        |

## Milestones

The order makes **G1 and G2 usable first**, and the census (G3) follows straight after. M1 is the smallest thing
that fixes the immediate problem. Backups are Dani's, in gitops, separately from this plan.

### M0: Foundations

**Ships:**

- **Monorepo toolchain:** pnpm, Turbo, TypeScript 7, oxlint, Prettier, Vitest, Changesets, Renovate with a 3-day
  release delay, husky and lint-staged, markdownlint.
- **Local Postgres 18** through compose, with the owner and the four runtime roles as in production.
- **Migrations:**
  - the baseline: schemas, and grants closed by default;
  - the actor helpers, the channel included;
  - column conventions (`private.stamp`);
  - the audit log;
  - staff and their roles;
  - invitations;
  - Better Auth's `auth` schema, with the sessions' `aal` and the trigger refusing an aal2 session to an account
    without a second factor.
- **`packages/db`:** Kysely, `withActor`, pools, with database tests: catalog meta-tests and the RLS matrix.
- **`apps/api`** (Fastify):
  - `/healthz`;
  - Better Auth with mandatory TOTP and backup codes;
  - invitation lookup and acceptance;
  - staff and invitations admin routes, and the audit log route;
  - password recovery mail;
  - the owner's commands `create-account` and `reset-authenticator`;
  - the session clean-up job's entrypoint.
- **`apps/web`** (Next.js staff UI, in Spanish):
  - sign-in, the TOTP challenge and enrolment;
  - forgot and set password;
  - invitation acceptance;
  - a placeholder Hoy home;
  - Equipo: invite, revoke, change roles, deactivate;
  - Registro (the audit log), for admins.
- **Packages:** `packages/ui` (Panda preset), `packages/i18n` (Spanish messages), `packages/observability` (Sentry
  privacy options and the browser relay).
- **Helm umbrella chart:** the migrations Job; the API, with the session clean-up CronJob and its NetworkPolicy;
  the web app, with its HTTPRoute and NetworkPolicy.
- **CI:** lint, formatting, type check, unit tests, database tests, Helm lint, an E2E smoke; and the release
  workflow to the registry.
- **Playwright E2E smoke:** sign-in with TOTP, an invitation, axe.
- **Gitops entries** prepared, not pushed ([R10](#decisions-to-review-taken-by-claude-while-dani-was-away)).
- **Runbooks:** the first admin, and a lost authenticator.

### M1: Onboarding MVP

**Ships:**

- **First task: the Airtable spike** ([ADR-0005](adr/0005-airtable-intake.md)), run locally against the real link:
  does the view load without a full browser, does it allow a CSV download, what are its columns?
- **People:** profiles, identities, sources, community presence, stages, owners, next actions and the timeline
  ([onboarding §1–§2](spec/onboarding.md#1-concepts)); the "needs attention" rules, with thresholds in settings.
- **Settings:** thresholds and the community chats list.
- **Views:** Hoy, Sin asignar, Onboarding Pipeline, Personas (CSV export for admins, audited), Persona with its quick actions,
  Añadir rápido, Bandeja, Importar, Ajustes → Telegram.
- **Matching and merge** ([onboarding §6](spec/onboarding.md#6-matching-and-merging)).
- **Intake:** the Airtable sync as `ingest` (hourly CronJob and on demand), if the spike works; the CSV import
  either way.
- **The Telegram bot** ([ADR-0004](adr/0004-telegram-bot.md)): linking, the webhook, the commands, deleting
  messages with contact details, the bot channel's limits in RLS.
- **Notifications:** the team group (optional, D11), the daily digest (Telegram, email fallback).
- **Jobs:** the Airtable sync, the daily digest, the dialog clean-up.
- **E2E:** linking Telegram, `/joined` (`/alta`) through a fake Bot API, claim from the team group, quick-add, CSV
  import, log attempt, merge.

### M2: Census

**Ships:**

- **The public forms app** (`apps/forms`), its host and route, and the `public` role's grants.
- **The census form** with the generic link and personal links, the age check, consent and the privacy notice
  ([onboarding §7](spec/onboarding.md#7-the-census)).
- **WhatsApp handover links** ([onboarding §7.3](spec/onboarding.md#73-whatsapp-handover-links)).
- **Skills, interests and teams:** the lists edited in settings.
- **The Censo view:** progress, and the queue of personal links still to send.
- **Rights:** export a person's data (JSON) and erase a person (anonymisation), both audited
  ([personal data §8](spec/personal-data.md#8-notice-and-rights)). Placed here by Claude: the specification gave
  them no milestone, and the census is when most personal data arrives.
- **E2E:** a census submission.

### M3: Outreach

**Ships:**

- Organisations, contacts, campaigns and their letter, targets ([outreach spec](spec/outreach.md)).
- The Siguiente queue and the handover (`mailto:`, copy buttons, `wa.me`).
- The views: Campañas, Contactos, Organizaciones, the campaign's letter.
- ~~The one-off import from the `outreach` repo~~: shipped, then dropped with what it brought (R101).

### M4: Tools and insight

**Ships:**

- **Funnel metrics:** the Panel (counts by stage, arrivals per week by source, time to first contact, unassigned
  for more than 48 hours).
- ~~**An MCP server with member tokens**~~ Not now (D10); one for the site's pages alone came with M7 (R109).
- ~~**Retention automation**~~ Not built: D9 decided no automatic erasure.

### M5: After first use

What Dani found using the deployed backoffice (2026-10-16), in the order he agreed:

1. **The phone:** a person's page opens with its quick actions (Me lo quedo, Abrir WhatsApp, the stage), then the
   next step, contact, profile and history, with adding a phone or email behind a button; Hoy shows the ten oldest
   unassigned, then "Ver los N sin asignar".
2. **The menu in groups by role:** Onboarding, Outreach, Equipo, then Ajustes and Salir; a sidebar on a computer,
   the same groups in "Menú" on a phone; Censo hidden while the census form is off.
3. **Fewer stages, and dates in the past:** Por clasificar folds into Nuevo, and Contactando and En conversación
   into "En contacto" (whether they replied is on each contact attempt); "Llegó el" on each person (never in the
   future), with "Sin asignar" only for arrivals of the last 30 days; an optional date on attempts, notes and stage
   changes for when it happened, next to when it was recorded and by whom, which stays as it is. Also **"Llegó
   por"**, where someone came from (Dani: "Email, Whatsapp, Discord for now"; Discord brings several a month), next
   to the existing source, which stays as how they were entered: a list admins edit in Ajustes (WhatsApp, Email,
   Discord, Formulario de PauseAI Global, Otro to start), no free text so the Panel can count it; the bot's /alta
   assumes WhatsApp, Global's form fills its own, Añadir asks, a CSV may bring a column, existing people stay empty;
   the Panel counts arrivals by it. And a **Discord username** as a contact detail next to phone and email, for
   duplicates and for reaching them (nothing messages anyone on its own). "Llegó el" may be unknown ("No se sabe";
   Dani, 2026-10-16): never "Sin asignar", left out of the Panel's weeks and waits (a line counts them), filterable;
   Añadir offers today and lets it be emptied; a CSV's "Llegó el" column (dd/mm/yyyy or yyyy-mm-dd) retrofills older
   members with their stage. The team group hears only of arrivals within a window admins set in Ajustes, a week by
   default (Dani, 2026-10-16: "maybe make it configurable and by default a week?"; migration `150400`), by the
   instant post and the sweep alike. **Done:** four migrations, `20261016150000` to `150300`: the Discord kind; the list
   (`app.arrival_channels`); the dates, "Llegó por" and Discord on people, events and intakes; and the stage fold, a
   type swap that moves Por clasificar to Nuevo (their "Llegó el" stays unknown) and En conversación to En contacto,
   with a history line each. Existing people's "Llegó el" is the day they were added. The old "Llegó por" label on
   sources is now "Entró por". Mutation list `arrivals`.
4. **Cards that say who someone is:** the name with the province, a one-line internal summary (staff only, never
   to Telegram), and what's missing in plain words ("Falta: correo · qué quiere hacer"). **Done:** migration
   `20261016170000` (`people.summary`; erasure clears it, a merge keeps it); every card (Hoy, Personas, the
   Onboarding Pipeline, the Bandeja, Censo) and the person's page; "Resumen interno" in the profile editor (R43, R44).
   Mutation list `cards`.
5. **Staff linked to their person:** an admin links an account to its person (suggested by a shared email); the
   person shows an "Equipo" badge and Personas filters by it; the link grants nothing, and the person outlives a
   deactivated account. **Done:** migration `20261016170100` (`staff.person_id`, unique; only someone still there;
   `private.staff_person_suggestions`, ADR-0002); "Cuenta del equipo" on the person's page and "Su ficha" on Equipo;
   "Del equipo" in the filters (R45, R46). When a team member joined is their person's "Llegó el" (step 3), which
   the profile edits, so nothing more records it (Dani asked, 2026-10-16). Mutation list `staff-person`.
6. **Private contacts and organisations:** "Solo yo" or "Equipo" on each contact, organisation and note; admins
   don't see others' private records in the app (rights requests still cover them); an admin chooses who inherits
   them when someone leaves; a private contact neither blocks nor reveals a team one, and sharing offers a merge;
   campaigns target shared contacts only. Organisations get the same timeline of dated notes as contacts (today
   they have one notes field), and notes on both take an optional date for when the conversation happened (as in
   step 3), so extracts from past conversations can be kept, privately or for the team (Dani, 2026-10-16). The legal
   basis doesn't hold it up: notes are the same processing in any tool (Dani, 2026-10-17: "go with step 6"); the
   assessment and the notice's paragraph are drafted for Dani apart. **Done:** migrations `20261017120000`
   (`app.organisation_notes`, a note's `happened_on`; the notes field became each organisation's first note, R50) and
   `120100` (`private_to` on contacts, organisations, contact events and organisation notes; the policies, the
   triggers and five definer functions, ADR-0002); the "Quién lo ve" choice, mark and filter, sharing and its merge
   offer in Contactos and Organizaciones, the rights request in Contactos, the inheritance in Equipo (R51 to R55).
   Mutation lists `organisation-notes` and `private-records`.
7. **Mensajes: the WhatsApp messages newcomers receive, written by the team, not in code** (D15; Dani, 2026-10-16:
   "it should be a template that we craft somewhere (not code)"). A page in the Onboarding group where the onboarding
   team writes the welcome (a person's "Abrir WhatsApp") and the census link's message (Censo), several per purpose,
   each with a title, picked when WhatsApp is opened. Placeholders `{nombre}`, `{yo}` and the census link's
   `{enlace}`, which it must carry; anything else is said as it's typed and refused by the database. A version for
   someone without a name when `{nombre}` is used, drafted from the message; a preview with an example person; every
   change a new version, and the contact attempt (and the census link) naming the message and version that went out,
   which the history shows by title. Retired, never deleted. The code keeps a neutral message for a purpose with none
   in use, which no longer says "onboarding". The texts themselves come from Dani's Google Doc, entered in the page.
   Choices in R39 to R42. **Done:** migrations `20261016160000` to `160200` (the table; attempts and census links
   naming their message); mutation list `message-templates`.

### M6: Cuentas

The association's books (D20, [ADR-0006](adr/0006-accounting.md), [accounting spec](spec/accounting.md)), approved
by Dani on 2026-10-30, ready for public utility (D24).

**Ships**, in the spec's steps:

1. **The books:** the `tesoreria` role; the chart, seeded from the small non-profits' plan; the bank account; the
   first year, opened at zero; Ingreso, Gasto, Traspaso and Asiento manual; receipts on the API's volume, encrypted
   (D21); posting, numbering and Corregir; projects; the journal, the ledger, income and expenses, the balance sheet
   and the income statement, with their CSV exports; closing a year after the assembly. The gitops side (the volume,
   `RECEIPTS_KEY`, both in the backup plan) is Dani's, prepared on a local branch.
2. **The bank:** statements imported with a dry run and matched to entries; a budget per year.
3. **Later, when needed:** reimbursements asked for from the staff app; member fees; donation certificates.

**Step 1 done** (2026-10-30), released the same day with its gitops side (the volume and the sealed key):
migrations `20261030140000` to `140400` (the `tesoreria` role, which sees the team; the chart seeded from PYMESFL, 129
marked as the year's result and donations on their own account; counterparties, projects, fiscal years, the journal
and its rules, receipts' rows and `private.receipts_without_row`) and `150000` (the books' exports recorded); the
API's `/api/accounting` routes, with money and days the Spanish way in `packages/domain`; receipts encrypted on the
API's volume, set aside when they have no row (ADR-0006 decision 7, amended); the chart's `receipts` values and
`scripts/seal-receipts-key.sh`; the Cuentas pages; the volume and `RECEIPTS_KEY` in gitops
([receipts](runbooks/receipts.md)). Mutation lists `accounting`, `accounting-api`, `receipts`, `cuentas-web`. Before
the first year closes, a gestoría or a treasurer looks at the chart and the reports.

**Step 2 done** (2026-10-30), not released: migrations `20261030160000` (bank statements and their lines, each
matched to the entry that records it) and `160100` (a budget per year by income or expense account); Norma 43 read
in `packages/domain` with every total checked; the API's import (a dry run first, R17), matching by suggestion or by
number, "Anotar" (an entry posted and matched at once), what the bank and the books say, and the budget's routes;
Banco and Presupuesto, reached from Movimientos (R95). Norma 43 alone: a CSV import waits on knowing which format the
bank gives (Dani, 2026-10-30). Mutation lists `bank`, `bank-api` and `cuentas-web`.

### M7: Contenido

The new pauseai.es's pages and articles, written and published here ([content spec](spec/content.md); pauseai-es
ADR-0003 and its PLAN, phase 4, decisions D10 and D11, 2026-12-07). The site reads only what is published, through a
route of its own.

**Ships**, in the spec's steps (§8):

1. **C1:** the `redaccion` and `publicacion` roles; items, append-only revisions, publications; the staff API to save
   and list.
2. **C2:** the editor screen with preview; publish, withdraw, the revisions list.
3. **C3:** the site's read route and port, the refresh call, redirects and moving a page.
4. **C4:** pictures: upload, resizing, the library, the persistent volume (its gitops side Dani's).
5. **C5:** search (done, R145); scheduling and its job.
6. **C6:** the 17 pages kept, saved as drafts through the writing assistant (R109,
   [ADR-0008](adr/0008-writing-assistant.md)), then read and published.

**C1's database built** (2026-12-07), not released: migrations `20261207100000` (the two roles), `100100` (both see
the team) and `100200` (content items, revisions and publications; their rules); the roles in the API, the web app's
lists and the team page's labels. Database tests: 5,381 and the API's 113 passed, the writer and the publisher tried
on every table through the staff app and the bot. Mutation list `content`: 20 of 20 killed; the first run's three
survivors showed the matrix wasn't trying the new users yet, and now it does.

**C1's staff API built** (2026-12-07), not released: `/api/content` lists, creates, saves and reads pages, articles and
their revisions ([staff API](spec/staff-api.md), M7), checking each body first in `packages/domain/src/content.ts`
(Markdown with the four named blocks and uploaded images; raw HTML and unknown blocks refused, inline names read as
text); writes take up to 640 KB, refused unread from anyone not signed in. API tests: 12 in `content-api.spec.ts`.
Mutation list `content-api`: 21 of 22 killed, one equivalent (the guard that refuses a big body before reading it).
Released 2026-12-08 (migrations 0.13.0, API 0.15.0, web 0.20.0).

**C2 released** 2026-12-08 (API 0.16.0, web 0.21.0): publishing and withdrawing in the API (`POST /api/content/:id/publish`,
`/withdraw`, Publicación and admins alone); in the web app, Web › Páginas y artículos (for Redacción and Publicación;
an admin gets it by holding one, so their menu still fits a laptop, R95): the list with what the site shows of each,
a new page or article, the editor (body checked as it's typed, the preview beside it, rendered as React elements,
never as HTML), every version, and publishing the latest or an earlier one, or withdrawing. E2E covers Redacción
writing and saving and Publicación publishing, republishing an earlier version and withdrawing, axe on each page.
The preview's unit tests show raw HTML printed as text, unsafe links and videos never made live; mutation list
`content-web`: 7 of 7 killed.

**C3, what the site reads**, in three parts: C3a the database, C3b the API's site port and the refresh call, C3c
moving a page and the redirects in the staff app. **C3a released** (2026-12-11): `app.redirects`, never
from a page's address and always to one, so none chains or leads nowhere; moving a page (Publicación and admins)
redirects its old address, and what led there, to the new one, in the same transaction; and three definer functions
for `pauseai_backoffice_public`, the site's reads: the published page at an address, a kind's index without bodies,
the redirects. ADR-0002 amended (§4, §7, the role table); the catalog pins the public role to its five functions.
Mutation list `content-site`: 22 of 24 killed, 2 equivalent (each with its reason).

**C3b released** (2026-12-11): the API serves the site on a port of its own (`SITE_PORT`, 3004), with a
secret shared with the site alone: the published page at an address, a kind's index, the redirects, as the public
role. Publishing and withdrawing tell the site which cached reads to drop (`SITE_REFRESH_URL`), after the commit and
without waiting. The chart has the port, the settings (off without the secret) and the policy rules: the site's pods,
from their own namespace once named, to the site port alone, and the API out to them for the refresh; the network
policy check covers both, and closed by default. Mutation lists `site-api` 18 of 18, `network` 12 of 12 (7 new).

**C3c released** (2026-12-11): Publicación and admins move a page from its screen (Dirección), and add and
remove redirects in Páginas y artículos › Redirecciones, which Redacción reads; each tells the site what changed. The
rules' refusals answer in their own words (`pageThere`, `noPage`, `redirected`). E2E: Publicación moves a page, sees
its old address among the redirects, is told why a page's own address can't redirect, adds one and removes it;
Redacción reads them and changes nothing. Mutation list `content-moves`: 14 of 15 killed, 1 equivalent.

### M8: Correos

Emails to members (D26, D27, [ADR-0007](adr/0007-emails-to-members.md), accepted 2026-12-13;
[member emails spec](spec/member-emails.md)). The first: the newcomers who arrived up to a date, invited to an
onboarding meeting.

**Ships**, in steps:

1. **E1, the database:** emails and their recipients; the list frozen by one function, with what is always left
   out; the claim that sends each one at most once; "No quiere correos" from a person's latest answer to email; the
   unsubscribe's definer function for `public`; RLS, the matrix, ADR-0002 amended, mutations.
2. **E2, the staff side:** Correos in the Onboarding group: writing, the criteria, the preview with who is left out
   and why, a test to oneself, "Enviar a N personas" behind the second factor, "Detener", each email's counts; the
   person's history, and "No quiere correos" on their page and in Personas' filters.
3. **E3, delivery:** the queue, sent from the API on the press and by an hourly CronJob within the budget; retries;
   the team group's notice; the chart's values. The sender of its own and the budget in gitops are Dani's.
4. **E4, unsubscribing:** the forms app's page and its one-click route, rate-limited like the census.

**E1 built** (2026-12-13), not released: migrations `20261213100000` (the history's `emailed` and the link's
`unsubscribe` as a source) and `100100` (`app.mailings` and `app.mailing_recipients`, admins alone; the audience's
rules in `private.mailing_audience`; the press, `private.queue_mailing`; delivery's `private.mailing_claim` and
`private.mailing_done`, outside any actor; the public role's `private.unsubscribe`; staff record a person's answer to
email; the sender's name and Reply-To in Ajustes; erasure takes the rows). ADR-0002 amended. Database tests: 6,002
passed on Postgres 19 (the matrix with both tables, 21 rules in `mailings.spec.ts`). Mutation list `mailings`: 37 of 37
killed; the first run's one survivor (a frozen address gone while another remains) has its test now.

**E2 built** (2026-12-13), not released: `packages/domain/src/member-emails.ts` (what the database would refuse, said
as it's typed; filling in `{nombre}`; the end the app adds); the API's `/api/mailings` routes (drafts, who an email
would reach and who not and why, a test to the admin's own address ten an hour, the press with the second factor and
the number the admin saw, "Detener", recipients by name), a person's answer to email (`/api/people/:id/email-answer`,
and on their page), Personas' "Fecha de alta" range and "Correo" filters, Ajustes' sender and Reply-To, the team
group's notice; the web app's Correos (`/correos`, a new email, one email, draft or sent), "Escribir un correo a estas
personas" and choosing for a draft in Personas, "No quiere correos" on a person's page, the history's "Correo a la
comunidad". Delivery is E3: an email sent now stays queued. Choices in R100.

**E3 built** (2026-12-13), not released: migration `20261213120000` (the claim hands over Ajustes' sender and
Reply-To, which delivery, without an actor, can't read); `src/mail/mailings.ts`, one delivery for the API after a press
and the hourly CronJob `mailings` (`dist/jobs/mailings.js`): a token per row, what the budget allows, a pause between
two, a refusal for good kept with its code and one for now tried again three times; the chart's `mailings` values
(the job, the API's env, a sender of their own, the jobs' network policy and their mail egress),
`scripts/seal-mail-secret.sh` making that sender's secret too, the deploying runbook's M8. E2E sends one and reads it
in the stand-in mailbox.

**E4 built** (2026-12-13), not released: the forms app's `/baja` (it asks; only its button says no, as link checkers
open links), `/baja/confirmar` (the button's post and a mail provider's one-click post, RFC 8058, which comes from
another site and carries the token in the address; the same answer whatever the token, and an unreachable API said as
such) and `/baja/hecho`; the API's `POST /public/unsubscribe` on the forms port, as the public role, with the forms
app's secret and a limit per visitor; `/privacidad` sends visitors to the association's own notice once
`PRIVACY_NOTICE_URL` is set, so an email's link is always the right one. E2E: the link in a delivered email says no,
and a one-click post does for another. Mutation list `unsubscribe`: 9 of 9 killed.

**Before the first email:** Dani's calls in ADR-0007 (the basis and the LSSI, those who never answered the census,
the wording of the end, the privacy notice's processors). Meanwhile, the onboarding meeting's invitation can go
person by person, as today: from each one's page, with a message from Mensajes ("Abrir WhatsApp", "Abrir el
correo").

## Decided

| ID      | Decision                                                                                                                                                                                                                                                   | By               |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| **D1**  | WhatsApp joins and leaves are reported to a Telegram bot by whoever sees them. No WhatsApp integration for now                                                                                                                                             | Dani, 2026-10-15 |
| **D2**  | Airtable is read through Global's shared view link, kept as configuration (a sealed secret) ([ADR-0005](adr/0005-airtable-intake.md))                                                                                                                      | Dani, 2026-10-15 |
| **D3**  | No mailbox is read: the Airtable view carries the same data as the notification emails                                                                                                                                                                     | Dani, 2026-10-15 |
| **D4**  | The staff UI is on the public gateway with mandatory two-factor (no VPN)                                                                                                                                                                                   | Dani, 2026-10-15 |
| **D9**  | Retention: no automatic erasure. A person's data stays until an admin erases it (`private.anonymise_person`)                                                                                                                                               | Dani, 2026-10-16 |
| **D10** | No MCP server for now. Revisit once the association agrees to send personal data to an LLM provider. The site's pages, with nothing about anyone, are R109's                                                                                               | Dani, 2026-10-16 |
| **D11** | The bot must work for one person. The team group is optional: on when a group is configured                                                                                                                                                                | Dani, 2026-10-15 |
| **D12** | Names and phone numbers may go through the Telegram bot, which deletes the messages once saved (ADR-0004)                                                                                                                                                  | Dani, 2026-10-16 |
| **D13** | The Telegram bot is the onboarding team's alone: only staff with the onboarding role link and use it, not an admin without it; losing the role unlinks (ADR-0004)                                                                                          | Dani, 2026-10-16 |
| **D14** | The staff app and the bot say "onboarding", not "acogida"; the board by stage is the "Onboarding Pipeline", at `/pipeline`                                                                                                                                 | Dani, 2026-10-16 |
| **D15** | The WhatsApp messages newcomers receive are written by the team in the staff app (Mensajes), not in code; the code keeps a neutral fallback (PLAN M5)                                                                                                      | Dani, 2026-10-16 |
| **D16** | The WhatsApp group's history comes in with those who left, as Baja, to keep who was in the community and when (R56)                                                                                                                                        | Dani, 2026-10-18 |
| **D17** | One sign-up day, "Fecha de alta", whatever the way in; one way in, "Canal de alta", which "Entró por" and "Llegó por" merge into (R58)                                                                                                                     | Dani, 2026-10-18 |
| **D18** | Each onboarder writes their own messages in Mensajes, which only they see and are offered first; the team's are written by admins (R71)                                                                                                                    | Dani, 2026-10-21 |
| **D19** | The community is Spain's, Spaniards abroad, Latin America's and Latin Americans abroad; a person has a country where they live, and may say where they're from (R74)                                                                                       | Dani, 2026-10-22 |
| **D20** | The association's accounts come into scope, from the first movement: a `tesoreria` role records, admins read ("follow best practices"); no history to import ([ADR-0006](adr/0006-accounting.md))                                                          | Dani, 2026-10-30 |
| **D21** | Receipts are stored on a persistent volume mounted in the API, not in Postgres                                                                                                                                                                             | Dani, 2026-10-30 |
| **D22** | Signing in less often: optional passkeys (desktop and phone, Enpass included), and sessions that end 48 hours after their last use, a week after sign-in at most (R92)                                                                                     | Dani, 2026-10-30 |
| **D23** | The riskiest actions (erasure, exports, the rights lookup, Equipo's changes, admins' Ajustes, the audit log, adding a passkey) want a second factor of the last 12 hours: a code typed again, or a passkey ("ok go for it"; R93)                           | Dani, 2026-10-30 |
| **D24** | Becoming an association of public utility is the goal: the books are kept ready for it (donors' tax ID and province, donations told apart) ([ADR-0006](adr/0006-accounting.md))                                                                            | Dani, 2026-10-30 |
| **D25** | Cuentas' screens open simple, the rest a click away where it's used: Ingreso and Gasto first, a counterparty added from the form, projects out of sight until there is one, the bank account first in Plan de cuentas ("Simple first"; accounting spec §2) | Dani, 2026-10-30 |
| **D26** | Emails to members come into scope: an admin writes one for the people who match some criteria and presses send; never to outreach contacts, never a newsletter ([ADR-0007](adr/0007-emails-to-members.md))                                                 | Dani, 2026-12-12 |
| **D27** | Admins alone write and send emails to members; onboarding sees who was told in each person's history and records a person's "no" ([ADR-0007](adr/0007-emails-to-members.md))                                                                               | Dani, 2026-12-13 |
| —       | Backups are handled in gitops, separately from this plan                                                                                                                                                                                                   | Dani, 2026-10-15 |
| —       | Legal and privacy calls (D9, D12, the privacy notice) are Dani's, for the association                                                                                                                                                                      | Dani, 2026-10-15 |

## Open decisions

Each has a recommendation. Unless Dani objects, the recommendation is what gets built.

| ID     | Decision           | Options                                                                                | Recommendation                                                                                                                                  |
| ------ | ------------------ | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **D5** | Tenancy            | Single organisation, or tenant-ready from day one                                      | **Single.** Another chapter runs its own instance, on its own Postgres server ([R13](#decisions-to-review-taken-by-claude-while-dani-was-away)) |
| **D6** | UI language        | Spanish only, or English source with mandatory Spanish                                 | **Spanish only**, through message files (use-intl, as next-intl) so a locale can be added later                                                 |
| **D7** | Access granularity | Module roles, or "a volunteer sees only their own people"                              | **Module roles** for v1; revisit when the team grows past about 8                                                                               |
| **D8** | Outreach sending   | A person sends (handover), or the app sends through the mail server per explicit click | **A person sends**, as the outreach repo already does                                                                                           |

## Open questions

Nothing blocks M0. These get answered along the way:

1. ~~**The shared view (M1's first spike)**~~ Answered 2026-10-15: it loads without a browser, allows a CSV
   download, and its columns are in [ADR-0005](adr/0005-airtable-intake.md#decision). One question remains for
   Dani: R14 below.
2. **The census's lists:** skills and areas to help in, filled in by an admin in settings before the census goes
   out ([onboarding §7.2](spec/onboarding.md#72-the-form-m2)).
3. **Community chats** for the bot's chat picker: optional; a free-text chat name works too.

Unless told otherwise, `welcomed` means "first conversation done and pointed to a team or a first task".

## Decisions to review (taken by Claude while Dani was away)

Each entry lists the options, the choice and why. The rule was the most conservative option: stricter security,
less scope, closest to the specification. Revert any of them by saying so; a database one with a forward migration.

- **R1. Names.** Options: names derived from config; fixed names. **Chose:** packages `@backoffice/*` (a working
  name; the product name and hosts come from config); database `pauseai_backoffice`; roles
  `pauseai_backoffice_owner`, `_app`, `_auth`, `_ingest` and `_public`. All five roles are created now, locally
  and in gitops, so later milestones need no gitops role change; M0's migrations grant only to `_app` and `_auth`.
- **R2. The audit log keeps no personal data.** Options: each write's row before and after (the specification's
  §8); what changed without personal data (an earlier project's). **Chose the earlier project's rule:** columns commented
  `personal data` are never copied into `audit_log`, and an update to one is logged with the column's name only.
  Erasure never has to rewrite the log, and an admin reading the log doesn't see members' data. A catalog test
  keeps the list honest.
- **R3. Staff identity.** Options: a staff id of its own; the Better Auth user id. **Chose the Better Auth user
  id** as `app.staff`'s key, with roles in `app.staff_roles`. An invitation carries a set of roles; accepting it
  creates the staff row.
- **R4. The first admin.** Options: a sign-up open until the first account; a seeded account; the owner's command.
  **Chose the owner's command**, as the earlier project: `create-account` in an API pod prints a one-hour
  set-password link and the owner SQL that makes the account an admin once it has enrolled TOTP. A lost
  authenticator: the owner's `reset-authenticator` command. Nothing is open to the internet before an admin exists.
- **R5. The bot channel is closed by default, in RLS.** Options: limit the bot in the API only; in the database
  too. **Chose the database too:** `private.staff_can(VARIADIC roles)` admits aal2, active staff on the web
  channel; `private.bot_can(VARIADIC roles)` the bot channel. A policy open to the bot names both on purpose, and a
  catalog test lists every such policy. A `SECURITY DEFINER` function checks the channel itself. No channel set:
  every policy denies.
- **R6. Passkeys later.** The specification allowed them from M0 as an extra. **Chose to defer them** until after
  M1: scope first, and TOTP is already mandatory. **Done since, with D22** (R92).
- **R7. Password recovery in M0.** Options: only the owner's command; email recovery. **Chose email recovery**
  ("He olvidado mi contraseña"), as the earlier project: only for accounts with a second factor (so the mailbox alone
  gets nothing), one link per 15 minutes per account.
- **R8. No licence file yet.** The repository is public (2026-10-16); under which licence is Dani's call.
- **R9. Local Postgres on port 5434**, container `backoffice-postgres`, so it runs beside other projects' local
  databases on 5432 and 5433.
- **R10. Nothing pushed.** Commits stay local on `main`, and gitops changes on a local branch in the gitops repo,
  until Dani says so: pushing `main` starts the release workflow, which pushes images to the registry, and pushing gitops
  deploys.
- **R11. Hosts.** The staff host `backoffice.pauseai.es` stays the default in docs and values (D4 says
  configuration); the census host is chosen in M2.
- **R12. Sessions** last 12 hours, are never refreshed, and offer no "remember me" or "trust this device", as
  the earlier project. **Superseded by D22** (R92): 48 hours from the last use, a week at most.
- **R13. Database names are fixed in the migrations.** Options: role and database names from config; fixed.
  **Chose fixed** (`pauseai_backoffice_*`), as the earlier project: dbmate has no variables, and building every `GRANT`
  and `POLICY` with dynamic SQL would make the security review harder. Consequence: another chapter's instance
  needs its own Postgres server, or a renaming migration (D5). The product name and hostnames still come from
  config.

- **R14. Airtable rows without Global's chapter-share permission.** The spike found a
  `GDPR chapter share permission` checkbox in Global's view, ticked on 43 of 118 rows. Options: import every row,
  relying on Global's privacy notice (the specification's reading); import only rows with the box ticked. Claude
  chose the box while Dani decided. **Decided by Dani (2026-10-16): every row**, since the view is what Global shares
  with the chapter. The switch stays (`AIRTABLE_REQUIRE_CHAPTER_PERMISSION`, now default `false`); `true` would leave
  the unticked rows out and count them.
- **R15. Joins and leaves write their own timeline events** (a trigger on community presence), so staff write only
  notes and contact attempts by hand, and every source records a join the same way.
- **R16. The bot reaches people only through definer functions,** never a table policy: RLS can't hide columns, and
  the bot must never see contact details (ADR-0004). So `BOT_POLICIES` stays empty, and the functions check the
  channel themselves (ADR-0002 §4).
- **R17. A CSV dry run is the real import in a rolled-back transaction,** so its counts are exactly what applying
  would do, with no second implementation to drift.
- **R18. The admin's CSV export defuses formula-looking cells** (a leading `=`, `+`, `-` or `@` gets a `'`), so an
  exported name can't run as a formula in a spreadsheet.
- **R19. The team group's posts are read without an actor.** The bot posts every arrival to the team group,
  including those of the hourly Airtable sync, which has no person behind it. Options: post only arrivals someone
  reported; read the posts' facts without an actor, narrowly. **Chose the narrow read:** `private.team_card` returns
  only what a post shows (name, province, sources, stage, owner, never contact details), only for arrivals of the
  last 48 hours or people already posted; `private.team_unposted` returns ids. Both are in the catalog allowlists and
  ADR-0002 §4.
- **R20. The forms app reaches the API inside the cluster only, with a shared secret.** The gateway sends nothing of
  the forms host to the API; the API's census routes also want `X-Backoffice-Forms-Token` (compared in constant time),
  so a gateway route added by mistake still reaches nothing. Options: network isolation alone; plus the secret.
  **Chose both** (defence in depth, as the earlier project's preview token). Since the security review of 2026-10-16 the
  census routes have their own API port, the only one the forms app's pods may reach.
- **R21. A filled honeypot is answered as a success and dropped**, so a bot learns nothing; an answer sent less than
  3 seconds after the form loaded is refused in words (a person can send it again).
- **R22. Through the generic link, a census answer that matches someone never applies itself** (anyone can type
  anyone's number): it waits in the Bandeja, applied or dropped by a person. Consents included: nobody can give or
  withdraw someone else's consent with their phone number.
- **R23. An erased person keeps their row, as "Persona anonimizada"**, for the counts by stage, and leaves every work
  queue (Hoy, the unassigned, the census queue, the bot). Their consents stay as proof of what was agreed, no longer
  naming anyone.
- **R24. The Bandeja shows a census answer without its email and phone.** The database keeps the whole answer (to
  apply it), but the staff app only needs the rest to decide, and the staff API's rule is no contact details in
  lists. Applying it still adds them to the person. Other records' are shown since R60, to compare them.
- **R25. Outreach contacts get erasure too** (`private.anonymise_contact`, admins): their name, addresses, phone,
  notes and timeline words go; the organisation, the campaign row and its status stay for the counts; they are held
  for good, so no queue offers them again. Outreach contacts are mostly public, professional details, but they can
  still object (GDPR art. 21).
- **R26. Nothing in the app is made ready or sent to while a contact needs review or is held**, in the database
  (`private.target_rules`), not only in the renderer; a target imported as already sent is history and is allowed.
- **R27. Template versions count every change to the subject or body**, and a sent target records the version it was
  written from, so a reply can be traced to the letter that went.
- **R28. Imported outreach contacts:** the repo recorded no reason per contact, so the reason is the campaign's list
  ("Del listado de la campaña «…»"); one without a `source` comes in to review rather than with an invented one;
  organisations come in as kind `other`, for staff to set; the tracking sheet's `owner` names go into the target's
  notes, since they aren't accounts.
- **R29. Siguiente offers my targets and nobody's**, in send order, in one campaign or every active one, and counts
  (doesn't offer) those blocked by review or hold. "Sí, enviado" makes an unowned target mine.
- **R30. Erasure holds against every way data comes back.** An outside review (2026-10-16) found the hourly Airtable
  sync would re-attach Global's record to an erased person. Options: delete the intake records (the next sync then
  makes a new person); keep them and skip them. **Chose to keep them with only a hash of their external id**, which a
  sync or a re-import recognises and counts as `erased`; Global's record id is no longer kept in clear. An erased
  person is frozen in the database, and erasure covers every duplicate merged into them.
- **R31. The generic census form answers "received" whatever happened** to the answer, since "created" or "review"
  told anyone who typed a phone number whether its owner was known (art. 9 data). A personal link still answers
  "updated".
- **R32. Consents keep the time the person gave them** (`given_at`), not the time staff applied a Bandeja answer,
  as proof of consent.
- **R33. A personal link is the person's latest only**: making a new one replaces the old (the way to undo one sent
  to the wrong number), and links follow a merge to the survivor.
- **R34. Siguiente's targets are taken before they're written to** ("Me lo quedo"), so two volunteers never send the
  same letter; "Sí, enviado" is recorded only by whoever holds the target. Options: a lease that expires; an explicit
  claim. **Chose the claim**, as onboarding's "Me lo quedo": owners show in the campaign and can be changed there.
- **R35. Once someone wrote to a target, that stays**: it never goes back to the queue, nor out of the campaign.
- **R36. Erasure reaches the team group too**: the bot deletes its posts about the person, or, past Telegram's
  48 hours, blanks them to "Persona anonimizada", and forgets them.
- **R37. Arrivals may have no name.** Most bot reports carry only a phone number (Dani, 2026-10-16). Options: ask
  for a name before saving; save without one. **Chose to save without one**: the bot asks for a name only when there
  is neither a name nor a contact, and quick-add needs a phone or an email, not a name. Such a person shows as "Sin
  nombre" everywhere (the bot, the team group, the staff app) until a later report, the census, a merge or staff
  name them; a name, once known, is never emptied, and a nameless person is never matched on name. Airtable and the
  census still always carry a name; the CSV import may not since R56.
- **R38. The bot's commands in English, with Spanish names that work the same** (Dani, 2026-10-16: "i would prefer
  the commands in english or better yet both spanish and english"). `/joined` (`/alta`), `/left` (`/baja`), `/mine`
  (`/mios`), `/unassigned` (`/libres`), `/search` (`/buscar`), `/sync` (`/sincronizar`), `/help` (`/ayuda`),
  `/cancel` (`/cancelar`). Options for the menu: one list; one per Telegram language. **Chose one per language**: the
  API sets the menu on every start with the Spanish names by default and the English ones for people whose Telegram
  is in English, described in Spanish in both (D6); the sealing script no longer sets it. Spanish by default so that
  Catalan, Galician or Basque Telegram sees the Spanish names too (Dani, 2026-10-16). Replies name a command by both
  names, English first: "/joined (/alta)".
- **R39. Who writes the messages in Mensajes** (D15). Options: admins only; the onboarding team. **Chose onboarding
  staff and admins**, like every onboarding table (ADR-0002 §4): they are the ones who send them, and every change is
  versioned and audited. Restricting writing to admins is a forward migration on the insert and update policies.
  Since R71, admins alone write the team's, and each onboarder writes their own.
- **R40. Someone without a name** (R37). Options: take `{nombre}` out when the message goes; a second version of the
  message. **Chose a second version**, required exactly when the message uses `{nombre}` and never naming anyone: a
  sentence with the name cut out can read wrong, so the team writes (and previews) what goes out. The page drafts it
  from the message ("Hola, {nombre}:" reads "Hola:") until it's touched. Since R76 the version is optional.
- **R41. Placeholders, order and retiring.** Placeholders are Spanish words in braces, the purpose's only; any other
  brace is refused (a message can't carry a literal brace), so "{nombe}" never reaches a newcomer. A purpose's
  messages are offered in the order they were written, the first already picked; there is no reordering yet (retire
  the first to change it). A message is retired, never deleted, since the history names it.
- **R42. Recording what went out.** Options: the version at the moment "Sí, lo he enviado" is pressed; the one the
  page opened WhatsApp with. **Chose the one opened**: the contact attempt's data carries `templateId` and
  `templateVersion`, which the database checks (a version that template has had); a census link records its message
  when it's made (its URL is shown only then, inside it), and its attempt names the same. A census link message
  retired between loading Censo and pressing the button is refused (`409 stale`), never swapped for another.
- **R43. What a card says is missing** (PLAN M5, step 4; Dani, 2026-10-16: "Maite (Madrid) could help or even add
  an internal note"). Options: every empty field; what onboarding needs to welcome someone. **Chose the latter:**
  "Falta:" lists a phone, an email, the province and an area they'd like to help in (from the census's list or in
  their own words), in that order. Not the name (the card already says "Sin nombre"), nor skills or availability
  (the census asks those). Nothing for someone who left or was discarded; still for someone dormant or unresponsive,
  who may come back. The person's page shows the same line under the name; its heading stays the name alone.
- **R44. The one-line internal summary** (PLAN M5, step 4). Options: a note pinned from the timeline; a field of its
  own. **Chose a field** (`people.summary`), edited with the profile as "Resumen interno": one line, at most 200
  characters, personal data. It stays in the staff app: no bot function returns it, so it never reaches Telegram.
  The admins' CSV export of Personas includes it (first left out; Dani, 2026-10-16: "onboarding is fine"), as does a
  person's export (a rights request), and erasure clears it. A merge keeps the survivor's, else takes the
  duplicate's. Its hint asks for no health, ideology or other sensitive details, as notes do.
- **R45. Linking a team account to its person** (PLAN M5, step 5; Dani, 2026-10-16: "fine", and the team is told their
  account is linked to their record). Options: the person links themselves; an admin links. **Chose an admin**, as the
  plan says: from the person's page ("Cuenta del equipo": the accounts not linked yet, the one whose sign-in email is
  one of the person's emails first, chosen already) or from Equipo ("Posible ficha", with a "Vincular" asked about in
  place). The suggestion is an exact match of emails, computed in the database for admins alone, returning ids, never
  the email (ADR-0002). One account, one person.
- **R46. What a link does** (PLAN M5, step 5). It grants nothing (no policy reads it), and the bot never sees it.
  "Equipo" shows only while the account is active, and "Del equipo" counts only those; a deactivated account keeps
  its link, said on the person's page as "(desactivada)". Only someone still there is linked; a merge moves the link
  to the survivor and refuses two records each linked to an account (an admin unlinks one first, so a person with
  two accounts is a decision, not an accident); erasure unlinks, so the account no longer names who they were.
- **R47. Censo's queue, past 200 people** (Dani, 2026-10-17: "do it i guess"). It showed the 200 oldest waiting, so
  with more the newest never appeared. Options: newest first; pages; a search. **Chose pages and a search, oldest
  first as the spec says:** 50 at a time with "Ver las siguientes" and "Volver a las primeras" (the API's cursor, in
  the address as `desde`), a search by name, phone, email or Discord as in Personas (`buscar`), and the count of
  everyone waiting ("N personas por censar"), whatever the search. Mutation list `census-queue`.
- **R48. The sidebar on a short screen** (PLAN M5, step 2). On a computer its rows are 28px tall, not a phone's 44px
  (WCAG 2.2 AA asks 24px), with less space between groups, so an admin's menu, the longest, fits 1280×720 with
  Ajustes and Salir; the phone's menu keeps 44px for a finger. The menu's end-to-end test checks it.
- **R49. Global's Airtable link, set in the web** (Dani, 2026-10-17: "i think this should be a configuration or
  something in the web (maybe only for admins)", then "yes, change ADR-0005 accordingly"). It was a sealed secret in
  gitops, never sealed, so the sync never ran. Options: keep the secret; the link in the database. **Chose the
  database, as [ADR-0005](adr/0005-airtable-intake.md) now says:** admins paste it in Ajustes and turn the sync on or
  off there; the API stores it encrypted (AES-256-GCM) with `AIRTABLE_LINK_KEY`, a key sealed once in gitops
  (`scripts/seal-airtable-key.sh`) that never reaches Postgres; the app role may set it but never select it, so no
  answer carries it or its ciphertext; only the sync reads it, as the ingest role, while it's on; the audit log says
  who changed it, never what it was. Ajustes shows who set it and when, and how the last run went (the counts, or why
  it imported nothing, by its kind). Trade-off: any admin account can point the sync at another view; mitigated by
  mandatory two-factor sign-in, the `airtable.com` check and the audit log. Mutation list `airtable-link`.
- **R50. An organisation's old notes** (PLAN M5, step 6). Options: keep the field beside the timeline; move it into
  the timeline. **Chose to move it** (expand/contract): each organisation's notes became its first note, by nobody
  known, dated the day the organisation was last changed (the nearest to when they were written that the database
  has); the column was no longer written (its grants revoked), and once that release was live, migration `140000`
  dropped it (2026-10-17). Contacts keep their own notes field, which the edit form shows; only their timeline notes
  take a date.
- **R51. Who a private record is for** (PLAN M5, step 6). Options: a "private" flag beside the owner; its own column
  naming who sees it. **Chose `private_to`**, a staff member's id (null for the team's), on contacts, organisations,
  contact events and organisation notes, so inheriting is changing it and the relationship's owner (`owner_id`)
  stays a separate thing. The policies admit a private row to its person alone, admins included (Dani's plan: "admins
  don't see others' private records in the app").
- **R52. Only from private to the team** (PLAN M5, step 6). Options: let a record go back and forth; one way only.
  **Chose one way**: a team record never becomes private (409 `shared`), so nothing the team has seen disappears
  from it, and a note made "Equipo" on a private record can't exist: what is written on a private record is as
  private as it. Sharing keeps what was written while private private (the timeline says it was shared, `shared`)
  unless whoever shares ticks **"Compartir también mis notas"** (Dani, 2026-10-17: "i want this option"; unticked
  to start), which takes the record's history while private along, its notes and events, as it's shared or merged.
  The database does it at that moment only (`private.share_history`, a trigger, when the API sets
  `app.share_history` for the transaction), so a private note written later on a team record stays private.
  Mutation list `private-records`.
- **R53. The merge on sharing** (PLAN M5, step 6). Options: offer it on any likely match; only on a shared email or
  phone. **Chose a shared email or phone** (exact, as identities match), offered on the private contact's page with
  "Fusionar con …"; the team contact keeps its details and takes the ones it lacks (name, greeting, role, email,
  phone, website, territory, scope, sector; the private one's addresses join its extra ones), the private timeline
  moves over, still private unless "Compartir también mis notas" is ticked (R52), and the private contact is deleted
  (audited). Sharing without merging is always there.
  Organisations are shared without a merge offer.
- **R54. Rights requests** (PLAN M5, step 6). Options: let admins see every private record; a lookup for rights
  requests alone. **Chose the lookup**: in Contactos, admins find contacts by an exact email, phone or name, private
  ones too (marked "Privado de alguien del equipo", not whose), and download (recorded as an export) or erase them
  from there; they still can't open a private contact's page. Organisations and their notes are not looked up: an
  organisation isn't a person, and a note mentioning one is found through the person's contact.
- **R55. Inheriting a departed member's records** (PLAN M5, step 6). Options: on deactivation, at once; any time
  after. **Chose any time after**: Equipo shows a deactivated member's private records by how many, and an admin
  hands them to someone active in outreach, or an admin, who then sees them as their own. Until then nobody sees
  them; reactivating the account gives them back to their person.
- **R56. The WhatsApp group's history** (Dani, 2026-10-18: "join and leaves should be supported"; D16). Options: an
  Importar page that takes the export; a command on the exporter's laptop that turns it into Importar's CSV. **Chose
  the command** (`pnpm whatsapp:csv`, [runbook](runbooks/importing-the-whatsapp-history.md)): the chat's messages
  never leave the laptop, only who was in the group and between which days, and the export's names get their numbers
  from the exporter's Google Contacts there; it prints counts only and refuses to read or write inside the repository.
  Not a WhatsApp integration (D1): a one-off export, read once. A CSV row is one stay ("Entró el", "Salió el"), so
  someone who came back is a row per stay, one person by their phone; the database records a stay once, closes the
  open one when a later export says it ended, and never reopens it from an older one. Days, not times (Dani: "Days";
  the bot and the web report a day), and joins and leaves go into the history on their own day. The CSV import may
  save someone with only a phone, an email or a Discord username, as the bot does (R37; Dani: "that is fine"), and
  start them as Baja; current members come in as Nuevo, moved to Activo by hand (Dani: "yes"). Migration
  `20261018100000`; mutation list `community-stays`.
- **R57. A person's page, read first and edited in place** (Dani, 2026-10-18: "too many fields, too many forms in
  the same page, forms that are not inline compared to the view, right bar dramatically taller than the center").
  Options: trim the forms where they are; rearrange the page. **Chose to rearrange it**: the heading says who they
  are, with "Me lo quedo" and WhatsApp beside it; the wider column holds where they are (stage, owner and next step,
  each a value with "Cambiar…" that turns into its form in that very place, focus going in and coming back), one box
  for an attempt or a note (an attempt unless a note is chosen; both keep what was typed), and the history, its
  latest ten in view and the rest behind "Ver lo anterior". The narrower column holds what is known, each card
  edited in place: contact (phones written with their spaces, "Quitar" as a quiet button), the profile (only what
  is known, its editor in four groups: who they are, where they live, how they came, how they would help), the
  community, the census (its consents folded). Merging, the team account and their data, done rarely, are folded
  under "Más acciones". A phone shows the same in one column; claiming, WhatsApp and the stage stay on its first
  screen. The edit-in-place pattern is `EditInPlace` (`apps/web/src/ui`).
- **R58. One sign-up day and one way in** (D17; Dani, 2026-10-18: "llego and entro is the same thing", "it should be
  one single date", "entro por and llego por ... should be merged"). Options: keep the source as a field beside the
  channel; merge them. **Chose to merge, in what is shown**: "Llegó el" is "Fecha de alta" and "Llegó por" is "Canal de
  alta" everywhere; the source ("Entró por") leaves the person's page, the cards, the filters and the Panel (whose
  weeks are counted by channel alone, "Altas por semana"), and stays for the history ("Añadido desde …"). Whoever had
  no channel took it from their first source that says one: Global's form, its own; the bot, WhatsApp (migration
  `20261018120000`). On a person's page the sign-up is edited in its own card, "Alta y comunidad", which tells the
  stays in the group only by what changed since ("Salió del grupo el …", "Volvió al grupo el …"), never repeating the
  day. In the data, a stay's start stays its own (`community_presence.joined_on`), as someone may join the group long
  after signing up, or come back; Importar calls those columns "Entrada al grupo" and "Salida del grupo". The bot's
  post to the team group still says "Fuente": the next change to it moves it to the channel.
- **R59. Personas' counters and filters** (Dani, 2026-10-18: "havin counters in /personas would be nice", "the
  filters ... could do some improvements"). The filters filled a laptop's first screen and a phone's first three,
  counted nothing and didn't say which were on. **Now**: the search alone, with its button; a counter for every stage
  anyone is in, "Todas" first, each a link that is its filter (the chosen one bordered and bold), counted with the rest
  of the filters; the others folded under "Más filtros" (a `details`, no script), which says how many are on; those on,
  under it, each a link that takes it off, and "Quitar los filtros"; "N personas" above the list. The Pipeline shares
  the form without the counters, its stage one more folded filter. The API counts on the first page only.
- **R60. A duplicate seen beside its candidates, and attached to whoever is found** (Dani, 2026-10-18: "duplicates
  currently are hard to manage because you cannot see much of one of them, and when you search by hand only the
  original shows"). The Bandeja showed what came in by its name and place only, and the candidates as cards without
  contact details; what came in isn't a person yet, so no search found it. **Now**: a table compares what came in with
  each candidate, row by row (name, phone, email, Discord, province, channel and day of sign-up, the group, stage,
  owner, summary), "igual" where they agree, in words. Phones and emails are shown, of what came in and of the
  candidates (Dani: "Yes, but not census answers"): onboarding staff see them on every person's page already, and
  the decision needs them; a census answer still shows none (R24: anyone can type anyone's number). "¿Es otra
  persona? Búscala" searches as Personas does and attaches the record to whoever is found: `resolve_intake` takes any
  live person for it (migration `20261018140000`), but a census answer still only one of its candidates. Mutation list
  `bandeja`.
- **R61. A visual system: a colour per stage, three badge shapes, icons** (Dani, 2026-10-18, on the visual review:
  "accepted go for it", then "do everything"). Every screen was black, grey and one orange; stages were the same
  black outline, and the card said one fact up to three times. The code read WCAG 1.4.1 as "never a colour of its
  own", but it forbids colour as the only cue. **Now**: each stage has a cool hue (Nuevo blue, En contacto violet,
  Bienvenida hecha teal, Activo green, Inactivo grey, Sin respuesta rose, Baja and Descartado a darker grey), in
  `packages/ui` with every ink checked at AA on its fill, the canvas and the subtle grey; warm amber and red stay
  for statuses (act, late). Three shapes, three jobs: a stage is a round filled pill with its icon and word, a
  status a square chip with its icon and words, a tag ("Equipo") a quiet outline. Icons are Lucide
  (`lucide-react`, ISC), one per meaning (`apps/web/src/ui/icons.ts`), always beside their word and hidden from
  screen readers. A card says each fact once (onboarding spec, views): "Sin asignar" where the owner goes, the next
  step in a strip of its own, red once late and amber when today or missing, so those reasons get no chip; the
  others still do. Mutation list `visual`.
- **R62. Lists: a grid on Hoy, rows on Personas** (Dani, 2026-10-18: "maybe a grid is a better fit", then the
  review's answer). Hoy is a few dozen people to act on: a grid of cards, as many columns as fit. Personas is
  hundreds, searched and compared: rows with Persona · Etapa · Responsable · Siguiente paso · Falta lined up from a
  tablet up, each a card on a phone, one DOM either way; each cell says its own name to a reader, so the columns'
  names above are decoration. The Onboarding Pipeline keeps its columns, each under its stage's pill and colour,
  with cards that leave the stage out.
- **R63. Contacto: one field, its kind read from what is typed** (the visual review, 2026-10-18; Dani: "accepted go
  for it", "do everything"). Options: keep the "Tipo" select; infer the kind. **Chose to infer it**
  (`inferIdentityKind` in domain): an @ after the first character is an email; only digits, spaces, `+`, brackets,
  dots and dashes, a phone; anything else Discord would make, a Discord username (a leading @ goes). A number too
  short is no Discord name: it's refused, as is anything none of the three, in words, before anything is sent. The
  hint says what it will be stored as ("Se guardará como correo: …"). Each detail is one row: its kind's icon (the
  kind said to screen readers), the value, and "Copiar el correo" and "Quitar" at the row's end, which go under a
  long value instead of breaking it. The add field is always there, no longer folded. The API still takes
  `{ kind, value }`. Mutation list `forms`.
- **R64. Fields side by side stay in line** (the visual review; Dani, 2026-10-18: "alignment is horrible"). A row of
  fields shared its columns but not its rows, so a label that wrapped pushed its own box below its neighbours'.
  **Now** one rule, `fieldRow` (apps/web/src/ui/styles.ts): from a tablet up the fields share their rows (CSS
  subgrid), labels in one, boxes in the next, hints in the last, so boxes stay in line whatever the labels; one
  column on a phone. Labels in such rows are kept to one line anyway: "(opcional)" moved into the hint ("Cuándo
  fue", "Para cuándo"; outreach's "Cuándo fue" too). Used by the Registrar row, the next step, and Añadir; an e2e
  test lengthens a label until it wraps and checks the boxes. Mutation list `forms`.
- **R65. A person's page says where someone is under their name** (Dani, 2026-10-18: "do everything", the visual
  review's step 4). The heading had "Fuera de la comunidad" and an amber chip floating above the panels. **Now**: the
  stage's pill and the next step's strip under the name, red once late and amber when today or missing (the card's
  strip, R61), and a chip only for the reasons it doesn't show ("Sin asignar" keeps one, as the heading has no owner);
  whether they are in the group is told under "Alta y comunidad". Each edit is a small outlined button with its icon
  (a pencil, a plus to add), never underlined words beside the value; once Etapa's or Responsable's editor opens, its
  field's label is said only to a reader, as the row already says it. "Abrir WhatsApp" stays the one orange button.
- **R66. The other screens follow** (the review's step 5). The Panel's "Por etapa": each stage in its pill and a bar in
  its colour before its number, drawn to scale (the most people, the longest; 4.5rem on a phone, 14rem from a tablet
  up), the number staying. Personas' stage counters: each stage's icon in its colour. Hoy: two figures at a glance
  (mine pending; unassigned, amber when any) and the Bandeja's count as a blue chip that leads to it. The menu: one
  icon per section beside its word, none borrowed from a card (`NAV_ICONS`). Ajustes' "Nueva opción": its button
  beside the field, as Contacto's (R63).
- **R67. Outreach takes the same pills** (the review's step 5). Contactos shows its search and folds its other eight
  filters under "Más filtros", saying how many are on, as Personas does. A contact's relationship is a pill from the
  onboarding's hues: Identificado and Cualificado blue, Contactado violet, En conversación teal, Aliado green, "Ha
  dicho que no" and "En reposo" grey, the pairs that share a colour told apart by their icon; its tier is a quiet tag
  ("Nivel A"). The contact's page and every list of contacts (an organisation's, a campaign's) show the same.
- **R68. The Bandeja marks agreement and difference** (the review's step 5). "Igual" is a green chip with a check
  where a candidate agrees with what came in; "distinto" an amber one where both say something and it differs;
  nothing where either says nothing, or on a row that only shows (the group, the owner, the summary). Mutation list
  `visual-pages` covers R65 to R68.
- **R69. Discord in "Por dónde", and Contacto's one overlap** (Dani, 2026-10-19: "i think we should also list
  discord there", "i am not sure format can 100% tell apart discord from email and phone"). A contact attempt may be
  made on Discord, after Telegram (migration `20261019100000`). R63's reading, checked: an email is never anything
  else, since neither a phone nor a Discord username has an @ after its first character; a phone and a Discord
  username overlap only in digits and dots (`612345678` is both), still read as a phone, and **now** the hint then
  says "Si es un usuario de Discord, escríbelo con @ delante" (`mayBeDiscord` in domain). What no format tells apart
  is a word that is no username of ours (a name, a Telegram or Instagram handle): it passes as Discord, and the hint
  says so before anything is sent. A detail the person already has is said as such ("Esta ficha ya tiene ese
  teléfono."), not "Ya existe algo con esos datos". Mutation lists `onboarding` and `forms`.
- **R70. Hoy's "Mis personas": most urgent first, and a way to all of mine** (Dani, 2026-10-20: "i only assigned
  someone to me (who just arrived) and I kinda expected to see it there"). Someone just taken counts ("Sin siguiente
  paso"), but the list went by the step's day, the undated last, then the oldest first: the newest, with no step, came
  last, and past the first 100 it wasn't there at all, with nothing said. Options: rename the section and link to all
  of mine; list everyone mine still in progress; order by urgency. **Chose to order by urgency, and link**: a step
  already late, then one for today, then whoever is still "Nuevo" (not contacted yet, as any attempt moves them on),
  then the rest; "Ver todas mis personas" always (Personas, `responsable=yo`), and "Ver las N que necesitan algo"
  when Hoy shows fewer than it counts. The bot's `/mine` and the digest keep their order for now. Mutation list
  `hoy`.
- **R71. Each onboarder's own messages in Mensajes** (D18; Dani, 2026-10-21: "i want members of the onboarding team to
  be able to use their own messages (and the default one still be editable by someone)"). Options for who writes the
  team's: admins only; the onboarding team, as until now (R39). For who sees one's own: the whole team, with only its
  person changing it; its person alone. For what's offered: one's own first, then the team's; one's own alone when there
  are any. **Chose admins, its person alone, and one's own first** (Dani, 2026-10-21). A message is the team's or its
  writer's own (`private_to`), for good; nobody else sees one's own, admins neither, as outreach's "Solo yo" (M5, step
  6). Mensajes lists both in the order offered, one's own marked "Solo tú lo ves"; an onboarder writes only their own
  and sees the team's with "Es del equipo: lo cambia quien administra."; an admin picks "Quién lo usa" for a new one
  ("El equipo" by default). The pickers on a person's page and in Censo group them under "Tuyos" and "Del equipo" when
  there are both. A title is unique among the team's, and among each person's own. What went out names a message its
  writer sees; someone else reading that person's history reads "con un mensaje propio de quien lo envió". Every message
  written until now stays the team's, so onboarders no longer change those. Migration `20261021100000`; mutation list
  `message-templates`.
- **R72. A phone found however it is written** (Dani, 2026-10-22: "search does not seem to be working fine", searching
  "857 756 3987" for someone saved as +1 857 756 3987). A search found a phone only when what was typed read as the same
  whole number, Spanish when it had no `+`: a foreign number written as at home, or part of one, found nobody. Options:
  assume more countries; match the digits. **Chose to match the digits too**: a query written only as a phone is
  (digits, spaces, `+`, brackets, dots, dashes), with at least 6 digits once the zeros a `00` or national prefix starts
  with are dropped, finds every stored number with those digits in it, as well as the exact match. Fewer digits would
  list too many. Personas and Censo search alike (the same filter); the bot's `/search` still matches whole numbers.
  Mutation list `onboarding`.
- **R73. "Cuándo fue" starts on today** (Dani, 2026-10-22: "by default it should pick today in the date"). Options: an
  empty field that means today, as until now; today filled in. **Chose today filled in**, for a contact attempt, a note
  and a stage change on a person's page, and for a note in Contactos and Organizaciones, alike. Left on today (or
  emptied) it is still now: nothing is recorded as another day, so the history doesn't add "ocurrió el" to every entry.
  Mutation list `person-page`.
- **R74. Where someone lives, and where they're from** (D19; Dani, 2026-10-22: "what if the person is originally from
  a place but they live elsewhere, also what about latam and even other countries, there is people from madrid in
  germany or USA"; then "spain, spaniards abroad and latam and latam abroad. I think having a fancy way to select
  countri and even provincia would be very convenient too"). Province and town were free text, with no country:
  someone in Berlin could be written down, but not found by country, and Global's `Country` was never read. Options
  for where they live: add a country; relabel only. For where they're from: not now; an optional "De dónde es".
  **Chose a country, and "De dónde es"** (Dani). A person has `country` (an ISO 3166-1 code), `province` (now
  "Provincia o región") and `town`, and `origin_country` and `origin_province`, all optional and personal data,
  carried by every intake, census answer, merge and erasure. The staff app picks a country by typing part of its name
  in Spanish or English, accents aside ("alem", "Germ", "EEUU"), Spain first, then Latin America, then the rest of the
  world (Ark UI's combobox, ADR-0003); while the country is Spain or not said, Spain's 52 provinces are offered the
  same way and by their other names ("vizc" finds Bizkaia), and anything else typed is kept (a region abroad, or how
  it was written before). The census form, phone-first, uses the phone's own picker (a select in the same order) and
  suggests the provinces. A card says "Maite (Baviera, Alemania)", the person's page "Dónde vive" and "De dónde es" as
  a line each, Personas filters by country ("Sin indicar" too), the Bandeja compares countries by name, the CSV import
  reads "País", "País de origen" and "De dónde es", the Airtable sync reads Global's `Country` (ADR-0005), and the CSV
  export adds "pais". "Falta: dónde vive" no longer asks someone abroad for a province. Everyone whose province is one
  of Spain's, as written, and everyone Global's view brought, is set as living in Spain; nobody else is guessed at.
  The phone keeps Spain as its default region. Not done then: the bot (its team post still said "Provincia"), regions
  of other countries as lists, and the Panel by country, done since (R81 to R84). Migrations `20261022100000` and
  `100100`; mutation list `places`. The census's privacy summary lists the new data: its wording version
  (`CENSUS_WORDING_VERSION`, in gitops) goes up with this release.
- **R75. Añadir rápido says whose place it is** (Dani, 2026-10-23: "there is still only one place it does not say if
  where from or where lives … and looks terrible"). The country, province and town sat in a row built for fields of one
  shape (label, input, hint on a shared grid), which squeezed the pickers into each other, under no heading. Options for
  where they're from: ask it there too, folded; always shown; only in the profile. **Chose folded** (Dani): "Dónde vive"
  is a labelled group whose fields sit side by side while they fit and stack on a phone, and "Añadir de dónde es" opens
  a second group, taking focus to its country. `POST /api/intake` takes `originCountry` and `originProvince`. Mutation
  list `places`.
- **R76. A version without a name is optional, and messages longer** (Dani, 2026-10-23: "i think the without name
  messages should not be mandatory", "the cap on the messages is too small i might want longer texts"). R40 required a
  second version of every message using `{nombre}`. Options: keep it required; optional, with `{nombre}` taken out when
  there's none; drop it. **Chose optional**: without it, someone saved without a name gets the message with `{nombre}`
  and the comma or space before it taken out ("Hola, {nombre}:" reads "Hola:"), which the editor shows as the field's
  placeholder and in the preview; a version, when written, still never names anyone. A message and its version are up to
  10,000 characters (2,000 until now). Migration `20261023100000`; mutation list `message-templates`.
- **R77. "Escribirle": a message from Mensajes, by any way** (Dani, 2026-10-23: "inside a person it is not obvious how
  to use the messages", "if i am using discord or email how can i use messages if i have them?"). A person's page
  offered only "Abrir WhatsApp", and only with a phone, the message unseen until WhatsApp opened. Options: keep
  WhatsApp, and copy the text elsewhere by hand; a block for every way. **Chose a block for every way**: "Escribirle"
  names the message (a picker, one's own then the team's, when there are several), then "Abrir WhatsApp" (with a
  number), "Abrir el correo" (with an email: the mail app opens with a subject and the message written, `mailto:`) and
  "Copiar el mensaje" (for Discord, Telegram or anything else), one line saying the onboarder sends it, and its text
  under "Ver el mensaje", with the way to Mensajes. Back on the page, "¿Lo has enviado?" logs a contact attempt on that
  channel, naming the message; a copied one is asked where it went, Discord first for someone who has it. The census
  link offers the same three ways (Censo). Some mail apps cut a very long `mailto:` link: copying always works.
- **R78. The Bandeja says what's going on** (Dani, 2026-10-23: "depending on where i am bandeja sounds counter or it
  does not, also bandeja is very weird … i do not understand what to do or what the issue is … there is no comparison
  and no anchor to understand or make the call (for example contact details or geography or dates)"). Three things were
  wrong. The menu counted it only on Hoy and the Bandeja, the only pages that asked; now the frame asks (`GET
/api/bandeja/count`) wherever the page doesn't. A record a source sent again, changed, waited as "Datos que no
  coinciden" without its differences ever being kept, so nothing was shown and "Usar lo que ha llegado" had nothing to
  use; now only what the source changed is attached again (a value corrected by hand isn't proposed back at every sync,
  which R74's country would have done to every Airtable record), what differs is kept, and those already waiting were
  said again or, with nothing differing, settled (migration `20261023110000`). And a conflict showed the person's card
  and two buttons: now every item says in a sentence why it waits and what each answer does, a conflict sits beside its
  record row by row ("igual", "distinto": name, phones, emails, Discord, place, sign-up, stay, stage), contact details
  included but beside a census answer (R24), with what using it would change; a phone, email or Discord already someone
  else's names whose, with a link, and how to merge them. Rows empty on every side are left out. Mutation lists
  `onboarding` and `message-templates`.
- **R79. Hoy keeps what one just did at hand** (Dani, 2026-10-23: "in hoy i still do not see people i just did something
  that section is a bit weird"). "Mis personas" listed only those needing something now: someone given a step for next
  week, or just contacted, left it. Options: everyone mine in progress, and a "Recientes" row; needs-something and
  "Recientes"; everyone mine alone. **Chose everyone mine and "Recientes"** (Dani): "Mis personas" lists everyone one
  holds still in onboarding (Nuevo, En contacto, Bienvenida hecha) or needing something, what needs something first in
  R70's order, then the rest by their step's day; "Recientes", above it, the last people one did anything with in the
  past two weeks (a note, an attempt, a stage, taking them), whoever holds them, newest first, each a link beside their
  stage. The figure still counts those needing something. The bot's `/mine` and the digest are unchanged. Mutation list
  `hoy`.
- **R80. A search from anywhere** (Dani, 2026-10-23: "i would like a fancy combination that opens a fancy search
  everywhere, searching for people is not usable right now"). Searching meant going to Personas, typing, pressing Buscar
  and reading a list in the order people were added, fuzzy matches among the rest. Options for what it finds: people,
  sections and actions (and contacts and organisations for outreach staff); people alone. **Chose people, sections and
  actions** (Dani): Ctrl K (⌘K on a Mac), or "Buscar" in the header, opens a dialog on any page that finds as it's
  typed: people by name, phone, email or Discord as Personas does, best first (a contact detail that is theirs, the name
  itself, a word of it starting so, the name containing it, then names only like it, by how alike), with their stage and
  place; for outreach staff, contacts and organisations; then what can be done ("Añadir una persona", "Nuevo contacto")
  and the sections, by name. Nothing typed, the people one last worked with (R79). The arrows move, Enter opens, Escape
  closes and puts focus back (Ark UI's dialog, ADR-0003; a listbox the input drives). `GET /api/search?q`. Mutation list
  `hoy`.
- **R81. The team group's post says where someone lives** (Dani, 2026-10-24: "do these", R74's "Not done"). It said
  "Provincia: …", and nothing of the country R74 added: someone in Bavaria read as a Spanish province. Options: the
  place as a line, as a card says it; the country on a line of its own. **Chose the line**: "Dónde vive: Baviera,
  Alemania", Spain going without saying ("Dónde vive: Sevilla"), the country alone when that's all that's known, no
  line when nothing is. `private.team_card` returns the country's code too, and nothing more (no town, no place of
  origin; ADR-0002 §4, ADR-0004). Migration `20261024100000`; mutation list `bot-commands`.
- **R82. The bot's search finds a phone by part of its digits** (Dani, 2026-10-24, as R81). `/search` (`/buscar`) and
  `/left` (`/baja`) matched a phone only whole and only as Spain's or with its country code: "857 756 3987", or the end
  of a number, read as a name and found nobody. Options: Personas' rule (R72); the whole number only. **Chose
  Personas' rule**: six digits or more, however written, match a stored phone with them in it; fewer are read as a
  name. A message with them is deleted, as one with a whole number is. `private.bot_people` takes the digits (checked
  there too: six or more, digits only) and still returns only names, stages, owners and reasons (ADR-0002 §4).
  Migration `20261024100100`; mutation list `bot-commands`.
- **R83. Other countries' regions are offered as lists** (Dani, 2026-10-24, as R81). Only Spain's provinces were;
  anywhere else the region was free text, so the same state was written several ways and couldn't be filtered by.
  Options for which countries: Latin America's and the United States' (where the community lives, and where much of
  it lives abroad, D19); every country's (a dataset of thousands of names to keep). **Chose Latin America's and the
  United States'**: the first level of ISO 3166-2 for each (Puerto Rico has none), as each is called there ("São
  Paulo", "New York"), found by any part of any name and by other ways of writing some ("cdmx", "CABA", "Nueva York",
  "Cuzco"). The staff app's picker offers the country's while it is picked, the census form suggests them, and
  anything else typed is still kept, as before. Nothing is stored differently: a region is text. Mutation list
  `places`.
- **R84. The Panel says where people live** (Dani, 2026-10-24, as R81). "Dónde viven" counts people by the country
  they live in, as the community is (D19): Spain, then Latin America and the rest of the world, each under its name
  and total, the most people first, and "Sin indicar" last; each country links to Personas filtered by it, which finds
  the same people (merged and erased ones left out). A table with bars to scale, as "Por etapa" (R66).
  `GET /api/panel` adds `countries`. Mutation list `places`.
- **R85. The search's shortcut is each system's own** (Dani, 2026-10-24: "search ctrl + k (but in mac it is not
  ctrl, right?)"). Both Ctrl K and ⌘K opened it everywhere, and the header said "Ctrl K" on a Mac too, where the page
  then took Ctrl K from every text field (macOS deletes to the end of the line with it). **Chose each system's own**:
  ⌘K on a Mac, an iPhone or an iPad (by the browser's user agent), Ctrl K elsewhere, neither with Shift or Alt (Ctrl
  Shift K is a browser's console); the header and the dialog's help say that one, and the button tells assistive
  technology (`aria-keyshortcuts`). The server renders Ctrl K, and an Apple browser switches it once hydrated.
  Mutation list `hoy`.
- **R86. Añadir keeps what is typed before the page comes alive** (found 2026-10-24, CI red after R84). A name typed
  in Añadir before React had hydrated the page (a slow phone; CI typing right away) stayed in its field and was left
  out of the person added, who came out "Sin nombre": React keeps a field's text when it hydrates, not its state.
  **Chose to take it up**: once alive, the form starts its name, phone, email and Discord from what the fields hold.
  The place fields (Ark UI's) aren't taken up: they are seldom first, and a choice from their lists needs the page
  alive. E2E holds the page's scripts back, types, then lets them load. Mutation list `onboarding`.
- **R87. Countries' names are the app's own** (found with R86). They came from the platform (`Intl`), whose names
  differ between Node and each browser ("RAE de Hong Kong (China)" on the server, "Hong Kong" in Chromium), so a page
  listing them as it loads (Añadir, the census form) was drawn otherwise in the browser than on the server: React
  threw the server's away and drew it again, emptying what had been typed (since R74).
  **Chose a table**: the 249 names in Spanish, CLDR 48's with the shorter ones browsers say for Hong Kong, Macao,
  Palestine and the Falklands, written in Spanish order, not sorted at runtime (as R83's regions). English names, only
  for finding a country as typed, still come from `Intl`. E2E now fails any test whose pages fail to hydrate, as it
  does for a Content Security Policy violation. Mutation list `places`.
- **R88. A form sent before the page comes alive never puts what was typed in its address** (found 2026-10-24, with
  R86: E2E signed in before `/entrar` had hydrated, and landed on `/entrar?email=…&password=…`). The forms the page
  sends had no method, so the browser sent one itself as a GET: a password, a person's details or the Airtable link in
  the address, the history and the access logs. **Chose POST for every one of them** (43 forms, the census form's
  too), which Next answers with the page again, to send once it's alive; searches and filters stay GET. A test fails
  any form without a method; E2E signs in too early and checks, and waits for a page to be alive before typing after
  a full load (`e2e/alive.ts`), as the sign-in test now does. ADR-0002 §8. Mutation list `form-method`.
- **R89. The stage is changed under the name** (Dani, 2026-10-26; found with E2E red on every pull request). On a
  phone, "Cambiar la etapa" sat in Seguimiento, below "Escribirle": in a Pixel 7's font (Roboto) only its top 3px were
  on the first screen, which `toBeInViewport()` took for in view, and GitHub's runner, whose system font is the wider
  DejaVu Sans, put it 109px below. No app loads the brand fonts, so every browser draws the system font. Options: load
  the brand fonts in E2E (a page no one sees); give the runner Roboto (CI as on a Pixel 7, still by 3px); move the
  stage. **Chose to move it**: the stage's pill under the name has its button, and its form opens there with "Etapa"
  shown, as no row says it any more (R65's rule now holds for Responsable only); Seguimiento keeps the owner and the
  next step. Claiming, WhatsApp and the stage must now be wholly on a phone's first screen, as they are in DejaVu Sans
  with 175px to spare. Mutation list `visual-pages`.
- **R90. A person's page is two columns from the top** (Dani, 2026-10-27: "cards placement is weird"). From a laptop
  up, the name and "Me lo quedo" with Escribirle were a row of their own above the columns: Seguimiento waited under
  Escribirle, a gap as tall as it under the name, and Escribirle didn't line up with the cards under it (its own
  widths and gap). **Chose one grid for the page**: the name heads the wider column and Seguimiento follows it;
  "Me lo quedo" and Escribirle head the narrower one, as wide as the cards they head. A phone keeps its order (R89).
  E2E checks Seguimiento starts beside Escribirle and Escribirle lines up with Contacto. Mutation list `visual-pages`.
- **R91. Fields sit side by side where their form has room** (Dani, 2026-10-27, from R90's screenshots). R64's row
  put fields side by side from a tablet's screen, but a person's page puts its forms in a column narrower than a
  tablet: below about 1400px Registrar's "Cómo fue" (192px for "Número equivocado") ran into "Cuándo fue", and the
  next step's date spilled out of Seguimiento at any width. Options: stack the person page's columns until a wider
  screen (the page would lose its columns on most laptops); let the boxes shrink to their columns (cut words); measure
  the form, not the screen. **Chose to measure the form** (a container query, `fieldRowForm` on the form): side by
  side once it is 38rem wide, three fields of 12rem or a date of 12rem beside a text, one column otherwise; and a box
  is never wider than its field, so another font cuts a long option rather than covering the next field. On a laptop
  Registrar and the next step stack; Añadir and a tablet keep their rows. R64's test runs on a wide screen; a new one
  checks the fields stack on a laptop and a long option stays in its field. Mutation list `forms`.
- **R92. Passkeys and longer sessions, as built** (D22; Dani, 2026-10-30: "would passkeys be optional? [...] if it's a
  yes to both, let's do that", then "1, 2, and 3 as you suggested", then unsure about the third, now D23). How sessions
  live on: Better Auth's own refresh moves the row's end but not the cookie the API reads on the server, and never
  stops; or our own. **Chose our own:** the cookie lasts the week; a session starts with 48 hours, and the API moves its
  end to 48 hours after each use (at most once a minute), never past a week from sign-in, which a trigger holds too.
  Passkeys sit beside the password and TOTP, never instead: a passkey's sign-in is aal2 only because the device checks
  who holds it (user verification, which Better Auth's plugin asks for but doesn't require, so the API refuses an
  answer without it at both ceremonies); only an enrolled account has one (a trigger); one is added only from an aal2
  session signed in within 12 hours (Better Auth's freshness), and removed only from an aal2 session; the owner's reset
  of a lost authenticator removes them; the sign-in's answer reaches the browser without the session it carries.
  Ajustes lists one's own, never a key, and adds or removes them; Entrar offers "Usar una llave de acceso" under the
  password. Not done: an email when a passkey is added (as a changed password has one); the browser offering passkeys
  in the email field (conditional UI). Mutation list `sign-in`.
- **R93. Confirming it's you again, as built** (D23). Options for the code: Better Auth's check of a signed-in
  session's code (it counts no wrong ones and locks nothing, so a stolen session could guess); our own budget around
  it. **Chose our own:** `POST /api/step-up` takes one of five attempts before each check (so attempts sent at once
  count each), ends the session at the fifth wrong code, and records a right one for that session alone
  (`auth.session_step_ups`, which only an aal2 session can have); and a signed-in session can no longer check codes
  through Better Auth's endpoints. A passkey confirms by signing in afresh. The API marks the routes
  (`RECENT_SECOND_FACTOR`), checked before a body is looked at; a test calls each with a session signed in 13 hours
  ago. The web: every write goes through `send`, which goes to "Confirma que eres tú" on `stepUp` and comes back; the
  audit log asks before it opens; exports and the rights lookup link through it; adding a passkey too, which no longer
  uses Better Auth's own "fresh" (that counted from sign-in only). What was typed in a form is lost on the way (the
  invitation's address, say). Mutation list `step-up`.
- **R94. The sidebar with Cuentas** (M6, step 4; to see in the demo). An admin's menu gained the Cuentas group (its name
  and four sections), 109px past what a 1280×720 screen shows with Ajustes and Salir (R48). Options: rows of 24px, WCAG
  2.2 AA's target size, with groups closer; a menu that scrolls for the longest; fewer sections (the brief named
  five). **Chose 24px rows on a computer, 4px between groups;** a phone's rows stay 44px. The menu's end-to-end test
  checks it fits, the Cuentas group included.
- **R95. Banco and Presupuesto outside the menu** (M6, step 2; to see in the demo). In the menu, they took an admin's
  about 30px past a 1280×720 screen with Ajustes and Salir (R48), with rows already at WCAG 2.2 AA's 24px (R94).
  Options: a menu that scrolls for the longest; Plan de cuentas and Ejercicios folded into one; the two pages reached
  from others. **Chose to reach them from others:** Movimientos links to both, Informes and each year in Ejercicios
  to Presupuesto, and an entry's page to Banco. Found meanwhile: an admin who also holds Tesorería has one row more
  than an admin (Nuevo movimiento, since step 1), and Salir ends 5px under 720 (an admin's ends at 701); the menu
  scrolls on its own when it is longer than the screen, so it is reachable. A group's name 4px nearer its list would
  bring it back; left for the demo with R94.
- **R96. A phone found by any 2 of its digits, a contact's too** (Dani, 2026-11-14: "i cannot partially search by
  phone", then "even 2-3 digits should be valid (and spacing should not make a difference)"). Since R72 a phone was
  found in part only from 6 digits, so ⌘K showed nobody until the sixth, and Contactos and ⌘K's contacts never
  matched a phone at all. Options for the fewest: 2, 3 or 4; for the bot, the same or R82's 6. **Chose 2 for the
  team, the bot kept at 6**: in Personas, Censo, the Bandeja, Fusionar and ⌘K, a query written only as a phone finds
  every stored number with its digits in it, from 2, however spaced, and also a number pasted with the invisible
  marks WhatsApp copies with it; a single digit would list nearly everyone. A prefix's leading zeros still go, unless
  fewer than 2 digits would be left, so "06" is part of a number. Contactos and ⌘K find a contact by its phone the
  same way. The bot keeps 6 because it never shows a number (ADR-0004): from a short run of digits, tried one after
  another, someone could read a person's number digit by digit. Both minimums are in `@backoffice/domain/identities`;
  `private.bot_people` checks the bot's too, unchanged. Mutation lists `onboarding`, `outreach-api` and
  `bot-commands`.
- **R97. What was pasted is read without its invisible marks** (Dani, 2026-11-15: a Spanish mobile pasted into a
  person's Contacto was refused, "Eso no es un teléfono, un correo ni un usuario de Discord"). WhatsApp and phones
  copy a number with direction marks around it (U+202A…U+202C, U+2066…U+2069, U+200E) that no field shows. R96 taught
  the searches to read through them, but not Contacto's guess at a value's kind, so a valid number pasted there was
  neither a phone nor a Discord username; and an email pasted with them was stored with them, a second address
  nobody could tell from the first. Options: take out only the marks around a value; take out every format character
  (Unicode Cf) wherever an identity is read. **Chose every format character, in every identity's normaliser:** an
  email, a phone and a Discord username are stored without them, Contacto and the searches read a phone by one rule
  (`WRITTEN_AS_PHONE`), and a phone spaced with narrow or thin spaces is read too. The API, the census form, the
  imports and the bot get it through `@backoffice/domain/identities`. An email already stored with marks stays as it
  was. Mutation list `onboarding`.
- **R98. The Airtable data address is found by what it is** (2026-11-24: every run had failed since 2026-11-13, with
  only "page" in the log). Airtable moved the address from `urlWithParams`'s own value to a variable. Options: follow
  the variable `urlWithParams` names; look for the address itself. **Chose the address itself,** a view's data on
  Airtable's own host, wherever the page keeps it: the next change around it won't matter. A page that names two views'
  data is refused, since choosing would be a guess. The log now says which step failed, and with which status, in our
  own words only; the reason kept for Ajustes is the same. Mutation list `airtable-page`.
- **R99. A contact needn't be at an organisation** (Dani, 2026-12-08: "contactos must have an organization, right? i
  do not want that"). A contact's organisation as the listing shows it ("Organización, como sale en el listado") was
  required, since outreach started from unions' inboxes, so a journalist on their own, an academic or a politician
  could only be added under an organisation made up for them. Options: drop the requirement and nothing else; make
  it optional, but never let a contact be nobody. **Chose optional, never nobody:** a contact is a person, an
  organisation's inbox, or a person at an organisation, and the database refuses one with neither a name nor an
  organisation (the form says so at the name); erasing one that had no organisation leaves it with neither. Linked to
  an organisation of the directory with the listing's name left empty, the form fills in that organisation's name.
  Lists show the organisation only when there is one, and Contactos puts those at none last, by name. A letter whose
  template uses `{{org}}` or `{{orgDisplay}}` is refused for them, as for any field that doesn't resolve. The outreach
  repo's importer still requires `org`, since that format always has one. Mutation lists `outreach` and
  `outreach-api`.
- **R100. Correos outside the menu, and who it's for chosen in Personas** (M8, E2; to see in the demo). In the menu,
  Correos took an admin's Salir past a 1280×720 screen again (R95, R48; the menu test caught it). Options: the menu
  scrolls; Correos in place of another; reached from other pages. **Chose to reach it from others**, as Banco and
  Presupuesto: Personas ("Ver los correos a la comunidad", and "Escribir un correo a estas personas") and Mensajes
  link to it. And rather than a second set of filters in the email's page, the spec's §9 is built with Personas'
  own: "Escribir un correo a estas personas" takes the list's filters, and an email's "Cambiar en Personas" opens
  Personas with a bar that saves them back. The search, "Necesita atención", "Llegó el" and "Correo" aren't kept (they
  change by the hour, or the email's rules already decide), and the page says so; Personas picks one stage at a time,
  so an email does too unless its address names more.
- **R101. Contacts and campaigns, simpler** (Dani, 2026-12-13, on the new contact's form: "why organizacion del
  directorio and organizacion, como sale en el listado????", "we have 0 data right now... simplify the form and
  database"). The contact's form had grown from the outreach repo's format: two organisations (the directory's and
  the listing's own name), treatment and greeting name, one email plus "otros correos", one phone, one web, territory,
  scope, sector, level A/B, an evidence paragraph ("ancla"), tags, a reason and its sources, "por revisar", "en
  pausa" and a notes field; campaigns had a letter per level and evidence paragraphs. Options: hide the extras in the
  form; drop them from the form and the database. **Chose to drop them** (asked: keep the stage, with fewer stages;
  drop the sources): a contact is an organisation from the directory (or one added to it there, "Otra…"), a person,
  a role, any number of emails, phones and webs (ten each, in order: a letter goes to the first email, the rest in
  copy; WhatsApp to the first phone), an owner, a stage and who sees it. Stages are five: Por contactar, Contactado,
  En conversación, Aliado, Ha dicho que no (Identificado and Cualificado fold into Por contactar, En reposo into
  Contactado). A campaign has one letter; no levels, no anchors. The importer goes too, and with it the only reason
  an admin could add a target already written to: nobody can now. The migration carries what there was over (the
  listing's name becomes a directory organisation, the addresses lists) and drops the rest; there was no outreach
  data in production. Mutation lists `outreach`, `outreach-api`, `contacts-web` (new) and `visual-pages`.
- **R102. Correos with the census closed** (Dani, 2026-12-13, turning Correos on: "solo baja y privacidad"). Every
  email links to the forms app (`/baja`, `/privacidad`), which has been off since 2026-10-16, with the census form,
  until PauseAI Global and the association agree the chapter may run a form of its own; the chart refuses Correos
  without its origin. Options: turn the forms app on whole (the census public, personal links made); serve only what
  emails link to while the census stays closed; wait. **Chose only what emails link to:** `CENSUS_OPEN=false` (the
  forms chart's `censusOpen`, the API chart's `census.open`) makes the census's pages not found and its routes answer
  404 in the forms app, and in the API no personal link is made and the census's routes answer 503; unsubscribing
  and the privacy notice work as ever. Open by default, so nothing changes where the census is on.
- **R103. Emails to members come from whoever presses send, through the association** (Dani, 2026-12-13: "no quiero
  que me impersonen"; and on the end, "comunidad de Dani Lupión": "eso no me gusta nada"). The sender's name was a
  setting in Ajustes any admin could change, and the end named the community by it. Options: keep the setting, and ask
  that it name the association; lock the name to the association; name whoever presses send, through the association.
  **Chose the last:** each email comes from "{their display name} vía {the association}" (`MAILING_FROM_NAME`, the
  chart's `mailings.fromName`), and its end names the association alone; Ajustes keeps "Responder a" only, and Correos
  says "Lo reciben de: …". And nobody changes someone else's display name, an admin neither: each person their own
  (the API refuses, `403 ownName`, and a trigger too). `settings.mailing_from_name` is no longer read; a later
  migration drops it.
- **R104. Correos in the menu, Registro in Equipo** (Dani, 2026-12-13: "no veo una sección en la izquierda donde
  acceder a los correos"; "si lo quiero"). R100 left Correos out of the menu, since an admin's menu no longer fit a
  1280×720 screen with it. Options: a smaller menu link (already 24px, WCAG 2.2's least); Correos and Mensajes under
  one entry; trade a rarely used entry for it. **Chose the trade:** Correos closes Onboarding, for admins, who alone
  send; Registro, the audit log, leaves the menu for a link at the top of Equipo ("Ver el registro de cambios"). The
  menu test still checks Ajustes and Salir fit.
- **R105. The site's content by its roles alone** (Dani, 2026-12-26, on opening `/contenido` as an admin whose menu
  didn't list it: "so even if you do not have the role you can access it"; "otherwise it makes no sense to offer the
  checkboxes"). Admins held every power of Redacción and Publicación, so ticking either in Equipo changed only their
  menu. Options: Web in every admin's menu; or no content for an admin without one of the two. **Chose the second**, as
  the books do with Tesorería: the database, the API, the pages and the menu all ask for the same roles. An admin can
  still give themselves one, and Equipo's record of changes shows it; `/contenido` tells them so. R95's reason for
  leaving Web out of an admin's menu no longer applies.
- **R106. Web holds everything around the pages** (Dani, 2026-12-27, on seeing Web empty and a menu on the site's
  preview: "should not these be sections/pages/articles in the web section?"). The site's menu and footer were in its
  code, and seven of their links led nowhere. **Chosen:** Web is Páginas (by address, a page under the one it hangs
  from), Menú y pie and Avisos ([content spec](spec/content.md), §3b); the site's code keeps the design and the kinds of
  block. Articles are no longer offered, since news stays on Substack; the kind stays in the database, unused.
  Redirecciones, seldom needed, is a link in Páginas, as Registro is in Equipo.
- **R107. The Airtable sync goes** (Dani, 2026-12-27: "airtable support is no longer the way (if we still have it, drop
  it)"). Global's join form has written only to its CRM since 2026-12-01, and the shared view stopped working on
  2026-12-05. **Removed:** the hourly job, the link and its switch in Ajustes, the button in Importar, the bot's `/sync`,
  the key, and then, in a release of its own (expand and contract), the table with the link and the sync's functions.
  **Kept:** the people it brought, their Airtable record ids and "Formulario de PauseAI Global" as a "Canal de alta";
  the CSV import; and the `ingest` role, which can do nothing. It replaces D2, R14, R49 and R98, and ADR-0005 is
  withdrawn. Until Global's CRM opens to the chapters, its signups are added by hand from its emails.
- **R108. The menu, the footer and the channels are the backoffice's from the start** (Dani, 2026-12-27: "if those are
  configurations you added in backoffice, i am fine but if not... i disagree"). The site showed a list kept in its code
  until somebody published. A migration publishes that same list as the first version (`navigation_first_version`),
  and the release after it leaves none in the code: with nothing published, the site has its logo and its pages alone.
  The icons of the footer are the channels', in **Menú y pie** too: which, in what order and where each leads; the
  drawing of each is the site's. Still in the site's code: the home page's words and its two buttons, until its blocks
  are the backoffice's.
- **R109. A writing assistant for the site's pages** (Dani, 2026-12-27: "make sure the MCP is ready so that you can
  regenerate the content the right way"; [ADR-0008](adr/0008-writing-assistant.md)). Whoever writes the pages makes a key
  in Ajustes for their own AI assistant, which lists the pages, reads one and saves drafts in their name. **Never:**
  publishing, moving or withdrawing, the menu, the notices, articles, bylines, or anything about anyone, which the
  database refuses through its channel. It replaces the import script of C6, and leaves D10 as it was for personal data.
- **R110. Menú y pie is edited on the site's own header and footer** (Dani, 2026-12-27, of the form it had: "it is very
  ux shitty"; of the mock-up: "i really like this"). The form and its preview are one thing: press, drag, "+" (content
  spec §3b). **Highlighted** is a property of any link or group, several at once and with no colour in its name; the
  footer's own button is gone, since a highlighted link in a column is one. **Channels are icons**, any of Font
  Awesome's free catalogue with a name of its own ("it would be ideal if we can browse the whole catalogue"). The
  header, the footer, the logo and the colours are in the root's `packages/site-ui`, for the site and the staff app.
  Earlier versions are read as one is now. **To do in the release after:** the API stops answering `footer.button` and
  `channels`, which only the site released before it reads.
- **R111. A section's pages go in the order its own page gives** (Dani, 2026-12-27: "the order is not the same as the
  legacy site", of `/riesgos`, which sorted them by title). The order is part of the text, `::subpaginas{orden="…"}`, so
  it's drafted, saved in versions and published with it; Páginas shows the section's pages in the preview, with buttons
  to move each one.
- **R112. A page is previewed as it is on the site, and what a version changes is listed** (Dani, 2026-12-28: "estaría
  genial poder hacer la vista previa «real»"; "cuando hay cambios no es fácil ver lo que cambia"). The page's drawing
  moves from the site to the root's `packages/site-ui`, as the header's and the footer's did (R110), and the editor has
  three views: Escribir, Vista previa and Cambios (content spec §4). The comparison is made in the browser, against the
  version the site shows, and nothing of it is stored.
- **R113. The home page is the backoffice's, in blocks, with what it shows from elsewhere** (Dani, 2026-12-28, from a
  mock-up: "creo que estaría bien implementarlo en condiciones de forma que el carrousel sea configurable y puedas
  elegir número de ítems y «feeds» de entrada"). Two screens, Portada and Fuentes (content spec §3c). Dani's on the
  mock-up: columns and the order are chosen, a block of news links to each of its feeds and not to the newsletter alone,
  the quotes and the figures are blocks that can be taken out, and the carousel's buttons are at its ends. Claude's:
  the feeds are read by the API, which keeps a copy and redraws the pictures, so visitors' browsers ask nothing of
  YouTube, Substack or Luma; they are Publicación's, since what they bring is on the site as it comes; the first version
  is a migration's, with the words the site had. The writing assistant reaches neither. Pictures of the team's own, for
  a quote or an outlet's logo, wait for C4.
- **R114. The doubts are a kind of content, and the page that has them all a block** (Dani, 2026-12-28, on the list of
  counterarguments and the "Explorar las dudas" prototype: "parece otro tipo de sección, ¿no?"). Content spec §3d. Dudas
  lists them by theme; the site has them by theme, by a search and at random, each at an address of its own too. The
  themes are the prototype's five, which the team can change, and not the list's groups ("derrotismo", "optimismo
  ciego"), which describe whoever asks. They open with their short answers, without waiting for the long ones. The
  writing assistant drafts them, as it does the pages, which is how the list's 24 come in; the page of
  counterarguments, never published, becomes theirs.
- **R115. Changes are seen over the page, and from any version** (Dani, 2026-12-28: "el preview me gusta, pero ¿hemos
  trabajado algo en lo que respecta al diff?"). R112's list was only there for a page the site shows, and most drafts,
  the assistant's too, are of pages it doesn't show yet. Cambios is now always there, compared with the version before
  where the site shows none, or with any chosen; and it's seen on the page itself, the list being the other way
  (content spec §4). It's still made in the browser and nothing of it is stored: another version is read from the API
  when it's chosen, by the route the version's own page has.
- **R116. The site's pictures are a library** (Dani, 2026-12-28: "Go for image management"). C4, as the content spec's
  §3 now says: Imágenes in the Web menu, "Poner una imagen" in the editor, a portrait for each quote of the home page
  and a logo for each outlet. Claude's: WebP alone, since every browser the site is for reads it and AVIF takes the API
  several times as long to write; the files by the picture's id, so the table keeps no list of them; what is seen in a
  picture is asked before it goes, and leaving it empty is saying that it only decorates; and one that nothing has can
  be deleted, the content's one exception, since what is uploaded by mistake may be someone's face. The assistant puts
  in its drafts those there are, and adds none (it does since R119). The social card's own picture (`image_id`) isn't
  built: the cards are drawn by the site, and nobody has missed one.
- **R117. Every page of the site is light, and its headings have an address** (Dani, 2026-12-28: "debería o bien
  aplicar a todas las secciones o ser configurable", of the look the doubts' page had been given alone; and, of links
  that led to a page's top, "¿por?"). One look for all, and no setting: a page's title is on the paper and its text on
  a white sheet. Claude's: the sheet of a text to read is as wide as its lines, and only a section's page and the
  doubts', which are looked through, take the header's width (`isToLookThrough`). The current site's links to a part
  of a page work again, with the heading's own words as its address, and those that lead nowhere are said where they
  are written (content spec §4).
- **R118. A doubt is a kind of content, and its themes are the team's** (Dani, 2026-12-28: "dudas … es demasiado
  estática, las secciones … no son definibles, y creo que sería buena idea que no fuera una sección específica sino un
  tipo de contenido"). «Dudas» leaves the menu; something new is a page or a doubt; and each page that shows doubts has
  its own themes, managed where it's edited (content spec §3d). Agreed before it was built: the 24 doubts, their texts
  and their addresses stay as they are, and a migration makes the five themes of the names they had. Claude's: what
  changes in a theme is on the site at once, so all but adding one is Publicación's. The by-name way in (`doubt.theme`
  in the API, and what the trigger `theme` makes of it) is for the release that carries both, and goes with R110's.
  Also Dani's, of the pages whose description the current site doesn't show: "estaría bien poder elegir con un checkbox".
  It's in each version, ticked by default.
- **R119. The writing assistant adds pictures** (Dani, 2026-12-28: "quiero que pueda subir imágenes y que genere el
  borrador con ellas"; [ADR-0008](adr/0008-writing-assistant.md), amended). With `add_image` it asks for an address that
  takes one file, once and within ten minutes, and its program sends it there; the picture goes into the library in its
  person's name, and Imágenes says an assistant added it. Claude's: the file doesn't go through the model, which would
  have to write it out; and the assistant is told to add only pictures its person gave it or chose, since they answer for
  the licence and for whoever is in them. It changes and deletes none.
- **R120. The home page's photos are a block that others go over** (Dani, 2026-12-28: "no quiero una única foto sino un
  slideshow con varias" and "que sea posible ponerla de fondo sobre varios componentes … que el slideshow crezca para
  incluir los componentes que se configuren dentro"; content spec §3c). In the document they are one block more, and
  each block over them says so (`onPhotos`), so what reads the blocks reads those too. Claude's: they stop with a
  button and don't start for whoever asked for less motion; the credit is a field of each photo; and right after a save
  «Publicar» waits for the page to be read again, since until then it published the version before.
- **R121. A page's text has its index beside it** (Dani, 2026-12-28, of the empty side of a risk's page: "el uso del
  ancho es muy raro"; the mock-up approved the same day; content spec §4). The text stays as wide as a line that reads
  well, with «En esta página» at its right, which goes along with whoever reads; a page with a single part, and a
  doubt's, is in the middle. Claude's: nothing marks the part being read, which would need a script in every page.
- **R122. A picture says whose it is, once** (Dani, 2026-12-29: "que una foto tenga una «autoría» para mostrarla cuando
  se muestre la foto"; content spec §3). It's the library's, with where to find them if they want, and the site shows it
  wherever the picture is, so nobody has to remember it in each caption; the home page's photos no longer say it
  themselves. Claude's: the words are shown as they're written, since each author asks to be named their own way; and
  the writing assistant brings it with a picture it adds, but learns only whether the others have one.
- **R123. Volunteers and contacts have their profiles on social networks** (Dani, 2026-12-29: "añadir la posibilidad de
  social handles de los voluntarios (y supongo que también de los contactos)"; the proposal approved the same day;
  onboarding spec §1, outreach spec §1). A volunteer's is one more identity, added in the same field as a phone or an
  email, so nobody is on two people's cards; a contact's is one more of its lists. What is kept is the profile's
  address, always written the same way, which says its network. A link is recognised by itself; a user name isn't, so
  Contacto asks which network it is from. Only the team notes them: the census form doesn't ask, which would need its
  privacy notice changed first. Claude's: a link to a post or a group is refused; Discord stays as it was, since it has
  no profile to open; the bot doesn't search by them (ADR-0004); and the people's CSV doesn't carry them.
- **R124. Whose a picture is asks for the name, and the word before it is chosen** (Dani, 2026-12-29: "¿tiene sentido
  poner «Foto:» delante?"; approved the same day; content spec §3). The field said "De quién es" and wanted "Foto: …" in
  it. What is kept is still what is read, so the site, the assistant and the pictures already there don't change: the
  form takes it apart and puts it together. Claude's: "Ninguna" too, for what reads well alone or starts with another
  word, which is given back as it was; and typing the word as well doesn't say it twice.
- **R125. In Portada, what a "+" adds is chosen beside it** (Dani, 2026-12-29: "clicking there (or in the bottom) does
  nothing"; content spec §3c). It did open the kinds of block, but in the panel at the page's side, away from where
  whoever presses it is looking. It's now as in Menú y pie. Claude's: at the page's foot the panel went up under the
  toolbar, with the field just opened in it, so the versions are beside it too and it stays in sight.
- **R126. The drawings that move with the page are a block, a scene in layers** (Dani, 2026-12-29: "propose the best way
  to implement/generalize them"; the three risks' seen as a prototype and approved the same day; content spec §4b). Each
  of the old site's three was its own code; what they do comes to five things a layer may do, so a new article's is
  written in its text and needs no development unless it moves in some new way. Dani, on the prototype: all of them move
  with the scroll and none by itself. No editor for now ("I do not mind depending on you for now"): the assistant or
  Claude writes it. Claude's: the page never stops for it, as the old ones did; it's still and whole for whoever asks for
  less motion; and a small script says how far it has gone, not the browser's own scroll timelines, which can't start at
  nothing in a scene already in sight as the page opens.
- **R127. Opening a page doesn't read all the others again** (Dani, 2026-12-29: "opening a page takes some time"). The
  API's log said so: its links' check read every text of the site, two seconds or more, and held back whatever else was
  asked meanwhile. Each version is now read once and kept in memory, letting other answers through (content spec §4).
- **R128. A text is written with buttons, and isn't lost by leaving** (proposed when Dani asked "any improvement in the
  editor you could thing of?"; approved the same day, 2026-12-29; content spec §4). Claude's: they write Markdown, the
  format kept, rather than hide it behind an editor of another kind, so what the assistant writes and what a person does
  are the same text; ⌘K isn't the link's, since it opens the search everywhere here; and nothing is kept in the browser
  for later, which would leave a text in a computer that others may use.
- **R129. The site's links to other sites are looked at by themselves** (Dani, 2026-12-29: "are we checking for broken
  links?"; content spec §4). Checked by hand that day, 7 of 286 were dead. Claude's: only what is surely gone is said,
  and after two nights, so that nobody learns to ignore the list; it changes nothing by itself, since where a page has
  gone is for a person to find; and the writing assistant isn't told, which its own record (ADR-0008) would have to say.
- **R130. A page may have a cover, which its cards and its shared link show** (Dani, 2026-12-30: "the cards in riesgos
  (look at the legacy to know what i mean) and also these need to be taken into account (if possible better than legacy
  implementation) for the whatsapp/social media preview"; content spec §3 and §6). The old site's were pictures made by
  hand, two for each article, with its number, its title and the logo drawn in them. Claude's: one picture, chosen in the
  page's editor, without words, since the title is written beside it, is read by whoever can't see and changes with the
  page; a section is shared with its pages' covers; and the site keeps no drawing of any page in its code any more, so a
  new article needs nobody to have its own.
- **R131. Opening a page says so at once, and waits for less** (Dani, 2026-12-30: "loading a page is still slow, can you
  make it so that there is a loader at least?"). A bar over the page, and its words if it takes longer. The first page
  opened after each release still waited some four seconds for the links' check of R127: each text is now read once for
  it and not three times, the list of pages has it read ahead, and the page opens without it, its warnings coming after.
- **R132. Páginas creates pages, and a page its doubts** (Dani, 2026-12-30, of «Nueva página o duda»: "i am not sure o
  duda makes a lot of sense, does it?"). The button is «Nueva página», straight to the editor; the screen that asked
  what to create (R118) is gone, since a doubt is always one of a page, whose own screen has «Nueva duda».
- **R133. The menu's lists look like lists, and say what is in them** (Dani, 2026-12-30: "not sure if it is the
  placement, the fact that there is no visual cue that a button is an expandable list, both or the menu itself not being
  very sexy"; content spec §3b). Chosen among three mock-ups on the real page: each list under its own button, an arrow
  that turns, and a line under each link, written in Menú y pie, since «IA con ñ» or «La pausa» say little to whoever
  comes for the first time. The others were the same list without the lines, and a dark band across the page, which
  covered much of it for four links.
- **R134. The home page's photos begin with a different one on each visit** (Dani, 2026-12-30: "can we make it so that
  the first image loaded when opening the page is random?"). Claude's: the server turns them round, so nothing changes
  before the visitor's eyes and only that first one is asked for; the order they were given in goes on from there.
- **R135. The site has a copy of its pictures, for while the backoffice restarts** (Dani, 2026-12-30: "ok with image
  backup cache"; content spec §3b). Every release of the backoffice left the site without photos until it was up again.
  It isn't a cache as such: the backoffice is still asked each time, so a photo taken down, which someone in it may have
  asked for, is gone at once, and its copy with it.
- **R136. Each text says how it was made** (Dani, 2026-12-31: "tagging of the pages (100% human, ai generated, 100%
  human+ai translations)", "tagging should apply to a translation"; content spec §3e). How it was written and how it was
  translated are said apart, each version its own. Claude's: two more ways than Dani named, since most texts are one of
  them, people's with some help and the AI's read through by people; the assistant can't say that people did something,
  by a constraint, since the label is worth what it can't be wrong about; and what nobody has said isn't shown, rather
  than guessed. The pages that had it by hand, those translated from PauseAI Global's, and the doubts say it from the
  start, by a migration (`pages_say_how_they_were_made`) that leaves alone any page being changed; who wrote the doubts
  is Dani's to confirm, and the legal pages say nothing yet. It says «humanos», as the line by hand did. It's the first
  half of the site in Spain's other languages, whose translations need it.
- **R137. Faces, people and logos on the home page** (Dani, 2026-12-31: "could we add their faces there?", "could we
  add some image there", "images would be more important there"; content spec §3c). Whoever is quoted already could have
  their face and an outlet its logo: the faces are bigger, and the logos all look as big. A figure had nothing: its
  percentage is now drawn as people of ten, from the number itself, rather than a picture somebody would have to
  change with it. It's a tick in the block; new blocks have it, and the one there was asks for it.
- **R138. The writing assistant drafts the home page and the menu** (Dani, 2026-12-31, "i see you uploaded images but
  you did not update the portada", and yes to its saving drafts of both; [ADR-0008](adr/0008-writing-assistant.md),
  amended). It reads each whole and saves it whole, as a draft; publishing stays a person's. Claude's: it names pages by
  their addresses, doesn't see the feeds, and can't write over a newer version; and, since a link changed in a menu is
  easy to miss, Portada and Menú y pie now list what publishing the latest version would change, whoever saved it, which
  neither did. The site's other languages will need it too: both are translated.
- **R139. A page's translations, in the backoffice** (Dani, 2026-12-31: "at least all co-official languages in Spain",
  "if we make a change in spanish … will there be a warning to review/update rest of translations?", and "go for it" to
  the proposal; pauseai-es ADR-0005; content spec §3f). Each is an item of its own that knows the version it was made
  from, so what changed in Spanish since can be shown, and only words count. Claude's: it starts as a copy of the
  Spanish, since an empty page loses its pictures, boxes and links; being up to date is said by whoever translates and
  never taken for granted from a save; and Páginas keeps one row for a page, whatever it's translated to.
- **R140. The site in its languages** (pauseai-es ADR-0005, step 3; content spec §3f): Publicación turns each on in
  «Idiomas de la web». Claude's: a language is a switch of its own and not «as soon as something is translated», so that
  a first page doesn't put a button in the header by itself; what isn't translated is shown in Spanish and marked, never
  hidden; and a link to a part of a page finds the same part of its translation by its place, since headings, and so
  their addresses, are translated too.
- **R141. The menu, the home page and the rest in each language** (Dani, 2026-12-31: "you are considering the menus,
  right_"; pauseai-es ADR-0005, point 6 and step 4; content spec §3f). A translation is kept by its words in Spanish, not
  by where they are, so moving an entry or reusing a sentence asks for nothing. Claude's: a piece changes language whole
  or not at all; a text that changes offers what it was translated as; and a notice ended before its time is said to have
  ended, and not to come.
- **R142. «Traducir con IA»** (Dani, 2026-12-31, of automatic translations: "maybe offered but overrideable", and "go
  for it" to the proposal; pauseai-es ADR-0005, point 5; [ADR-0009](adr/0009-translating-with-claude.md); content spec
  §3f). Claude's: it fills the editor instead of saving a draft, so nothing is kept that nobody has looked at, and it can
  be undone; bringing one up to date replaces only the pieces Claude names, checked by the code, so it can't reword what
  people wrote; and the key has a monthly limit in the Console and the API one of its own, 120 an hour.
- **R143. The writing assistant translates too** (pauseai-es ADR-0005, point 5; ADR-0008, amended; content spec §3f):
  four more tools, to read a page beside its translation and save it, and the same of the short texts. Claude's: a
  translation can only be made from what the site shows in Spanish now, so nothing is marked as up to date by mistake;
  its address is chosen once, as a page's; and it may write a short text's draft but not take one away.
- **R144. Everything is a page, and a section says how its pages are seen** (Dani, 2027-01-01, before building the
  search: "we keep calling that type of content doubts and I think we settled it was just a kind of content", and "I
  wonder if we can generalize even further"; content spec §3d). The kinds are gone: what only a doubt had, a theme, how
  it's usually said, a short answer, sources and search words, any page may have; and the block `subpaginas` says whether
  a section's pages are cards or questions, chosen in its preview. So a page of frequent questions or of myths needs
  nobody to build it. Supersedes R114's and R118's kind; the 24 questions, their addresses, themes and translations stayed
  as they were. Claude's: a new page starts by where it goes, and the editor asks first for what its section needs; a
  theme is no longer required; «Dudas» is that page's title and nothing else's, so the site's words on it say
  "pregunta"; and `::dudas` is still read in the versions that have it. What the API and the site of before need, the
  column `kind`, the view `doubt_themes`, three functions and three routes (`site/before.ts`), goes in the next release,
  with the day and the byline no page has.
- **R145. The site has a search, and a sitemap** (Dani, 2027-01-01: "would it be a good time to start working on the
  search feature?", "sitemap sounds important too"; the mock-up, "looks good"; content spec §6). A magnifying glass in
  the header shows what there is as one types, by sections, each drawn as that section shows its pages, and the results
  have a page of their own. Dani, on Galician, which Postgres has no dictionary of: "maybe we can have two rules?", so every
  language has both: the start of a word, and the words of its family by the dictionary, Galician's being the Spanish one.
  "The sitemap to some degree should be manageable by the back office": one box in each page, ticked unless someone
  unticks it, keeps it out of the search, the sitemap and search engines; the rest follows what is published. Claude's:
  the site looks in the texts it already has, not the database (the spec had `private.search`), so it answers while the
  backoffice doesn't, and nobody's search leaves it but for the dictionary's question, which is kept nowhere; the
  menu's links to other sites are found too, "donar" among them; no page may take the search's address. Mutation lists
  `site-search` and `pages-found`.
- **R146. The outlets go by in one line, and the scroll bars are the site's orange** (Dani, 2027-01-01: "should it be a
  single line infinite interactive carousel instead?", "right now on desktop big screen they do not fit"; of the links
  under the news, "save a little vertical space adding the links in the same row as the title"; "could we make the
  scrolls nicely fit the site's design, possibly an intense orange one?"). Content spec §3c. Claude's: a button to stop
  the line, which WCAG asks of whatever moves by itself; the links stay under the news on a phone, where they don't fit
  beside the title and whoever has gone through the list is at its end; the bars' orange is darker than the brand's, which
  isn't told from the page (2:1, and 3:1 is asked). Mutation list `press-line`.
- **Open from the review** (low): the census link travels in the wa.me message (by design: the person sends it).
  Fixed since: two generic answers with the same new email or phone at once (the second now waits and goes to the
  Bandeja), and the app role inserting a target already dated (nobody adds history since R101; before, only an
  admin, the importer).

## Tracking

| Milestone | Status                                          | Demo note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M0        | Deployed                                        | Sign-in with TOTP, invitations by email, the team, the audit log; Helm chart, CI and release workflows, gitops branch prepared (not pushed). Locally: `pnpm db:reset`, `pnpm build`, `pnpm test:e2e` (sign-in, invitation, access, axe). Deploying waits on Dani's steps in [deploying](runbooks/deploying.md).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| M1        | Deployed; the Airtable sync on since 2026-10-17 | Hoy, Personas, Persona, Onboarding Pipeline, Añadir rápido, Bandeja, Importar (CSV, and the Airtable sync, checked against the real view's structure), Ajustes; the Telegram bot (linking, /joined, /left, /mine, /unassigned, /search, /sync, each also by its Spanish name, the team group, the digest). E2E covers the web flows; the bot is covered by API tests against a fake Bot API.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| M2        | Deployed, the form not public                   | The forms app at `unete.pauseai.es` (generic and personal links, honeypot and timing, consents with their wording version, the privacy notice as a draft); Censo, the person's census side, the Bandeja's census answers, the option lists in Ajustes; export and erasure. E2E covers a personal link end to end and the generic link. Deploying waits on the M2 steps in [deploying](runbooks/deploying.md) and the privacy notice.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| M3        | Deployed                                        | Campañas (board by status, templates with a preview per contact, evidence paragraphs, targets), Contactos, Organizaciones, Siguiente (take the next target, open the letter in your own mail or WhatsApp, copy buttons, "Sí, enviada"), and the one-off import from the `outreach` repo, checked against the real campaign locally (counts only). Nothing sends. E2E covers Siguiente end to end.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| M4        | Deployed                                        | The Panel (people by stage, weekly arrivals by source, time to first contact, the unassigned for more than 48 hours). No retention job (D9) and no MCP server for now (D10). E2E covers the Panel.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| M5        | Deployed                                        | Done (2026-10-17), all seven steps live: on a phone, a person's page opens with its quick actions; the menu in groups by role; "Llegó el" and "Llegó por", the stages folded; cards that say who someone is and what's missing; a team account linked to its person ("Equipo"); keep a contact "Solo yo", see that nobody else on the team sees it, then share it, notes and all if ticked, into the team's contact that is the same person, and date an organisation's note when it happened; write a welcome in Mensajes, open a person's WhatsApp with it, and see it named in their history. Since: Censo pages and searches its queue (R47), the sidebar fits a laptop (R48), and admins set Global's Airtable link in Ajustes (R49), syncing hourly; the WhatsApp group's history comes in through Importar, a stay per row (R56); each onboarder writes their own messages in Mensajes, offered before the team's, which admins write (R71). E2E covers it, on a phone too.                                                                                                                                                                                                                                                                                                                                                |
| M6        | Step 1 released; step 2 built, not released     | Step 1, the books, as tesorería keeps them: open the year in Ejercicios; add the bank's sub-account (5720001) and a donor with their NIF and province in Plan de cuentas; an Ingreso of 1.234,56 € posted at once, its PDF receipt attached and downloaded as it went in (stored encrypted, named by its id); Corregir, which posts the reversal and opens the right entry with its values; Movimientos, the journal, the ledger, income and expenses, a balance sheet that balances, and the journal as CSV through "Confirma que eres tú". An admin reads all of it and records nothing; onboarding sees nothing. Closing a year (closing and opening entries posted by the database) is covered by the database and API tests, not e2e, since the local database keeps what e2e writes. E2E covers the rest. Step 2, from Movimientos to Banco: a Norma 43 statement reviewed (where each account goes, its period and balances, how many movements are new) and then imported; the income posted before suggested for its transfer and matched; the bank's fee written with Anotar, posted and matched at once; "Coinciden." once the bank and the books agree; in Presupuesto, a line for an expense account showing 1,50 € of 10,00 € used (15 %). An admin reads Banco and Presupuesto and changes neither. E2E covers it. |
| M7        | C1 to C3 and C6 released; C4 built; C5 to come  | Web › Páginas y artículos: Redacción writes a page, sees what would be refused and the preview as it types, saves a version; Publicación publishes it, then an earlier version, and withdraws it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| M8        | Built (E1 to E4), not released                  | Correos: an admin chooses people in Personas, writes, tests and sends an email; it goes out within the day's budget; the link at its end says no.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

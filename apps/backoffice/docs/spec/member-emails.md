# Correos: emails to the people who match some criteria

- **Status:** Drafted 2026-12-13 from [ADR-0007](../adr/0007-emails-to-members.md), accepted with D27 (admins send)
  the same day. Steps E1 to E4 in §10, all built (§9 as built: who it's for is chosen in Personas, and Correos
  is outside the menu, PLAN R100).
- **Relates to:** [BRIEF](../BRIEF.md) G8; [ADR-0001](../adr/0001-hosting-and-delivery.md) §2 (jobs) and §6 (mail);
  [ADR-0002](../adr/0002-authorization-and-data-protection.md) (RLS, definer functions, public surfaces);
  [onboarding](onboarding.md) (people, identities, the census's answers); [personal data](personal-data.md) §8b;
  [staff API](staff-api.md); [PLAN](../PLAN.md) M8

## 1. What it covers

An admin writes one email, chooses who gets it with the filters Personas already has, sees who will get it and who
won't, sends a test to themselves, and presses send. The app sends it, a few at a time, within a daily budget; each
person's history says they were sent it; anyone who gets one can stop them with a click.

Not covered: outreach contacts (D8 stands: a person sends from their own mail client), newsletters, HTML, scheduling,
automatic emails of any kind, reading bounces (D3).

## 2. Who

| Who        | Writes, previews, tests, sends, stops | Sees the emails and their recipients | Sees "Correo: …" in a history | Records "No quiere correos"  |
| ---------- | ------------------------------------- | ------------------------------------ | ----------------------------- | ---------------------------- |
| admin      | Yes                                   | Yes                                  | Yes                           | Yes                          |
| onboarding | No (D27)                              | No                                   | Yes                           | Yes, at the person's request |
| others     | No                                    | No                                   | No                            | No                           |
| the bot    | No                                    | No                                   | No                            | No                           |

## 3. Tables

### `app.mailings`: one email, from its draft to its last recipient (E1)

| Column           | Type                 | Notes                                                                                                  |
| ---------------- | -------------------- | ------------------------------------------------------------------------------------------------------ |
| `id`             | `uuid`               | `uuidv7()`                                                                                             |
| `subject`        | `text`               | Not blank, ≤ 150, no braces                                                                            |
| `body`           | `text`               | Not blank, ≤ 20,000; `{nombre}` the only placeholder                                                   |
| `body_nameless`  | `text`               | The version for someone without a name: required when `body` uses `{nombre}`, else null; never uses it |
| `reply_to`       | `text`               | An address someone reads (checked shape, lower case), or null for the Ajustes one. Personal data       |
| `criteria`       | `jsonb`              | The filter chosen (§4), an object, kept as the record of who was meant                                 |
| `status`         | `app.mailing_status` | `draft`, `sending`, `stopped`, `sent`                                                                  |
| `created_by/_at` | stamped              |                                                                                                        |
| `updated_by/_at` | stamped              |                                                                                                        |
| `sent_by/_at`    |                      | The press: set by `private.queue_mailing`, never written                                               |
| `stopped_by/_at` |                      | "Detener"; `stopped_by` null when the rules stopped it (its sender is no longer an active admin)       |

Rules (`private.mailing_rules`, a trigger): subject, body, body_nameless, reply_to and criteria change only while a
draft; status changes only from `sending` to `stopped` through the app role (the rest is the functions'); a draft
alone is deleted. Admins read, write and delete drafts; nobody else sees the table.

### `app.mailing_recipients`: one row per person an email was meant for (E1)

| Column        | Type                           | Notes                                                                                |
| ------------- | ------------------------------ | ------------------------------------------------------------------------------------ |
| `id`          | `uuid`                         | `uuidv7()`                                                                           |
| `mailing_id`  | `uuid`                         | `app.mailings`                                                                       |
| `person_id`   | `uuid`                         | `app.people`, as frozen at the press; followed to its survivor at send time          |
| `identity_id` | `uuid`                         | The email it goes to: `app.identities`, `ON DELETE SET NULL`. No copy of the address |
| `status`      | `app.mailing_recipient_status` | `queued`, `sending`, `sent`, `failed`, `skipped`, `unconfirmed`                      |
| `reason`      | `text`                         | Why it was skipped: `erased`, `left`, `discarded`, `refused`, `no_email`             |
| `failure`     | `text`                         | The SMTP code of a failure (`550 5.1.1`, `ETIMEDOUT`), never its message             |
| `tries`       | `smallint`                     | 0 to 3                                                                               |
| `claimed_at`  | `timestamptz`                  | When it was last handed to the sender: what the budget counts                        |
| `sent_at`     | `timestamptz`                  |                                                                                      |
| `token_hash`  | `text`                         | The unsubscribe token's SHA-256 (hex), unique, set when claimed                      |

Unique `(mailing_id, person_id)`. The app role only reads it (admins); the functions write it. Every write is
audited, with no actor when the job writes.

### What changes elsewhere (E1)

- `app.event_kind` gains `emailed`: a person's history entry, `data = { mailing, subject }`, no actor, no channel.
- `app.source_kind` gains `unsubscribe`: where a "no" from the link came from.
- `app.consents`: admins and onboarding may insert an `email` answer, `source = 'manual'`, wording version `staff`
  (§7). The rest stays the census's and the unsubscribe's.
- `app.settings` gains `mailing_from_name` (the display name, ≤ 80; null: the product's name) and `mailing_reply_to`
  (the default Reply-To; personal data). Admins edit them in Ajustes.
- `private.anonymise_person` also deletes the person's (and their merged records') recipient rows; the history's
  `emailed` entries lose their data, as every event does.
- The person's export (rights) lists the emails they were sent: subject, day, status.

## 4. Choosing who

**The criteria** are Personas' filter (`PeopleFilter` in the API), with two additions that Personas gets too:

- `arrivedFrom`, `arrivedTo`: "Fecha de alta" between two days, both included, either optional;
- `includeUnknownArrival`: with a range set, also those whose "Fecha de alta" nobody knows (off by default).

A mailing keeps `stages` (several), `owner`, `inCommunity`, `team`, `source`, `arrival`, `arrivedFrom`, `arrivedTo`,
`includeUnknownArrival`, `province` and `country`. Not `q`, `attention` or `reason`: they change by the hour.

**The audience** is computed in two steps, the same for the preview and the press:

1. The API runs the filter, as the admin, for the ids it finds (never merged, never erased).
2. `private.mailing_audience(people uuid[])` says, for each, the identity it would go to or why not, in this order:
   `erased` (anonymised), `left` (Baja), `discarded` (Descartado), `refused` (their latest answer to email is no),
   `no_email` (none). The latest answer is looked for in the person and every record merged into them, by
   `given_at`, then `created_at`. The address is a verified email before the rest, then the oldest.

Someone who never answered the census gets it, as ADR-0007 recommends; Dani confirms it before the first email.

## 5. Writing

- **Plain text.** Line breaks are kept; links are written as they are and left alone.
- **`{nombre}`**: the preferred name, else the full name. Someone without either gets `body_nameless`. Anything else
  in braces, and a stray brace, is refused as Mensajes refuses it (`packages/domain/src/member-emails.ts` says it as
  it's typed; the database refuses it too).
- **The end**, added by the app and not editable, from `packages/i18n`:

  ```text
  --
  Te escribimos porque formas parte de la comunidad de {remitente}.
  Si no quieres recibir más correos como este: {baja}
  Cómo tratamos tus datos: {privacidad}
  ```

  `{remitente}` is the display name; `{baja}` the forms app's `/baja?t=<token>`; `{privacidad}` its `/privacidad`.
  The wording is Dani's to settle before the first email.

- **From:** `MAILING_FROM` (else `MAIL_FROM`), named "{the display name of the admin who pressed send} vía
  {`MAILING_FROM_NAME`, else `PRODUCT_NAME`}", and the end's `{remitente}` is the association's name alone (PLAN
  R103): nobody sends in someone else's name, and nobody changes someone else's display name. `GET /api/mailings/from`
  says it for the admin, for Correos to show. `settings.mailing_from_name` is no longer read.
  **Reply-To:** the mailing's, else `settings.mailing_reply_to`, else none.
- **The test** ("Enviarme una prueba") goes to the admin's own sign-in address, subject prefixed "[Prueba] ", with
  the admin's own display name in `{nombre}` and a link that unsubscribes nobody (`/baja?t=prueba`). It isn't
  recorded beyond the audit of the request, and an admin may send 10 an hour.

## 6. Sending

**The press.** `POST /api/mailings/:id/send { expected }`, admins only, with the second factor of the last 12 hours
(D23). The API runs the audience again; if its count isn't `expected`, it answers `409 changed { count }` and the page
shows the new number. Otherwise it calls `private.queue_mailing(mailing, people)`, which, in one transaction:

- refuses anyone but an active admin on the web channel, a mailing that isn't a draft, more than 5,000 people, and an
  audience of nobody;
- runs `private.mailing_audience` itself, so whatever the API passed, nobody left out is queued;
- writes one `queued` row per recipient, and sets the mailing `sending`, with `sent_by` and `sent_at`.

After the commit, the API tells the team group (D11), when there is one: "{admin} ha enviado «{asunto}» a {n}
personas." (no names), and starts delivering, without waiting.

**Delivery.** One code path (`apps/api/src/mail/mailings.ts`), run by the API after a press and by the hourly
CronJob `mailings` (`node dist/jobs/mailings.js`), both as the app role, with no actor, through two definer
functions that touch the queue alone:

- `private.mailing_claim(token_hashes text[], daily_limit integer)` returns up to as many rows as tokens it is
  given, oldest mailing first, each with the address, the name, the mailing's subject, bodies, Reply-To and the
  token's hash it was given. Under an advisory lock, it first marks `unconfirmed` any row `sending` for over an hour,
  and stops (`stopped`, no `stopped_by`) any mailing whose sender is no longer an active admin. It claims no more
  than the budget leaves (rows claimed in the last 24 hours against `daily_limit`). A row whose person, followed to
  the survivor, is now left out (§4), or whose identity is gone or no longer theirs, is `skipped` with its reason and
  costs nothing. A claimed row is `sending`, with `claimed_at`, `tries + 1` and its token's hash.
- `private.mailing_done(recipient uuid, outcome text, failure text)` closes a `sending` row: `sent` (with `sent_at`,
  and the person's `emailed` history entry), `failed` (5xx), or `retry` (4xx, a connection that failed), which puts it
  back in the queue unless it has had 3 tries (then `failed`). A mailing with nothing `queued` or `sending` left
  becomes `sent`, unless it was stopped.

The code generates 32 random bytes per row (base64url), sends the hashes to the claim, sends each email, then closes
its row. A crash between handing an email over and closing its row leaves it `sending`, which the next claim after an
hour marks `unconfirmed`: never sent twice. Between emails it waits `MAILING_PAUSE_MS`. It logs counts only. A run goes
again while its batch went whole, so what a press leaves goes at once, up to the day's budget, and an email pressed
during a run is taken by the next; a run with a refusal stops there, and the hour tries again.

**Detener.** `POST /api/mailings/:id/stop` sets `stopped`; its `queued` rows stay as they are, shown as "No enviado:
detenido", and no claim takes them.

## 7. Stopping them

- **Headers:** `List-Unsubscribe: <{forms}/baja/confirmar?t={token}>` and `List-Unsubscribe-Post:
List-Unsubscribe=One-Click` (RFC 8058), which the mailer already writes.
- **The forms app:** `GET /baja?t=` shows "¿Dejar de recibir correos de {remitente}?" and a button, a form posting
  to `/baja/confirmar`; a GET never unsubscribes (link checkers open links). `POST /baja/confirmar` (the button, or a
  mail provider's one-click post, with the token in the query or the form) calls the API and shows, or answers,
  "Hecho: no te escribiremos más." whatever the token was, valid or not, so a token can't be tried for; a GET there
  sends the visitor to `/baja?t=`. Neither page says who the person is.
- **The API:** `POST /public/unsubscribe { token }`, on the forms port, rate-limited per visitor as the census's
  submit is, calls `private.unsubscribe(token_hash)` as the public role. That function (definer, for the public role
  alone) finds the row by its hash, follows its person to the survivor and, unless they are erased or their latest
  answer is already no, records `consents (kind 'email', granted false, wording_version 'baja', source
'unsubscribe')`. It answers whether the token was known, which the API logs as a count, never the token.
- **Staff:** a person's page shows "No quiere correos" (from when, and how: the census, the link, or a person) next to
  their emails, with "Ha pedido no recibir correos" or "Ha pedido volver a recibirlos", recorded only at their
  request (`POST /api/people/:id/email-answer { granted }`, admins and onboarding). Personas filters by "Correo: no
  quiere" and "Correo: no tiene".

## 8. Staff API

Admins only, unless said. Bodies and answers as the rest of the staff API ([staff API](staff-api.md)).

| Route                                                                             | Answer                                                                                                                                               |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/mailings`                                                               | `{ mailings: [{ id, subject, status, createdBy, createdAt, sentBy, sentAt, stoppedAt, counts }] }`, newest first                                     |
| `POST /api/mailings` `{ subject, body, bodyNameless?, replyTo?, criteria }`       | `201 { id }`; `400 invalid { field, problem? }`                                                                                                      |
| `GET /api/mailings/:id`                                                           | `{ mailing, counts }`; `counts`: `{ queued, sending, sent, failed, skipped, unconfirmed }`                                                           |
| `PATCH /api/mailings/:id` (any of the above)                                      | `200 { mailing }`; `409 notDraft`                                                                                                                    |
| `DELETE /api/mailings/:id`                                                        | `204`; `409 notDraft`                                                                                                                                |
| `GET /api/mailings/:id/audience?cursor`                                           | `{ count, people: [summary], next, leftOut: { erased, left, discarded, refused, noEmail }, unknownArrival, tooMany, days, dailyLimit }`; drafts only |
| `POST /api/mailings/:id/test`                                                     | `204`; `429 tooMany`; `503 mail`                                                                                                                     |
| `POST /api/mailings/:id/send` `{ expected }` (second factor of the last 12 hours) | `202 { count }`; `409 changed { count }`, `409 notDraft`, `409 nobody`; `503 mail` when mail or the forms app isn't configured                       |
| `POST /api/mailings/:id/stop`                                                     | `200 { mailing }`; `409 notSending`                                                                                                                  |
| `GET /api/mailings/:id/recipients?cursor`                                         | `{ recipients: [{ person: summary, status, reason, sentAt }], next }`: names, never addresses                                                        |
| `POST /api/people/:id/email-answer` `{ granted }` (admins and onboarding)         | `200 { emailAnswer }`                                                                                                                                |
| `GET /api/people/:id` (addition)                                                  | `person.emailAnswer: { granted, at, source } \| null`                                                                                                |
| `GET /api/people` (additions)                                                     | `arrivedFrom`, `arrivedTo`, `includeUnknownArrival`, `email=refused\|none`                                                                           |
| `POST /public/unsubscribe` `{ token }` (forms port)                               | `200 { done: true }` whatever the token                                                                                                              |

`days` is how many days the last email will take at today's budget: `ceil(count / MAILING_DAILY_LIMIT)`.

## 9. Screens

- **Correos** (`/correos`), for admins, outside the menu so an admin's still fits a laptop (PLAN R100, as R95): reached
  from Personas ("Ver los correos a la comunidad") and Mensajes. The emails, newest first, each with its subject, its
  state in words and how far it went ("34 de 37 enviados · 3 omitidos · 0 fallidos"), and "Nuevo correo".
- **Who it's for is chosen in Personas**, with the filters the team already uses: "Escribir un correo a estas personas"
  (admins) opens a new email for the list's filters, minus the search, "Necesita atención", "Llegó el" and "Correo",
  which it says don't count. An email's "Cambiar en Personas" opens Personas with its filters and a bar ("Eligiendo
  quién recibe «asunto»") whose "Usar estos filtros en el correo" saves them and goes back; the address keeps that
  bar while the filters change (`para-correo`).
- **An email** (`/correos/[id]`):
  - a draft: "Asunto", "Mensaje" (problems said as typed, as in Mensajes), how it reads for someone without a name
    when `{nombre}` is used, "Responder a" (Ajustes' said as the default); the letter as two people will read it, the
    end included; "Quién lo recibe" in words, and "Cambiar en Personas"; "Lo recibirán 37 personas" with their names a
    page at a time, "No lo recibirán:" and each reason's count ("Sin correo: 9", with a link to them in Personas), and
    how many days it will take when more than one; "Enviarme una prueba"; "Enviar a 37 personas", asked about in place
    with the number, then the second factor if it's over 12 hours old; and "Borrar el borrador";
  - sent: when and by whom, how far it went, "Detener" while it's sending, what was sent (read-only), the filters in
    words, and the recipients by name with their state ("Enviado el …", "Omitido: no quiere correos", "No enviado: se
    detuvo").
- **A person:** the history's "Correo a la comunidad: «asunto»"; under their contact details, whether they get the
  association's emails ("No quiere correos de la asociación desde el … (desde el enlace de un correo)"), and the button
  to record a change at their request (§7).
- **Personas** and the Onboarding Pipeline: "Fecha de alta, desde" and "hasta", "Incluir a quienes no tienen fecha de
  alta", and "Correo: no quiere correos / no tiene correo" in the filters.
- **Ajustes** (admins): "Correos a la comunidad": "Responder a". Correos says "Lo reciben de: …" (PLAN R103).

States are said in words, never by colour alone; every string in `packages/i18n`.

## 10. Order of work

1. **E1, the database:** the two enum values (a migration of their own); `app.mailings` and
   `app.mailing_recipients` with their types, rules, RLS, grants, stamps and audit; `private.mailing_audience`,
   `queue_mailing`, `mailing_claim`, `mailing_done`, `unsubscribe`; staff answers to email in `app.consents`; the two
   settings; erasure and the export. ADR-0002 (§2, §4, §7) and the allowlists; the RLS matrix; data-rule tests;
   mutation list `mailings`.
2. **E2, the staff side:** `packages/domain/src/member-emails.ts` (problems, filling in, the end); the API's routes
   (§8) without delivery, the test email included; Personas' new filters; the screens (§9). E2E: an admin writes,
   chooses, previews, sends a test and presses send; onboarding records a "no" on a person's page. Mutation lists
   `mailings-api`, `mailings-web`.
3. **E3, delivery:** `src/mail/mailings.ts`, the press's start and the CronJob's entry point; the team group's
   notice; the configuration (§11), the chart's CronJob, values and network policy. Tests with a fake mailer:
   budget, retries, at most once, a stop, a sender who lost the role. Mutation list `mailings-delivery`.
4. **E4, unsubscribing:** the forms app's `/baja` and `/baja/confirmar`, the API's public route. Tests: the one-click
   post, a GET that changes nothing, an unknown token answered the same. Mutation list `unsubscribe`.

## 11. Configuration

| Setting               | What                                                                                    | Default          |
| --------------------- | --------------------------------------------------------------------------------------- | ---------------- |
| `MAILING_SMTP_URL`    | The member emails' own sender, as `SMTP_URL`; with `MAILING_FROM`, or neither           | `SMTP_URL`       |
| `MAILING_FROM`        | Its address                                                                             | `MAIL_FROM`      |
| `MAILING_DAILY_LIMIT` | Member emails in any 24 hours (1 to 10,000)                                             | 100              |
| `MAILING_PER_RUN`     | At most this many per delivery run (1 to 500)                                           | 50               |
| `MAILING_PAUSE_MS`    | The wait between two emails (0 to 60,000)                                               | 2,000            |
| `MAILING_FROM_NAME`   | The association's name: "{admin} vía {name}", "la comunidad de {name}" (R103)           | `PRODUCT_NAME`   |
| `CENSUS_URL`          | The forms app's origin (already set for the census): the unsubscribe and privacy links  | none: no sending |
| `CENSUS_OPEN`         | `false`: the census closed, the forms app serving only `/baja` and `/privacidad` (R102) | `true`           |

Without mail or `CENSUS_URL`, Correos says so and nothing can be sent; drafts and previews still work. The values
for the deployment (a mailbox of its own, the budget under what the mail server and its relays allow) are set in
gitops.

## 12. Decided

- ADR-0007, accepted 2026-12-13, and D27: admins alone write and send (Dani: "yes").
- Still Dani's, before the first email (ADR-0007): the basis and the LSSI, whether those who never answered the
  census get them (built as recommended: yes), the end's wording, the privacy notice's processors.

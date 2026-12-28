# Staff API

The HTTP contract between the staff web app (and the bot's webhook) and `apps/api`. Everything here answers only on
the staff host, under `/api`, and every query runs in the caller's `withActor` transaction, so the database decides
again what they may see and do ([ADR-0002](../adr/0002-authorization-and-data-protection.md)).

## Conventions

- **JSON only**, bodies of at most 64 KB (a CSV import: 1 MB). A field a route doesn't take is refused (`400`).
- **Writes come from the staff app:** every method but `GET` needs `Origin` to be the staff origin, or `403`.
- **Errors** are `{ "error": <code> }`, sometimes with `field` or `constraint`. The staff app shows each in words
  (`packages/i18n`, `errors`). Codes: `signIn` (401, no aal2 session), `forbidden` (403), `notFound` (404),
  `invalid` (400, maybe `field`), `limit` (429), `stale` (409), `taken` (409), `linked` (409), `incomplete` (422),
  `unavailable` (503, not configured), `unexpected` (500), and the route-specific ones below.
- **The riskiest actions** (PLAN D23: erasure, exports, the rights lookup, Equipo's changes, what admins change in
  Ajustes, the audit log, adding a passkey) answer `403 stepUp` when the session's second factor is over 12 hours old,
  before anything else; `POST /api/step-up` or a passkey's sign-in makes it recent again.
- **Ids** are uuids; audit and timeline cursors are strings. Dates are `YYYY-MM-DD`; instants ISO 8601 with offset.
- **Contact details** (emails, phones) appear only in a person's own page and the admin's export, never in lists.

## M0: sign-in, the team and the audit log

| Route                                                                                                                                                                     | Who                                    | Does                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/auth/{sign-in/email, sign-out, two-factor/enable, two-factor/verify-totp, two-factor/verify-backup-code, reset-password, request-password-reset}`              | Anyone                                 | Better Auth's endpoints, only these fields passed on                                                                                                                        |
| `GET /api/auth/passkey/{generate-authenticate-options, generate-register-options}`, `POST /api/auth/passkey/{verify-authentication, verify-registration, delete-passkey}` | Anyone; adding and removing, signed in | Passkeys (PLAN D22): Better Auth's, only these fields, no query; the sign-in's answer without its session                                                                   |
| `GET /api/session`                                                                                                                                                        | Anyone                                 | `200 { stage: 'signed-in' \| 'enrol', user: { id, name, email }, staff: { displayName, roles } \| null, recentSecondFactor }`; `401 { stage: 'challenge' \| 'signed-out' }` |
| `GET /api/passkeys`                                                                                                                                                       | Signed in                              | `200 { passkeys: [{ id, name, provider, synced, createdAt }] }`: one's own, never a key (PLAN D22)                                                                          |
| `POST /api/step-up` `{ code }`                                                                                                                                            | Signed in, staff origin                | "Confirma que eres tú" (PLAN D23): `204`; `400 invalidCode`; `401 tooManyCodes` at the fifth wrong code, which ends the session; `429 limit`                                |
| `POST /api/invitations/lookup` `{ token }`                                                                                                                                | Whoever holds the link                 | `{ email, roles, account, session: 'none' \| 'same' \| 'other' }`; `404 invalid`                                                                                            |
| `POST /api/invitations/accept` `{ token, name?, password? }`                                                                                                              | Whoever holds the link                 | `200 { accepted }` signed in as the invited email; `201 { created }` a new account; `409 otherAccount \| signInFirst`                                                       |
| `GET /api/staff`                                                                                                                                                          | Staff                                  | `{ me, staff: [{ userId, displayName, active, roles, invitedBy, createdAt, deactivatedAt }] }`                                                                              |
| `PATCH /api/staff/:userId` `{ displayName?, active?, roles? }`                                                                                                            | Admins                                 | `204`; `409 lastAdmin`; `403 ownName` for someone else's `displayName` (R103). Deactivating ends every session and unlinks Telegram                                         |
| `POST /api/staff/:userId/password-link`                                                                                                                                   | Admins                                 | `202`; `409 notEnrolled`; `429 limit`                                                                                                                                       |
| `GET /api/invitations` · `POST /api/invitations` `{ email, roles }` · `POST /api/invitations/:id/revoke` · `DELETE /api/invitations/:id`                                  | Admins                                 | Invite (`201 { id }`; `409 alreadyStaff`; `502 mail`), revoke, delete decided ones                                                                                          |
| `GET /api/audit?before&limit`                                                                                                                                             | Admins                                 | `{ entries: [{ id, at, actor, channel, action, table, rowId, diff }], next }`                                                                                               |

## M1: onboarding

A **person summary**, as lists show one:

```json
{
  "id": "…",
  "name": "Ana",
  "fullName": "Ana Ejemplo",
  "stage": "new",
  "owner": { "userId": "…", "displayName": "…" },
  "province": "…",
  "nextAction": "Llamar el jueves",
  "nextActionDue": "2026-10-20",
  "reasons": ["unassigned"],
  "inCommunity": true,
  "sources": ["airtable"],
  "createdAt": "…"
}
```

`name` is the preferred name, else the full name. Both are null for someone saved with only a phone or an email
(PLAN R37), whom the staff app shows as "Sin nombre"; the same goes for a candidate's `name`. `owner` may be null.
`reasons` are the attention reasons (`packages/domain`, `ATTENTION_REASONS`), in order.

### People

| Route                                                                                                                                                                     | Does                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/today`                                                                                                                                                          | Hoy: `{ mine: [summary], unassigned: [summary], counts: { mine, unassigned, bandeja } }`: my people needing attention, then the unassigned queue (oldest first)                                                                                                                                                                                                                                                                                                  |
| `GET /api/people?q&stage&owner&attention&inCommunity&source&province&limit&cursor`                                                                                        | Personas: `{ people: [summary], next }`. `q` matches names (typo-tolerant), and exact phones or emails. `owner` is `me`, `none` or a user id. `attention=1` only those needing it. `stage` may repeat. `limit` ≤ 200                                                                                                                                                                                                                                             |
| `GET /api/board?owner&attention&inCommunity&source&province`                                                                                                              | Onboarding Pipeline: `{ stages: { [stage]: { count, people: [summary] } } }`, at most 50 a stage                                                                                                                                                                                                                                                                                                                                                                 |
| `GET /api/people/:id`                                                                                                                                                     | Persona: `{ person: { …summary, preferredName, town, languages, pronouns, availability, howHeard, profileCompletedAt, mergedInto, identities: [{ id, kind, value, verified, source }], presence: [{ id, joinedOn, leftOn, chat }], sources: [{ source, firstSeenAt, reportedBy }], whatsapp: string \| null }, timeline: [{ id, kind, at, actor, channel, body, data }], tombstones: [id] }`. A tombstone's id answers its survivor's page with `mergedInto` set |
| `PATCH /api/people/:id` `{ fullName?, preferredName?, province?, town?, languages?, pronouns?, availability?, howHeard?, stage?, ownerId?, nextAction?, nextActionDue? }` | `204`. Null clears a field, but `fullName` is set or changed, never cleared. `nextActionDue` needs `nextAction`                                                                                                                                                                                                                                                                                                                                                  |
| `POST /api/people/:id/claim`                                                                                                                                              | Me lo quedo: `204`; `409 taken` if someone owns them                                                                                                                                                                                                                                                                                                                                                                                                             |
| `POST /api/people/:id/notes` `{ body }`                                                                                                                                   | `201`                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `POST /api/people/:id/attempts` `{ channel, outcome, note? }`                                                                                                             | A contact attempt (`CONTACT_CHANNELS`, `CONTACT_OUTCOMES`): `201`. It may move the stage                                                                                                                                                                                                                                                                                                                                                                         |
| `POST /api/people/:id/identities` `{ kind: 'email' \| 'phone', value }` · `DELETE /api/people/:id/identities/:identityId`                                                 | `201 { id }`; `400 invalid` (not an email or phone); `409 taken { personId }` (someone else holds it)                                                                                                                                                                                                                                                                                                                                                            |
| `POST /api/people/:id/joined` `{ joinedOn?, chat? }` · `POST /api/people/:id/left` `{ leftOn? }`                                                                          | Community presence: `204`                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `POST /api/people/:id/merge` `{ mergedId }`                                                                                                                               | `:id` survives, `mergedId` becomes its tombstone: `204`                                                                                                                                                                                                                                                                                                                                                                                                          |

### Intake

| Route                                                                                                      | Does                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/candidates?name&phone&email&province`                                                            | Añadir rápido, as you type: `{ candidates: [{ personId, name, stage, owner, exact }] }`; `400 invalid { field }` for a phone or email that isn't one                                                                                                                                                                                                                                                                                                 |
| `POST /api/intake` `{ name?, phone?, email?, province?, town?, chat?, note?, stage?, decision?, target? }` | Quick-add: `201 { intakeId, status, personId }`; `400 invalid { field: 'name' }` with neither a name nor a phone or email. `stage` is `new` (default), `welcomed` or `active` (PLAN M5). `decision` is `new` or `attach` (with `target`), when the person saw the candidates. `status`: `created`, `attached`, `conflict` or `review`                                                                                                                |
| `GET /api/bandeja`                                                                                         | `{ items: [{ id, source, status: 'review' \| 'conflict', name, province, town, brought, reportedBy, createdAt, candidates: [summary], person: summary \| null, conflicts: { [field]: { current, proposed } } }] }`. `brought` (PLAN R60): `{ contacts: { phones, emails, discords }, arrival, arrivedOn, joinedOn, leftOn, stage }`, its contacts empty for a census answer (R24); a review's candidates carry `contacts` too, but a census answer's |
| `POST /api/bandeja/:id` `{ decision, target? }`                                                            | `review`: `attach` (anyone still in the backoffice; a census answer, one of its candidates: PLAN R60), `new` or `discard`; `conflict`: `apply` or `keep`. `200 { status }`                                                                                                                                                                                                                                                                           |
| `GET /api/imports`                                                                                         | `{ imports: [{ id, kind, startedAt, finishedAt, startedBy, counts }] }`, the latest first                                                                                                                                                                                                                                                                                                                                                            |
| `POST /api/imports/csv` `{ csv, mapping?, apply }`                                                         | Without `apply`: `{ columns, mapping, preview: [first 20 mapped rows], invalid: [{ row, field }], counts }`, a dry run whose counts are what applying would do. With `apply: true` and a `mapping`: `{ counts, importId }`. `mapping` maps a column to `name`, `preferredName`, `email`, `phone`, `province`, `town`, `chat`, `note` or `stage`                                                                                                      |

### Admin

| Route                                                                                                                                                                             | Does                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `GET /api/settings` · `PATCH /api/settings` `{ followUpDays?, unresponsiveAttempts?, unresponsiveDays?, unassignedAlertHours?, matchThreshold?, teamPostDays?, communityChats? }` | Everyone reads; admins change                                                                                |
| `GET /api/export/people.csv?…` (the Personas filters)                                                                                                                             | Admins: a CSV of the people listed, with their emails, phones and internal summary. Every export is recorded |

### Telegram

| Route                                                         | Does                                                                                                                                         |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/telegram/link`                                      | `{ configured, linked, botUsername }`                                                                                                        |
| `POST /api/telegram/link`                                     | A one-time code, 10 minutes: `201 { url: 'https://t.me/<bot>?start=<code>', expiresAt }`                                                     |
| `DELETE /api/telegram/link`                                   | Unlinks my Telegram account: `204`                                                                                                           |
| `POST /telegram/webhook` (outside `/api`, Telegram's servers) | Updates, checked by `X-Telegram-Bot-Api-Secret-Token` in constant time ([ADR-0004](../adr/0004-telegram-bot.md)); `200` always once accepted |

## M2: the census

### Staff routes

| Route                                                                                                                                       | Does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /api/census?q=&cursor=&limit=`                                                                                                         | Censo, for onboarding staff: `{ counts: { people, completed, waiting, linksSent, linksUsed }, queue: [{ person: summary, link: { id, createdAt, expiresAt, sentAt, usedAt } \| null }], next }`. The queue: people in an open stage, `active` or `to_triage`, whose profile isn't completed, oldest first, a page at a time (50 unless `limit`, up to 200; `next` is the following page's `cursor`, or null), searched by `q` as Personas is; `waiting` counts them all, whatever `q` (PLAN R47) |
| `POST /api/people/:id/census-link`                                                                                                          | A personal link, 30 days: `201 { id, url, expiresAt, whatsapp: string \| null }`. `url` holds the token in its fragment and is shown only now; `whatsapp` is a wa.me link with the message ready, when the person has a phone                                                                                                                                                                                                                                                                    |
| `POST /api/census-links/:id/sent`                                                                                                           | "Enviado": `204`. Logs a contact attempt (WhatsApp, `left_message`) on the person                                                                                                                                                                                                                                                                                                                                                                                                                |
| `GET /api/census/options` · `POST /api/census/options` `{ kind, label }` · `PATCH /api/census/options/:id` `{ label?, active?, position? }` | The skills and areas to help in. Everyone reads; admins change. An option in use is deactivated, never deleted                                                                                                                                                                                                                                                                                                                                                                                   |
| `PUT /api/census/options/order` `{ kind, ids }`                                                                                             | A list's new order, all at once (admins): every option of that kind, first to last. `204`; `409 { error: 'stale' }` if the ids aren't exactly that list's                                                                                                                                                                                                                                                                                                                                        |
| `GET /api/people/:id` (addition)                                                                                                            | `person.options: [{ id, kind, label }]`, `person.skillsOther`, `person.interestsOther`, `person.consents: { email, whatsapp, privacy }` (the latest of each: `{ granted, at, wordingVersion }` or null), and `person.anonymisedAt` (an erased person's page is read-only)                                                                                                                                                                                                                        |
| `GET /api/people/:id/export`                                                                                                                | Admins: everything the backoffice holds about the person, as JSON (a download), recorded in the exports                                                                                                                                                                                                                                                                                                                                                                                          |
| `POST /api/people/:id/erase`                                                                                                                | Admins: anonymises the person (personal data spec, rights): `204`; `409 stale` if already done                                                                                                                                                                                                                                                                                                                                                                                                   |
| `POST /api/bandeja/:id` (addition)                                                                                                          | A census answer that matched someone waits as `conflicts.census`: the answer's fields, camelCased as the form sends them, **without its email and phone**. It is applied with `apply`, dropped with `keep`                                                                                                                                                                                                                                                                                       |

### The forms app's routes

`apps/forms` reaches the API inside the cluster only, never through the gateway, on the API's forms port
(`FORMS_PORT`, 3003), which serves these routes and nothing else. Every call carries the shared secret
in `X-Backoffice-Forms-Token` (compared in constant time) and the visitor's address in `X-Forwarded-For`, as the
gateway gave it to the forms app; the API counts submissions per address. Both run as `pauseai_backoffice_public`.

| Route                                                                                                                                                                                                                                                                             | Does                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST /public/census/form` `{ token? }`                                                                                                                                                                                                                                           | `{ options: [{ id, kind: 'skill' \| 'interest', label }], greeting: string \| null, link: 'generic' \| 'personal' \| 'invalid', wordingVersion }`                                                                                                                                                                                                                                                                  |
| `POST /public/census/submit` `{ token?, startedAt, website, answer: { name, preferredName?, email?, phone?, province?, town?, languages?, options?, skillsOther?, interestsOther?, availability?, howHeard?, pronouns?, consentEmail, consentWhatsapp, consentPrivacy, ageOk } }` | `200 { outcome: 'received' \| 'updated' }` (`received` through the generic link whatever happened to the answer, so it never tells whether an email or phone is known; `updated` through a personal link); `400 { error: 'invalid', field }`; `409 { error: 'invalidLink' }`; `429 { error: 'limit' }`. `website` is the honeypot (must be empty) and `startedAt` the form's load time (at least 3 seconds before) |

## M4: the Panel

| Route                  | Does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/panel?weeks` | The Panel (M4), for onboarding staff: `{ weeks, stages: { [stage]: n }, arrivals: [{ week, counts: { [source]: n } }], firstContact: { arrived, contacted, medianHours, p90Hours }, unassigned: { count, people: [summary] } }`. `weeks` (1 to 52, 12 by default) are Monday to Sunday in Madrid, oldest first; an arrival counts under the source it first came from; `firstContact` is over those weeks' arrivals; `unassigned` are those new and nobody's for more than 48 hours, oldest first, at most 50 |

## M5: after first use

Additions and changes for steps 3 and 7 of [PLAN M5](../PLAN.md#m5-after-first-use): fewer stages, when and where
from, Discord usernames; the team's WhatsApp messages. Everything else above stands.

- **Stages:** `to_triage` and `talking` are gone; a summary's `stage` is one of `new`, `contacting`, `welcomed`,
  `active`, `dormant`, `unresponsive`, `left`, `discarded`. Older timeline events may still name the old two.
- **A person's summary** adds `arrivedOn` (`YYYY-MM-DD`, or null when nobody knows) and `arrival` (`{ id, label }` or
  null): "Llegó el" and "Llegó por". A timeline event adds `happenedOn` (`YYYY-MM-DD` or null); the timeline is in
  that day's order, else the day it was written. `identities[].kind` may be `discord`.
- **`GET /api/people` and `/api/board`** also take `arrival` (an entry's id, or `none`), `arrivedOn` (`known` or
  `unknown`) and `reason` (one attention reason, such as `unassigned`). `q` also matches a Discord username exactly,
  and a phone by its digits (PLAN R72, R96): `q` written only as a phone, with 2 digits or more once a prefix's
  leading zeros go (kept when fewer than 2 would be left), matches every stored number with them in it, however the
  digits were spaced.
- **Where someone lives, and where they're from** (PLAN R74). A person's summary adds `country` (an ISO 3166-1 code, or
  null), their page `originCountry` and `originProvince`. `PATCH /api/people/:id` takes `country` and `originCountry` (a
  code, or null; anything else `400`) and `originProvince`; `POST /api/intake` takes `country`, and `originCountry` and
  `originProvince` (R75); `GET /api/people` and `/api/board` take `country` (a code, or `none` for not said). A Bandeja
  item adds `country`, and a conflict may name `country`, `origin_country` or `origin_province`. The census answer takes
  `country`, `originCountry` and `originProvince`; the CSV import maps `country`, `originCountry` and `originProvince`
  (a country by its code or its name in Spanish or English, else the row is invalid); the people CSV export adds `pais`.
- **`PATCH /api/people/:id`** also takes `arrivedOn` (a date, or null for unknown; never a day to come: `422`),
  `arrivalId` (an entry's id, or null) and `stageOn` (with `stage` only, else `400 invalid { field: 'stageOn' }`):
  the day a stage change happened, which its timeline event carries.
- **`POST /api/people/:id/notes`** and **`/attempts`** also take `happenedOn` (a date, never a day to come: `422`).
- **`POST /api/people/:id/identities`** takes `kind: 'discord'` too (2 to 32 lowercase letters, digits, `_` and `.`,
  never `..`; a leading `@` and capitals are fine).
- **`POST /api/intake`** also takes `discord` (enough without a name, a phone or an email; `400 invalid { field:
'discord' }` if it isn't one), `arrival` (an entry's id) and `arrivedOn` (a date; null when nobody knows; left out,
  today).
- **`GET /api/arrival-channels`** (onboarding staff and admins): `{ channels: [{ id, key, label, active, position }] }`,
  in order. **`POST /api/arrival-channels`** `{ label }` (`201 { id }`, `409 taken` for a label in use),
  **`PATCH /api/arrival-channels/:id`** `{ label?, active? }` (`204`) and **`PUT /api/arrival-channels/order`**
  `{ ids }` (`204`, `409 changed` if they aren't exactly the list): admins only.
- **`GET /api/panel`** adds `arrivalsByChannel: { channels: [{ id, label, active }], weeks: [{ week, counts }] }`
  (counts by entry id, `none` for not said) and `unknownArrival` (people with no arrival day). Weeks and
  `firstContact` go by "Llegó el" and leave out whoever has none; `unassigned` is the "Sin asignar" rule's.
- **CSV imports** map three more fields: `discord`, `arrival` ("Llegó por", by label) and `arrivedOn` (dd/mm/yyyy or
  yyyy-mm-dd; an empty cell in a mapped column means unknown). The export adds `discord`, `llego_por` and `llego_el`.
- **Hoy and the bot's `/unassigned`** list the "Sin asignar" rule's people: new, nobody's, arrived in the last 30
  days.
- **`GET /api/panel`** (PLAN R84) adds `countries: { [code]: n }`: where people live, by ISO 3166-1 code, `none` for
  those nobody knows; as Personas counts them (merged and anonymised people left out), so each matches `?country=`.
- **`GET /api/search?q`** (PLAN R80), any staff member: `{ people: [summary], contacts: [{ id, name, organisation }],
organisations: [{ id, name }] }`, each for whom it is (people for onboarding staff and admins, the others for
  outreach staff and admins), at most 8 people and 5 of the others, best first; `q` empty, `people` is `recent` (R79).
  A contact is found by its phone's digits too, as in Contactos (R96).
- **`GET /api/today`** (PLAN R79): `mine` is everyone mine still in onboarding or needing something, what needs
  something first; `recent` (up to 8 summaries) who the actor last did something with in two weeks, newest first;
  `counts.inProgress` how many `mine` would list.
- **`GET /api/bandeja`** (PLAN R78): a conflict's `person` carries `contacts` too, as a duplicate's candidates do, but
  beside a census answer; `conflicts.identities` lists what the record brought that someone else holds,
  `[{ kind, value, holder: { id, name, fullName } | null }]`, instead of counting it. **`GET /api/bandeja/count`**:
  `{ count }`, how many records wait, for the menu.
- **`GET /api/people`** (PLAN R59) adds, on its first page only (no `cursor`), `counts: { total, stages }`: how many
  the filters find, and how many in each stage with the rest of the filters (a stage nobody is in is left out).
- **CSV imports** (PLAN R56) map `joinedOn` ("Entró el"; empty: unknown) and `leftOn` ("Salió el"), a stay in the
  community per row, and `stage` takes `left` (Baja). A mapping needs one of `name`, `phone`, `email` or `discord`
  (`400 invalid`, `field: mapping`), and a row one of them filled; leaving before joining is an invalid `leftOn`. The
  preview adds `joinedOn` and `leftOn`, and its `name` is null for a row without one.

Mensajes ([PLAN M5](../PLAN.md#m5-after-first-use), step 7): the WhatsApp messages written in the staff app, for
onboarding staff and admins; never the bot. A message is the team's, written by admins, or a staff member's own
(PLAN R71), which nobody else sees, admins included.

- **`GET /api/message-templates`**: `{ templates: [{ id, purpose, title, body, bodyNameless, active, mine, version,
updatedAt, updatedBy: { userId, displayName } | null }] }`, the team's and the reader's own (`mine`), by purpose
  (`welcome`, `census_link`), those in use first, one's own before the team's, each in the order they were written
  (the order they're offered).
- **`POST /api/message-templates`** `{ purpose, title, body, bodyNameless?, private }` (`201 { id }`): one's own
  (`private: true`), or the team's (`false`, admins only: `403 forbidden` otherwise), for good. And
  **`PATCH /api/message-templates/:id`** `{ title?, body?, bodyNameless?, active? }` (`204`; `403 forbidden` for the
  team's to someone who isn't an admin; `404` for no such message, or someone else's own). Text is trimmed, and a
  blank `bodyNameless` is none. The database refuses, `422 incomplete` with the rule's name in `constraint`: a
  placeholder the purpose doesn't have or a stray brace (`message_templates_placeholders_check`), a census link's
  message without `{enlace}` in either version (`message_templates_link_check`), and a version for someone without a
  name that names them, or one for a message without `{nombre}` (`message_templates_nameless_check`); the version is
  optional (PLAN R76), and either text is up to 10,000 characters. A
  title in use for the purpose, among the team's or among one's own: `409 taken`. Every change to `body` or
  `bodyNameless` adds a version; the purpose and version can't be written. Never deleted: `active: false` retires
  one.
- **`POST /api/people/:id/attempts`** also takes `templateId` and `templateVersion`, both or neither: the message
  that went out, one the template has had and the writer sees (`422` otherwise).
- **`POST /api/people/:id/census-link`** takes an optional body `{ templateId? }`: the census link message to write it
  in, else the first in use (one's own before the team's), else the code's own. `409 stale` when the one asked for is
  retired, isn't a census link's, or isn't one the writer sees. The link records the message and its version, and
  `/sent`'s contact attempt names them.

Step 4, cards that say who someone is:

- **A person's summary** adds `summary` (the one-line internal summary, or null) and `missing`: what the card says
  is missing, in order, from `phone`, `email`, `province` and `interests` (an area from the census's list, or in
  their own words); empty for someone who left or was discarded.
- **`PATCH /api/people/:id`** also takes `summary` (one line, at most 200 characters; empty or null clears it;
  `400 invalid` otherwise). A person's export (`GET /api/people/:id/export`) and the CSV export include it.

Step 5, team accounts linked to their person:

- **A person's summary** adds `team`: the linked team account, `{ userId, displayName, active }`, or null.
- **`GET /api/people` and `/api/board`** also take `team` (`true`: linked to an active account; `false`: not).
- **`POST /api/people/:id/merge`** answers `409 bothInTeam` when both records are linked to accounts.
- **`GET /api/staff`**: each member adds `personId` (null when not linked).
- **`GET /api/staff/person-suggestions`** (admins): `{ suggestions: [{ userId, person: { id, name } }] }`, for each
  account without a person, the person (still there, not another account's) whose email is the account's.
- **`PUT /api/staff/:userId/person`** `{ personId }` (admins; null unlinks): `204`; `404 notFound` (no such
  account); `409 personGone` (merged or erased); `409 personTaken` (another account's).

Step 6, outreach's private records, "Solo yo" ([outreach §6](outreach.md#6-private-records-solo-yo-plan-m5-step-6)):

- **Contacts and organisations** take `private` on `POST` (`true`: the actor's alone) and on `PATCH` (`false`
  shares it with the team; `true` on a team record is `409 shared`). Their summaries, pages and lists carry
  `private`; lists take `visibility` (`private`: one's own; `team`: the team's). A private record is someone else's
  is `404`, to an admin too. A team contact in a private organisation is `409 organisationPrivate`.
- **Notes** (`POST …/contacts/:id/notes`, `POST …/organisations/:id/notes`) take `private: true`, for the writer
  alone; on a private record every note is. Timeline events and notes carry `private`.
- **`GET /api/outreach/contacts/:id/matches`**: `{ contacts: [summary] }`, team contacts that share an email or a
  phone with this one, to merge it into. **`POST /api/outreach/contacts/:id/merge`** `{ into, shareHistory? }`: a
  private contact's own person merges it into that team contact: `204`; `409 stale` if either isn't what it should
  be. **`shareHistory: true`** ("Compartir también mis notas", PLAN R52), on a merge or with `private: false` on a
  `PATCH`, takes the record's history while private (notes and events) to the team as it's shared.
- **`POST /api/outreach/campaigns/:id/targets`** adds team contacts only (a private one is left out of `added`).
- **`GET /api/outreach/rights?q=`** (admins): `{ contacts: [{ id, organisation, personName, private }] }`, the
  contacts with an email, phone or name exactly `q`, private ones too. **`GET /api/outreach/contacts/:id/export`**
  (admins): everything kept about one, as a JSON attachment, recorded as an export (`contact_json`); `404` if there
  is none. Erasure (`POST …/contacts/:id/erase`) reaches private ones by id too.
- **`GET /api/staff/private-records`** (admins): `{ records: [{ userId, contacts, organisations, notes }] }`, for
  each deactivated member who left private records, how many. **`POST /api/staff/:userId/private-records`**
  `{ to }` (admins): hands them to `to`: `{ moved }`; `409 stillActive` (the account is active); `409 heir` (`to`
  isn't active in outreach nor an admin).

## M3: outreach

Outreach staff and admins, through the staff app ([outreach spec](outreach.md)); never the bot. Erasing a contact
is for admins. Nothing here sends mail: a letter comes back as text and a `mailto:` link
for the owner's own mail client, and "Sí, enviado" records that it went.

A **contact summary**, as lists show one (no email or phone, as for people):

```json
{
  "id": "…",
  "organisation": { "id": "…", "name": "Sindicato Ejemplo", "kind": "union" },
  "personName": "Berta Ejemplo",
  "role": "Secretaría general",
  "stage": "to_contact",
  "owner": { "userId": "…", "displayName": "…" },
  "anonymised": false,
  "private": false
}
```

`owner` may be null, and so may `organisation` (the directory's) or `personName`, never both until the contact is
erased (PLAN R99). Enumerations: organisation `kind` is `party`, `union`, `ngo`, `university`, `media`, `company`,
`public_body`, `association` or `other`; relationship `stage` is `to_contact`, `contacted`, `engaged`, `ally` or
`declined` (PLAN R101); target `status` is `pending`, `ready`, `sent`, `replied`, `meeting`, `declined`, `bounced`,
`no_response` or `skip`.

A **letter**, as `renderLetter` writes it (`packages/domain/outreach`):

```json
{
  "ok": true,
  "subject": "…",
  "body": "…",
  "words": 180,
  "sources": ["https://…"],
  "warnings": [
    { "kind": "prose", "issue": { "rule": "phrase", "found": "…", "context": "…", "fatal": false } }
  ]
}
```

or `{ "ok": false, "problems": [...] }`, each problem one of `{ kind: 'noTemplate' }` (the campaign has no letter
yet), `{ kind: 'unresolved', fields }`, `{ kind: 'prose', issue }`; and a warning `{ kind: 'long', words, maxWords }`
as well as `prose`. A letter is sent **with** its handover:
`{ letter, to: [email], cc: [email], mailto: string | null, whatsapp: string | null, templateVersion: number | null }`
(`to` the contact's first email, `cc` the others; `mailto` only for a letter that is `ok` and a contact with an email;
`whatsapp` a `wa.me` link with the body to their first phone; none of them for an erased contact).

| Route                                                                                                                                                                                     | Does                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/outreach/organisations?q&kind`                                                                                                                                                  | Organizaciones: `{ organisations: [{ id, name, kind, territory, website, contacts }] }` (`contacts`: how many), by name, at most 500                                                                                                                                                                                                                                                                                                         |
| `POST /api/outreach/organisations` `{ name, kind, territory?, website? }` · `PATCH /api/outreach/organisations/:id` (the same fields, each optional; its notes are a timeline, M5)        | `201 { id }`; `204`                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `GET /api/outreach/organisations/:id`                                                                                                                                                     | `{ organisation: { id, name, kind, territory, website, createdAt }, contacts: [contact summary], notes: [{ id, body, happenedOn, at, actor, channel }] }`, the notes newest first by the day they happened (M5)                                                                                                                                                                                                                              |
| `GET /api/outreach/contacts?q&kind&stage&owner&visibility`                                                                                                                                | Contactos: `{ contacts: [contact summary] }`, at most 500, by organisation then person. `q` matches the organisation, person, role and emails, and a phone by its digits as Personas does (PLAN R96); `kind` the organisation's; `owner` a user id, `me` or `none`                                                                                                                                                                           |
| `POST /api/outreach/contacts` `{ organisationId?, personName?, role?, emails?, phones?, websites?, stage?, ownerId?, private? }`                                                          | `201 { id }`. Without `personName` it needs `organisationId`, and the other way round: a contact is a person, an organisation or both (`400 { error: 'invalid', field: 'personName' }`, PLAN R99). Emails are lower-cased and phones normalised, each list in its order without blanks or repeats, ten at most (`400 invalid` with `field`: `emails`, `phones` or `websites`, otherwise; PLAN R101)                                          |
| `GET /api/outreach/contacts/:id`                                                                                                                                                          | `{ contact: summary + { organisationId, emails, phones, websites, createdAt }, targets: [{ id, campaign: { id, slug, name }, status, sentAt, repliedAt, meetingAt }], timeline: [{ id, kind, at, actor, channel, campaignId, body, data, happenedOn }] }`                                                                                                                                                                                    |
| `PATCH /api/outreach/contacts/:id` (the fields of `POST`, each optional)                                                                                                                  | `204`; `404` for an erased contact                                                                                                                                                                                                                                                                                                                                                                                                           |
| `POST /api/outreach/contacts/:id/notes` `{ body, happenedOn? }` · `POST /api/outreach/organisations/:id/notes` (the same)                                                                 | A note on the timeline: `201`. `happenedOn` (`YYYY-MM-DD`, M5): the day the conversation it tells happened, if not today; one to come is `422 incomplete`                                                                                                                                                                                                                                                                                    |
| `POST /api/outreach/contacts/:id/erase`                                                                                                                                                   | Admins: anonymises the contact (their name, role, emails, phones, webs, notes and timeline words go; nobody writes to them again): `204`; `409 stale` if already done                                                                                                                                                                                                                                                                        |
| `GET /api/outreach/campaigns`                                                                                                                                                             | Campañas: `{ campaigns: [{ id, slug, name, status, language, owner, createdAt, counts: { [status]: n } }] }`                                                                                                                                                                                                                                                                                                                                 |
| `POST /api/outreach/campaigns` `{ slug, name, goal?, language?, fromName?, fromEmail?, signature?, status?, ownerId? }` · `PATCH /api/outreach/campaigns/:id` (each optional, not `slug`) | `201 { id }`; `409 taken` for a slug in use; `204`                                                                                                                                                                                                                                                                                                                                                                                           |
| `GET /api/outreach/campaigns/:id`                                                                                                                                                         | `{ campaign: { id, slug, name, goal, language, fromName, fromEmail, signature, status, owner, createdAt }, template: { subject, body, maxWords, sources, notes, version, updatedAt } \| null, targets: [target] }`, where a target is `{ id, contact: summary, status, owner, priority, nextAction, nextActionDue, sentAt, repliedAt, meetingAt, notes }`, in send order                                                                     |
| `PUT /api/outreach/campaigns/:id/template` `{ subject, body, maxWords?, sources, notes? }`                                                                                                | The campaign's one letter (PLAN R101), made or replaced: `204`. `400 { error: 'invalid', field: 'body', fields }` when it uses a field that isn't a merge field (`fields`: those)                                                                                                                                                                                                                                                            |
| `POST /api/outreach/campaigns/:id/targets` `{ contactIds }`                                                                                                                               | Adds contacts to the campaign as `pending` (those already in it are left): `201 { added }`                                                                                                                                                                                                                                                                                                                                                   |
| `PATCH /api/outreach/targets/:id` `{ status?, ownerId?, priority?, nextAction?, nextActionDue?, notes? }`                                                                                 | `204`; `409 { error: 'erased' }` when made `ready` or `sent` once its contact was erased; `409 { error: 'sent' }` when a target someone wrote to would go back to `pending`, `ready` or `skip`                                                                                                                                                                                                                                               |
| `DELETE /api/outreach/targets/:id`                                                                                                                                                        | Takes a contact out of a campaign: `204`; `409 { error: 'sent' }` once someone has written to them                                                                                                                                                                                                                                                                                                                                           |
| `GET /api/outreach/targets/:id/letter`                                                                                                                                                    | The target's letter, with its handover                                                                                                                                                                                                                                                                                                                                                                                                       |
| `GET /api/outreach/campaigns/:id/preview?contact`                                                                                                                                         | The letter a contact would get from this campaign, with its handover, whether or not they're a target                                                                                                                                                                                                                                                                                                                                        |
| `GET /api/outreach/next?campaign&skip`                                                                                                                                                    | Siguiente: my next target, `pending` or `ready` and never written to, mine or nobody's, in send order (in one campaign, or all active ones), past those in `skip` (up to 50 target ids, comma-separated: the ones left for later in this visit, "Ahora no"): `{ target: target \| null, campaign: { id, slug, name } \| null, handover \| null, remaining, blocked }`. `blocked` counts the targets skipped because their contact was erased |
| `POST /api/outreach/targets/:id/claim`                                                                                                                                                    | "Me lo quedo": the target becomes mine, so Siguiente offers it to nobody else while I write: `204`; `409 taken` if someone else holds it                                                                                                                                                                                                                                                                                                     |
| `POST /api/outreach/targets/:id/sent` `{ templateVersion? }`                                                                                                                              | "Sí, enviado", by whoever holds the target (mine, or nobody's, which makes it mine): it becomes `sent`, dated now: `204`; `409 taken` if someone else holds it; `409 stale` if it was already sent. `templateVersion` is kept only if the campaign's letter has reached it                                                                                                                                                                   |

## M7: the site's content

Redacción and Publicación, admins only with one of them (PLAN R105), through the staff app ([content
spec](content.md)); never the bot. Step C1 writes and reads; step C2 publishes and withdraws, for Publicación alone;
step C3b serves the site what is published, on a port of its own. A new page at an address that redirects is `409
redirected`. A body is Markdown with the site's named blocks (content spec §4), checked here before the database: a
problem answers `400 invalidBody` with `problems`, each `{ kind, line }`, plus `name` for a block and `attribute` for
its attribute. Kinds: `html`, `unknownBlock`, `blockForm`, `blockAttribute`, `image`. Writes take bodies of up to 640
KB, refused before they are read unless they come through the staff app from someone signed in.

A **content summary**, as the list shows one:

```json
{
  "id": "…",
  "kind": "page",
  "path": "/pausa",
  "title": "¿Por qué pausar la IA avanzada?",
  "savedAt": "2026-12-07T10:00:00+01:00",
  "savedBy": "Persona de ejemplo",
  "published": true,
  "publishedIsDraft": false,
  "publishedAt": "2026-12-06T18:00:00+01:00",
  "publishAt": null
}
```

| Route                                                                                   | What                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/content`                                                                      | Every page and article, the latest saved first: `{ items: summary[] }`. `title` and `description` are the latest revision's, and `publishedIsDraft` whether the site shows that one                                                                                                                                                                                   |
| `POST /api/content` `{ kind, path, title, description?, body, happenedOn?, byline? }`   | A page or article at `path` (lower case segments, single hyphens), with its first revision: `201 { id, revisionId }`; `409 taken` (`content_items_path_key`) if the address is someone else's; `400 invalid` (`field: happenedOn`) for a day in the future. Blank optional text is none                                                                               |
| `GET /api/content/:id`                                                                  | One item: `{ id, kind, path, createdAt, publishedRevisionId, publishedAt, scheduledRevisionId, publishAt, draft, revisions }`, `draft` the latest revision in full (`{ id, title, description, body, happenedOn, byline, savedAt, savedBy, byAssistant }`), `revisions` every one the latest first (`{ id, title, savedAt, savedBy, byAssistant, shown, scheduled }`) |
| `POST /api/content/:id/revisions` `{ title, description?, body, happenedOn?, byline? }` | Saves a revision, which becomes the draft: `201 { revisionId }`; `404` if there's no such item                                                                                                                                                                                                                                                                        |
| `GET /api/content/:id/revisions/:revisionId`                                            | One revision in full; `404` if it isn't the item's                                                                                                                                                                                                                                                                                                                    |
| `POST /api/content/:id/publish` `{ revisionId }`                                        | Publicación (C2): the site shows that revision of the item, its draft or an earlier one: `204`; `403` for anyone else; `404` if the revision isn't the item's                                                                                                                                                                                                         |
| `POST /api/content/:id/withdraw`                                                        | Publicación (C2): the site stops showing the item, and what was scheduled for it is dropped: `204`, also when nothing was shown; `404` if there's no such item                                                                                                                                                                                                        |
| `POST /api/content/:id/move` `{ path }`                                                 | Publicación (C3c): the item moves to `path`, and its old address, and whatever redirected there, redirects to it: `200 { path }`; `409 taken` (`content_items_path_key`) if a page is there; `404` if there's no such item. Moving it where it is changes nothing                                                                                                     |
| `GET /api/redirects`                                                                    | Every redirect, by the address it starts from: `{ redirects: [{ id, from, to, createdAt }] }`                                                                                                                                                                                                                                                                         |
| `POST /api/redirects` `{ from, to }`                                                    | Publicación (C3c): `201 { id }`; `409 pageThere` if a page is at `from`, `409 noPage` if none is at `to`, `409 taken` (`redirects_from_path_key`) if `from` redirects already                                                                                                                                                                                         |
| `DELETE /api/redirects/:id`                                                             | Publicación (C3c): `204`; `404` if there's no such redirect                                                                                                                                                                                                                                                                                                           |
| `GET /api/navigation`                                                                   | The site's menu, footer and icons (content spec §3b): `{ draft, publishedAt, revisions }`, `draft` the latest version in full (`{ id, document, savedAt, savedBy }`) or null, `revisions` every one the latest first (`{ id, savedAt, savedBy, shown }`)                                                                                                              |
| `POST /api/navigation/revisions` `{ document }`                                         | Saves a version, which becomes the draft: `201 { revisionId }`; `400 invalidNavigation` with `problems` (`{ at, kind }`), or `400 noPage` with the ids that aren't a page's                                                                                                                                                                                           |
| `GET /api/navigation/revisions/:id`                                                     | One version in full; `404`                                                                                                                                                                                                                                                                                                                                            |
| `POST /api/navigation/publish` `{ revisionId }`                                         | Publicación: the site shows that version: `204`; `404`                                                                                                                                                                                                                                                                                                                |
| `GET /api/home`                                                                         | The site's home page (content spec §3c): `{ draft, publishedAt, revisions }`, as the navigation's                                                                                                                                                                                                                                                                     |
| `POST /api/home/revisions` `{ document }`                                               | Saves a version, which becomes the draft: `201 { revisionId }`; `400 invalidHome` with `problems` (`{ at, kind }`), `400 noPage` or `400 noFeed` with the ids that aren't one's                                                                                                                                                                                       |
| `GET /api/home/revisions/:id`                                                           | One version in full; `404`                                                                                                                                                                                                                                                                                                                                            |
| `POST /api/home/publish` `{ revisionId }`                                               | Publicación: the site shows that version: `204`; `404`                                                                                                                                                                                                                                                                                                                |
| `GET /api/feeds`                                                                        | What the home page's news and events come from: `{ feeds: [{ id, kind, name, url, readAt, succeededAt, problem, items }] }`, each item with `hidden` and its picture's version, the latest first                                                                                                                                                                      |
| `POST /api/feeds/find` `{ address }`                                                    | Publicación: what there is to read at an address: `{ feeds: [{ kind, name, url, sourceUrl, count, latest }] }`; `422 feed` with `problem` (`address`, `unreachable`, `notThere`, `tooBig`, `notAFeed`, `empty`). Writes nothing                                                                                                                                       |
| `POST /api/feeds` `{ kind, name, url, sourceUrl }`                                      | Publicación: adds one, once it can be read, with what it has: `201 { id }`; `409 feedThere`; `422 feed` as above. One taken off before comes back                                                                                                                                                                                                                     |
| `PATCH /api/feeds/:id` `{ name }` · `DELETE /api/feeds/:id`                             | Publicación: what a visitor reads over its things, up to 40 letters; takes it off the site: `204`; `404`                                                                                                                                                                                                                                                              |
| `POST /api/feeds/:id/read`                                                              | Publicación: reads it now: `{ problem }`, null when it went well; `404`                                                                                                                                                                                                                                                                                               |
| `POST /api/feeds/items/:id/hide` · `…/show`                                             | Publicación: keeps a thing off the site however many times its feed is read, or lets it back: `204`; `404`                                                                                                                                                                                                                                                            |
| `GET /api/feeds/items/:id/picture/:version`                                             | A thing's picture, for these screens: WebP, kept by the browser for good; `404` if it's another by now                                                                                                                                                                                                                                                                |
| `GET /api/notices`                                                                      | Every notice, the last to start first: `{ notices: [{ id, text, pageId, url, startsAt, endsAt, state, savedAt, savedBy }] }`, `state` one of `toCome`, `shown`, `hidden` (another started later) and `ended`                                                                                                                                                          |
| `POST /api/notices` `{ text, pageId?, url?, startsAt, endsAt? }`                        | Publicación: `201 { id }`; `400 invalid` (`field: url`) with two links, (`field: endsAt`) if it ends before it starts                                                                                                                                                                                                                                                 |
| `PUT /api/notices/:id`                                                                  | Publicación: the same body in its place: `204`; `404`                                                                                                                                                                                                                                                                                                                 |
| `POST /api/notices/:id/end`                                                             | Publicación: off the site now, or never on it if it hadn't started: `204`; `404` if there's none or it ended                                                                                                                                                                                                                                                          |

### The writing assistant (ADR-0008)

Someone's own keys for the program that helps them write the pages, in Ajustes, and that program's way in.

| Route                                  | Does                                                                                                                                                                                                                                                                                                           |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/assistant/keys`              | My keys, the newest first, never the keys themselves: `{ keys: [{ id, name, createdAt, expiresAt, expired, lastUsedAt }] }`                                                                                                                                                                                    |
| `POST /api/assistant/keys` `{ name }`  | Redacción and Publicación, with a recent second factor (PLAN D23): a key for 90 days, shown this once: `201 { id, key, expiresAt }`; `409 tooManyKeys` past five                                                                                                                                               |
| `DELETE /api/assistant/keys/:id`       | Revokes one of mine at once: `204`; `404` if it isn't mine                                                                                                                                                                                                                                                     |
| `POST /api/mcp` (an assistant, by key) | The Model Context Protocol, without sessions, with `Authorization: Bearer <key>`: the tools `list_pages`, `read_page` and `save_draft`. `401` (`WWW-Authenticate: Bearer`) without a good key; `403` with an `Origin`, a browser's; `405` for `GET` and `DELETE`; `429` past 240 requests a minute per address |

What a tool refuses (a body with problems, a newer draft, a signed page) is its answer, in words the assistant can act
on, and never the database's.

### The site's routes (C3b)

The site reaches the API inside the cluster only, never through the gateway, on the API's site port (`SITE_PORT`,
3004), which serves these routes and nothing else (ADR-0002 §7). Every call carries the shared secret in
`X-Backoffice-Site-Token` (compared in constant time), or the routes answer `404` as if they weren't there; without
`SITE_TOKEN` they answer `503`. They run as `pauseai_backoffice_public` and answer `Cache-Control: no-store`: the site
does the caching. A query that isn't the site's form (an address, a kind, a field it never sends) is `400 invalid`.

| Route                             | Does                                                                                                                                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /site/content?path=/pausa`   | The page or article published at that address: `{ kind, path, title, description, body, happenedOn, byline, publishedAt }`; `404` when nothing is published there                                             |
| `GET /site/index?kind=article`    | Everything published of a kind, the latest first (an article by its day, a page by when it was published), without bodies: `{ items: [{ kind, path, title, description, happenedOn, byline, publishedAt }] }` |
| `GET /site/redirects`             | Every redirect: `{ redirects: [{ from, to }] }`                                                                                                                                                               |
| `GET /site/navigation`            | The published menu, footer and icons, each page by its address and none that isn't published: `{ navigation }`, null before the first                                                                         |
| `GET /site/home`                  | The published home page, each page by its address, and what its feeds have to show: `{ home: { blocks, feeds } }`, null before the first                                                                      |
| `GET /site/pictures/:id/:version` | A feed's thing's picture, WebP; `404` once it's hidden, its feed is taken off or it's another                                                                                                                 |
| `GET /site/notice`                | The notice of the moment: `{ notice: { id, text, href } }`, null when there's none                                                                                                                            |

**Refreshing.** When what the site shows changes, the API posts `{ tags: [...] }` to the site's refresh route
(`SITE_REFRESH_URL`, inside the cluster) with the same secret in the same header, once the change is committed. Nothing
waits for the answer: a refusal or an unreachable site is reported to error tracking, and the site's own cache lifetime
puts it right later. The tags, from `@backoffice/domain/site`: `content:<path>` for the page at an address,
`index:<kind>` for a kind's index, `redirects`. Publishing and withdrawing send the item's `content:` and `index:`
tags; moving a page and changing redirects (C3c) send theirs.

## M8: emails to members

Correos' routes, admins alone (D27), and a person's answer to email, are in the
[member emails spec §8](member-emails.md#8-staff-api): `/api/mailings` (drafts, who an email would reach, a test, the
press with the second factor of the last 12 hours, "Detener", recipients by name); `POST /api/people/:id/email-answer`
for admins and onboarding; `GET /api/people` gains `arrivedFrom`, `arrivedTo`, `includeUnknownArrival` and
`email=refused|none`; `GET /api/people/:id` gains `person.emailAnswer`; `PATCH /api/settings` takes `mailingReplyTo`;
`GET /api/mailings/from` says who the admin's emails come from (`{ from, community }`, PLAN R103). A person's export
lists the emails meant for them (`emails`). The forms app's port gains `POST /public/unsubscribe { token }`, the link
at the end of each email, as the public role (member emails spec §7).

# Outreach

- **Status:** Drafted from the specification (v3); reviewed by Dani before M3 starts.
- **Relates to:** [BRIEF](../BRIEF.md) G4; [data model](data-model.md); the `outreach` repo's
  `docs/PLAYBOOK.md`

A shared pipeline for organisations and relevant people: who to contact, how, who owns them, and where each
relationship stands. Kept small on purpose (PLAN R101): the outreach repo's format brought fields nobody used here.

## 1. Concepts

- **Organisation:** a party, union, NGO, university, media outlet, company or public body, in the directory
  (Organizaciones). It has a type, territory (state, autonomous community or province) and website.
- **Contact:** a person we want a relationship with, an organisation's inbox, or a person at an organisation; never
  nobody (PLAN R99). A contact has an organisation **from the directory** (or none), a person's name, a role, any
  number of **emails, phones, webs and social profiles** (ten of each at most), an owner, a **stage** and who sees it.
  Nothing else: no listing name of its own, no greeting treatment, no territory, sector, level, tags, reason or
  sources. In the form, an organisation the directory lacks is added there and then ("Otra…").
- **Emails, phones, webs and profiles:** each list in the order given, blanks and repeats out. An email is kept in
  lower case; a phone in its international form (+34…); a web starts with `http://` or `https://`. A letter goes to
  the first email, the others in copy; WhatsApp opens the first phone. A profile on a social network is kept as its
  address ([onboarding §1](onboarding.md), PLAN R123): the form takes who they are there and which network it is, or a
  link, which says it by itself; their page shows the name, which opens it. Contactos finds someone by a profile's
  link or by how their user name starts.
- **Campaign:** a goal, a language, a sender, **one letter** (a template with its sources) and a list of
  **targets** (contact × campaign).
- **Timeline:** the same append-only pattern as onboarding. Contacts and organisations both have one (PLAN M5,
  step 6): notes, each with the day the conversation it tells happened if not the day it was written (never one to
  come), shown next to who wrote it and when, so extracts from past conversations can be kept. Ordered by that day.

## 2. Stages

**Relationship (per contact):** Por contactar (`to_contact`) → Contactado (`contacted`) → En conversación
(`engaged`: replied or met) → Aliado (`ally`), or Ha dicho que no (`declined`). Writing to someone makes them
Contactado; a reply or a meeting, En conversación; neither ever moves them back.

**Target (per contact in a campaign):** `pending` → `ready` (rendered, reviewed) → `sent` → `replied` → `meeting`;
or `declined`, `bounced`, `no_response`. Each target has an owner, a priority (1 goes first; none sorts last), a
next action and its dates. A target starts in the queue (`pending`, `ready` or `skip`, nothing dated), for everyone,
admins too. Once someone wrote to it, it never goes back to the queue.

## 3. Sending: a person always sends

The outreach repo's rule carries over: **nothing in this app sends outreach mail.**

- The app renders each email from the campaign's letter and the contact. It **fails** on an unresolved merge field
  (`{{saludo}}`, `{{org}}`, `{{role}}`, `{{firma}}` are the only ones) or a campaign without a letter.
- **"Siguiente"** gives the owner the next target in the queue: a `mailto:` link, copy buttons for recipient,
  subject and body, or a `wa.me` link where WhatsApp is the right channel. Then it asks whether it went out. "Sí"
  logs `sent` with the date. A contact whose data was erased is never offered, nor written to.
- Greetings are neutral: "Estimado/a" and the name, or "Estimadas compañeras y compañeros de" the organisation when
  there is no person.
- Every figure the letter cites needs its source, listed with the letter for the sender to check.

Sending through the mail server from the app is a later decision (D8 in [PLAN](../PLAN.md#open-decisions)).

## 4. No importer

The outreach repo's campaigns are not imported (PLAN R101): there was no outreach data in the app yet, and the
repo's format is what made contacts complicated. A campaign starts in the app; the repo stays as the archive of the
ones run from it.

## 5. Views

Campañas (list and per-campaign board by target status), Contactos (directory with filters by organisation type,
relationship, owner and who sees it, the search shown and the rest under "Más filtros", as Personas'),
Organizaciones, the campaign's letter (with a rendered preview per contact), and the Siguiente queue. A contact's
relationship is a pill in a stage colour with its icon and word, as the onboarding's stages are (PLAN R67).

## 6. Private records: "Solo yo" (PLAN M5, step 6)

Someone may keep their own contacts and organisations, and notes, for themselves: a journalist they know, a
councillor they met. Each contact, organisation and note is the team's ("Equipo", the default, what all were before)
or private to whoever made it ("Solo yo", said as "Solo tú lo ves", never by colour alone).

- **Nobody else sees a private record**, other outreach staff nor admins: the database's policies say so
  ([ADR-0002](../adr/0002-authorization-and-data-protection.md)). Lists count only what the reader sees.
- **What is written on a private record is as private as it** (its timeline, its notes); a private note may sit on
  a team record, for its writer alone.
- **Only from private to the team.** Sharing a contact or an organisation makes it the team's for good, and the
  contact's timeline says it was shared. What was written while it was private stays private, unless whoever shares
  ticks "Compartir también mis notas" (unticked to start; PLAN R52): then its notes and events go to the team too.
  A team contact belongs to a team organisation, or none: a private one is shared first.
- **Sharing a contact the team already has**: when a team contact shares an email, a phone or a profile, its page
  offers to merge into it. The team's keeps its details and takes the ones it lacks (an organisation only if it is the
  team's), its emails, phones, webs and profiles first and the private one's after, the private timeline moves over
  (still private, unless "Compartir también mis notas" is ticked), and the private contact goes.
- **Duplicates:** a private contact never blocks, matches or reveals anyone else's: there is no check across them.
- **Campaigns write to team contacts only**: picking targets offers only the team's, and the database refuses one
  that isn't.
- **Someone leaves:** while their account is deactivated, their private records wait, seen by nobody; Equipo tells
  an admin how many (never what), and the admin chooses who inherits them: someone active in outreach, or an admin.
- **Rights requests** still reach private records: in Contactos, an admin finds the person's contacts by an exact
  email, phone or name, private ones too, and downloads or erases them.

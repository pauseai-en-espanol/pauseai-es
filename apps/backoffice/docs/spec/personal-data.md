# Personal data

- **Status:** Drafted from the specification (v3). Legal and privacy calls (D9, D12, the privacy notice) are
  Dani's, for the association. D9 and D12 are decided.
- **Relates to:** [BRIEF](../BRIEF.md) G5 and §5; [ADR-0002](../adr/0002-authorization-and-data-protection.md);
  [ADR-0004](../adr/0004-telegram-bot.md); [ADR-0005](../adr/0005-airtable-intake.md);
  [data model](data-model.md)

**These are design constraints, not legal advice. Dani decides for the association.**

## 1. Applicable law

The GDPR, which applies directly in Spain, plus Spain's own Ley Orgánica 3/2018 (LOPDGDD). The supervisory
authority is the AEPD.

## 2. Controller

Asociación Pausemos La IA. The app goes in its record of processing activities (GDPR art. 30).

## 3. Legal basis

- Membership of an organisation with a political aim can reveal political opinions, which GDPR art. 9 treats as
  special-category data.
- Art. 9(2)(d) lets such a non-profit process its members' and regular contacts' data, with safeguards, provided
  the data isn't disclosed outside it without consent.
- LOPDGDD art. 9.1 adds that consent alone doesn't lift the ban when the main purpose is identifying ideology, so
  the basis is the association's own activity with its members, not consent. **LOPDGDD art. 9.1 is cited from
  memory: check the wording in the BOE before relying on it.**
- **So: nothing leaves the association without consent**, and access is least-privilege
  ([ADR-0002](../adr/0002-authorization-and-data-protection.md)).

## 4. Minors

Under 14, consent must come from a parent or guardian (LOPDGDD art. 7). The census asks the person to confirm
they are 14 or older, doesn't accept them otherwise, and says to talk to the team
([onboarding §7.2](onboarding.md#72-the-form-m2)). Source:
[AEPD FAQ](https://www.aepd.es/preguntas-frecuentes/10-menores-y-educacion/FAQ-1001-cual-es-la-edad-para-que-los-menores-puedan-prestar-consentimiento-para-tratar-sus-datos-personales).

## 5. Global's data

Global's privacy notice says signups may be shared with the national chapter (`pauseai-website`,
`src/posts/privacy.md`). Global emails the chapter each signup of someone who agreed to be connected with it, and
someone on the team adds them ([onboarding §5.1](onboarding.md#51-globals-join-form)). What an Airtable view brought
until 2026-12 was only the fields we map ([ADR-0005](../adr/0005-airtable-intake.md), withdrawn); its link, a
credential, is no longer kept anywhere.

## 6. Telegram carries some personal data

A name and a phone number typed into the bot pass through Telegram's servers. The bot deletes those messages
once saved, never repeats contact details, and posts none in the team group
([ADR-0004](../adr/0004-telegram-bot.md)). Dani accepted this use (D12, 2026-10-16).

## 7. Minimisation

- No fields beyond the census list ([onboarding §7.2](onboarding.md#72-the-form-m2)).
- **Where someone is from** (PLAN R74) is a place, a country and a province or region, optional, asked only as "De
  dónde eres", and never a nationality: it can hint at one, so nothing depends on it and nobody is asked twice.
- The UI asks staff not to record health, ideology or other sensitive details in notes, nor in a person's one-line
  internal summary (PLAN M5, step 4), which stays in the staff app and its admins' CSV export: never sent to
  Telegram, in the person's export, cleared by erasure.
- A team member's account may be linked to their own person record (PLAN M5, step 5). The link grants nothing, and
  erasure removes it.
- Columns holding personal data are marked as such in the database and never copied into the audit log
  ([data model §2](data-model.md#2-conventions)).
- **The WhatsApp group's history** (PLAN R56) is converted on the laptop of the admin who exported it: what reaches
  the backoffice is who was in the group, between which days, and the name, number or email the exporter's contacts
  have for them; none of the chat's messages. The command prints counts only, refuses the repository, and the runbook
  ends with deleting the files. People who left come in too, as Baja (D16, Dani's call), so nobody greets them as
  new and the counts of who came and went are honest.

## 8. Notice and rights

- **Privacy notice** linked from the census form; consent recorded with its date and wording version.
- **Rights:** admins can export a person's data (JSON) and erase a person. Erasure anonymises: it removes
  identities, profile and note bodies, and keeps stage counts for statistics. Both actions are audited.
- **Social profiles** (PLAN R123) are contact details like the rest: seen by whoever sees a phone, in the export, gone
  with the erasure, never on a list, in the log or in the bot. The team notes them; the census form doesn't ask, and
  its notice would have to say so first. Someone's profile may show what they think: it is kept to reach them, and
  nothing on it is read or copied by the app.

## 8a. Outreach contacts (M3)

Outreach holds people who aren't members: politicians, journalists, academics, people at organisations. What is
kept is professional (role, organisation, work addresses, phones, webs and social profiles, or the organisation's inbox)
and mostly public; their basis would be the association's legitimate interest (art. 6(1)(f)), not art. 9.
**That basis, and whether to tell them where their details came from (art. 14) in the first letter, are Dani's
calls**: the assessment and the notice's paragraph are drafted in
[outreach-legitimate-interest.md](../legal/outreach-legitimate-interest.md) (draft, Dani's to approve). Notes on
contacts and organisations, past conversations included, are the same processing whatever tool keeps them (Dani,
2026-10-17: building PLAN M5 step 6 doesn't wait on it). Meanwhile the app:

- keeps their contact details off every list (only their own page shows them), and out of the audit log;
- lets someone keep a contact, an organisation or a note for themselves ("Solo yo", [outreach §6](outreach.md)):
  nobody else in the app sees it, admins neither, yet a rights request still reaches it, through an admin's search
  by an exact email, phone or name, which finds private contacts too, and their download (recorded as an export) or
  erasure; a departed member's go to whoever an admin chooses in outreach;
- greets them neutrally ("Estimado/a" and their name), never inferring how they are addressed from a name;
- lets an admin erase one (`private.anonymise_contact`): name, role, emails, phones, webs, profiles, notes and timeline
  words go, the organisation and the campaign rows stay for the counts, and no queue offers them again (an objection under
  art. 21 ends there too);
- sends nothing itself: every letter goes from a person's own mail client.

## 8b. Emails to members (M8)

Decided in [ADR-0007](../adr/0007-emails-to-members.md), specified in [member emails](member-emails.md). The basis
is §3's: the association writing to its own people about its own activity. What it keeps: which emails each person
was sent and when, and their latest answer to email (the census's, or an unsubscribe), all personal data, in their
export and removed by erasure. No address is copied: each recipient's row names the identity it went to. Nothing is
tracked: no opens, no clicks. Whoever carries the emails beyond the association's own servers is a processor the
privacy notice names (§10); that, and whether those who never answered the census get them, are Dani's to settle
before the first email.

## 9. Retention (D9)

Decided (Dani, 2026-10-16): **no automatic erasure.** A person's data stays until an admin erases it
(`private.anonymise_person`), on their request (art. 17) or when the association decides. The privacy notice has to
say how long data is kept, or the criteria for it (art. 13.2.a): that wording is the association's.

## 9a. Accounting records (M6)

The books ([ADR-0006](../adr/0006-accounting.md)) hold who money came from or went to (names, and optionally a
tax ID and an IBAN) and receipts that may name people. The association has to keep them: accounts and their
supporting documents for at least as long as tax law can review them (four years, Ley General Tributaria art. 66),
and six as the usual practice (Código de Comercio art. 30), which the association's notice should say. So:

- Erasing a person (`private.anonymise_person`) never reaches the books: they are a separate record, never linked to
  `app.people`, and erasure's art. 17(3)(b) exception covers what a legal obligation requires to keep.
- A request to access one's data covers counterparties and receipts too; admins can read them.
- Once a closed year is past the retention the association sets, an admin may anonymise its counterparties (a
  definer function, added with the first year that gets there).
- As built (M6): personal data are counterparties' names, tax IDs, provinces and IBANs, an entry's concept (which
  may name whoever was paid or reimbursed), what a receipt's uploader called it, and what the bank wrote of each
  imported movement (its concept and references, which name whoever paid or was paid), all commented so the audit
  log never copies them. A statement file itself is never kept: only its lines, and the file's SHA-256. A receipt's
  bytes are encrypted on the API's volume with `RECEIPTS_KEY`; a file left without a row is set aside there, still
  encrypted, until a person deletes it ([receipts runbook](../runbooks/receipts.md)). A draft's receipt removed by
  tesorería is deleted at once.

## 9b. The site's content (M7)

The site's articles may name who wrote them (`content_revisions.byline`, [content spec](content.md) §3): optional, and
only with that person's agreement (pauseai-es PLAN D11). It is personal data, commented so the audit log never copies
it, and public once published: the site reads it only from the revision it shows (ADR-0002 §7), so it's served no
longer once the page is withdrawn or another revision published. Revisions are append-only, so removing a byline is
publishing a revision without it; erasing it from the older revisions too needs a definer function using `app.redact`,
added when first asked for. The home page's quotes name who said them, in public already, in each of its versions; its
feeds bring a title, an address, a date and a picture, never an author or the people a calendar names (§3c there), and
what a picture's file carried, where it was taken for one, isn't kept. A picture may say whose it is, and where to find
them (`content_images.credit`, `credit_url`), as they ask to be named: public with it, never in the audit log, and gone
from the site as soon as it's taken out in Imágenes. Nothing is recorded about the people in an image
(C-Q3): their agreement is the team's to get, as for any photo.

## 10. Processors

Everything else runs on our own cluster, in the EU. No third-party analytics in the staff app. Sending personal data
to an LLM is a separate decision, not taken (D10); «Traducir con IA» sends only the site's texts
([ADR-0009](../adr/0009-translating-with-claude.md)). The writing assistant
([ADR-0008](../adr/0008-writing-assistant.md)) is not that: the database gives it the site's pages, doubts, home page
and menu, written to be public, without their bylines, and nothing about anyone. Its provider is whichever its person
chose. The pictures it adds are files its person gave it, which that provider may see; the backoffice gives it none
back.

## 11. Backups

Dani handles them in the gitops repository, separately from this plan. Until they run, the census
answers exist only in this database.

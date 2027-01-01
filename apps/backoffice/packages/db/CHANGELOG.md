# @backoffice/db

## 0.21.1

### Patch Changes

- af59158: Dependencies bump

## 0.21.0

### Minor Changes

- 1b33d73: Everything on the site is a page. Each section chooses whether its pages are seen as cards or as questions, and any page
  may have a theme of its section, a short answer, how it's usually said, sources and search words.
- 480c15a: The site has a search, in its header and on a page of its own, in every language, and a sitemap for search engines. Each
  page says whether they find it.

## 0.20.0

### Minor Changes

- e6d4915: The menu, the footer, the home page, the notices, the themes and what is seen in the pictures can be translated too, each
  language in a screen of its own, and the site says them in it

## 0.19.0

### Minor Changes

- c35ce77: A page or a doubt can be translated to Catalan, Galician or Basque, beside its text in Spanish, and is said to be behind
  when that changes
- 24d99c0: The site can be read in Catalan, Galician and Basque, each once it's turned on in the backoffice: what is translated at
  its own address, and what isn't in Spanish, saying so

## 0.18.0

### Minor Changes

- 8a7fea3: A page has a cover, chosen in its editor and seen there as it will be: it's on the cards that lead to the page and on
  the one shown when its link is shared, and a section is shared with those of its pages.

## 0.17.0

### Minor Changes

- ddb6d7d: The site's links to other sites are looked at each night, and Páginas says which lead nowhere any more, with where they
  are; under a page's text too. The job is off until the chart's `links.enabled`.

## 0.16.0

### Minor Changes

- 6eaac1a: Volunteers and contacts have their profiles on social networks (onboarding spec §1, outreach spec §1, PLAN R123).
  Contacto's one field takes them too: a link says its network by itself, and a user name alone is asked about. A contact
  has as many as needed beside its emails, phones and webs. Each shows its network and opens, the searches find people by
  them, and they're erased and exported with everything else.

## 0.15.0

### Minor Changes

- 526cfc0: A picture says whose it is, with a link if there's one, and the site shows it wherever the picture is: under a page's,
  on the home page's photos, beside a quote's face (content spec §3). It's written once, in Imágenes or as it's uploaded,
  and the writing assistant brings it with those it adds. The home page's photos no longer have a field of their own for it.

### Patch Changes

- c1cb028: Two entries posted at the same moment in Cuentas no longer stop each other, which refused one of them.

## 0.14.0

### Minor Changes

- 42ca919: The writing assistant adds pictures to the site's library and puts them in its drafts (ADR-0008): `add_image` answers
  with an address that takes one file, once and within ten minutes. Imágenes says which ones an assistant added.

## 0.13.0

### Minor Changes

- 7bb9aac: A doubt is a kind of content, not a section of the backoffice: something new is a page or a doubt, and a page that
  shows doubts has them, by its own themes, where it's edited. The themes can be added, renamed, ordered and removed
  there, on the site at once, and more than one page may have its own. Each page also says whether its description is
  under its title or only for search engines and social networks. A change is no longer lost on the site when someone
  was visiting the page at that moment.

## 0.12.0

### Minor Changes

- 65a0e87: The site has pictures. In the backoffice, Imágenes keeps them: several uploaded at once, each with what is seen in it,
  drawn anew without what the file carried, with where each one is, and deleted once nothing has it. «Poner una imagen»
  puts one in a page or a doubt, with its caption, and the home page's quotes and outlets may have a portrait and a logo.
  Changes to them are seen in Cambios, and the writing assistant can put in its drafts the ones there are. They need a
  volume of their own in the deployment; without it, everything else works as before.

## 0.11.0

### Minor Changes

- f5eb576: The doubts (PLAN R114): what people usually say against a pause, each a question with a short answer, its sources and,
  when there is one, a long answer, written and published in Dudas like a page. The site has them all in the page with the
  new block `::dudas`, by theme, by a search or one at random, and each at its own address. A writing assistant drafts them
  with a tool of its own, `save_doubt`. The page of counterarguments moves to `/dudas`.
- a45dc93: The site's home page is written in the backoffice, block by block (PLAN R113): Portada edits it on the site's own
  drawing, with its versions, and Publicación publishes it. Its news and events come on their own from the feeds in
  Fuentes: YouTube's videos and Shorts, a Substack, a Luma calendar or any site's RSS, read every half hour once the
  deployment turns the job on. Each block says how many it shows, in how many columns and in what order, as a carousel, a
  grid or a list. The pictures are the backoffice's own copies, so a visitor's browser asks nothing of where they are from.

## 0.10.1

### Patch Changes

- 0f262ee: Dependencies bump
- 1cdd1fd: Dependencies bump

## 0.10.0

### Minor Changes

- 1bdc123: Emails to members come from whoever presses send, through the association (PLAN R103): "Ana Ejemplo vía PauseAI
  España", the association's name from the deployment (MAILING_FROM_NAME, the chart's `mailings.fromName`), and their
  end names the association alone. Ajustes keeps "Responder a" only; Correos says who an email will come from. Nobody
  changes someone else's display name, an admin neither: each person their own.

## 0.9.0

### Minor Changes

- d7fb826: Contacts and campaigns, simpler (PLAN R101): a contact is an organisation from the directory (or one added to it
  from the form, "Otra…"), a person, a role, any number of emails, phones and webs, an owner, a stage and who sees it.
  The listing's own organisation name, treatment and greeting name, territory, scope, sector, level A/B, evidence
  paragraph, tags, reason and sources, "por revisar", "en pausa" and the notes field are gone, from the form and the
  database. Stages are five: Por contactar, Contactado, En conversación, Aliado, Ha dicho que no. A campaign has one
  letter, with no levels and no evidence paragraphs. The importer from the outreach repo is gone, and with it an
  admin's way to add a target already written to. What there was is carried over where it fits.

### Patch Changes

- 74c27fd: The local and CI demo seed writes contacts and the campaign's letter in their simpler shape (PLAN R101).

## 0.8.2

### Patch Changes

- 2bdfce2: Emails to members, the database (ADR-0007, member emails spec, step E1): drafts and their recipients for admins
  alone; who may get one in one rule (erased, Baja, Descartado, a "no" to email, no email are left out); the press,
  which queues only whom that rule admits; delivery's claim within a daily budget and its close, at most once; the
  unsubscribe link's function for the public role; staff record a person's answer to email at their request; the
  sender's name and Reply-To in Ajustes; erasure forgets which emails went to someone.
- da670e2: Dependencies bump

## 0.8.1

### Patch Changes

- ca8dba3: A contact needn't be at an organisation (PLAN R99): it is a person, an organisation's inbox, or a person at one, never
  neither. The listing's organisation is optional in the database, the API and the contact's form, which fills it in
  with the directory's organisation when the contact is linked to one. Lists show the organisation only when there is
  one, and Contactos puts those at none last. A letter that names the organisation is refused for someone at none, as
  for any field that doesn't resolve.

## 0.8.0

### Minor Changes

- 949ad2d: The site's content's database (content spec, M7 step C1): Redacción and Publicación roles, which Equipo can grant
  and which see the team; pages and articles at their addresses, every saved version append-only, and what the site
  shows of each, which only Publicación and admins write. Addresses are lower case and unique, an article's day is
  never in the future, a publication shows only its own item's revisions, a schedule is for later, and when a page
  went live is the database's.

## 0.7.4

### Patch Changes

- bbf7548: Dependencies bump

## 0.7.3

### Patch Changes

- 23de1b2: Dependencies bump

## 0.7.2

### Patch Changes

- a351a7f: Dependencies bump

## 0.7.1

### Patch Changes

- 6deb10b: Dependencies bump

## 0.7.0

### Minor Changes

- 2deea03: The bank and the budget in the database (ADR-0006, M6 step 2): statements imported from the bank and their lines,
  each matched to the entry that records it, and a budget per year by income or expense account; tesorería writes,
  admins read, nothing for the bot. A line is imported once and never changes but for its match, which names a posted
  entry that moves its account by its amount; a budget line sits neither above nor below another of its year; nothing
  dated in a closed year changes.

## 0.6.0

### Minor Changes

- 70a43ac: The books' database (ADR-0006, M6 step 1): a Tesorería role, which Equipo can grant; the chart of accounts seeded
  from the small non-profits' plan; counterparties, projects, fiscal years, journal entries and their lines, and
  receipts' rows, which tesorería writes and admins read, with nothing for the bot. Posted entries balance, never
  change, are numbered in their year without gaps and are reversed at most once; closed years refuse writes, and
  closing one posts its closing entry and the next year's opening entry.

## 0.5.3

### Patch Changes

- 9ef388b: Dependencies bump

## 0.5.2

### Patch Changes

- 2829bb3: The WhatsApp group's history comes in through Importar (PLAN R56): `pnpm whatsapp:csv`, run on the laptop that holds
  the group's export, turns it and the exporter's Google Contacts into a CSV with a row per stay in the group. The CSV
  import reads "Entró el" and "Salió el" and Baja, and saves someone known only by a phone, an email or a Discord
  username; the database records each stay once, closes it when a later export says it ended, and never reopens it.
  Joins and leaves go into a person's history on their own day. People who left come in too, as Baja (D16).

## 0.5.1

### Patch Changes

- c875740: Organisations' old notes column is dropped: each one's notes became the first note of its timeline (PLAN R50).

## 0.5.0

### Minor Changes

- 43e95f1: Outreach contacts, organisations and notes can be kept "Solo yo": nobody else sees them, admins neither. Sharing one
  makes it the team's for good, and a contact the team already has (an email or the phone in common) is offered to
  merge into. Campaigns write to team contacts only. In Contactos, admins answer a rights request across private
  contacts too (download or erase); in Equipo, they hand a departed member's private records to someone in outreach,
  seeing how many, never what (PLAN M5, step 6).

## 0.4.0

### Minor Changes

- 5006e55: Admins set Global's Airtable view link in Ajustes, and turn the sync on or off there, instead of a sealed secret in
  gitops (ADR-0005, PLAN R49). The API stores the link encrypted with the deployment's `AIRTABLE_LINK_KEY` (a key sealed
  once by `scripts/seal-airtable-key.sh`, which never reaches the database) and never shows it again: Ajustes says who
  set it and when, and how the last run went. The sync, hourly or on demand, reads it only while it's on; off, or
  without a link, it does nothing. Importar shows the sync as off until an admin turns it on. The chart's
  `airtableSync.sharedViewUrlSecret` is now `airtableSync.linkKeySecret`, and `AIRTABLE_SHARED_VIEW_URL` is no longer
  read. The forms app only changes because the repository's root did.

## 0.3.0

### Minor Changes

- d00c2c0: Mensajes: the onboarding team writes the WhatsApp messages newcomers receive (the welcome and the census link's) in
  the staff app instead of in code. Several per purpose, picked when WhatsApp is opened; `{nombre}`, `{yo}` and
  `{enlace}` as placeholders, anything else refused as it's typed and by the database; a version for someone without a
  name; a preview. Each change is a new version, and the contact attempt and the census link name the message and
  version that went out. The code's own census link message no longer says "onboarding".

### Patch Changes

- a3e2970: Every database connection runs without Postgres's JIT. The planner's estimate for the attention view passes
  `jit_above_cost` with a few hundred people, and compiling the plan took ~0.6 s of a ~0.65 s Hoy (and as much of the
  Onboarding Pipeline), on every load: the query itself runs in ~20 ms.

## 0.2.0

### Minor Changes

- e24160b: Fewer stages, and when and where from (PLAN M5, step 3): Por clasificar folds into Nuevo and En conversación into
  "En contacto"; "Llegó el" on each person (unknown allowed, never in the future), with "Sin asignar" only for arrivals of
  the last 30 days; a day for attempts, notes and stage changes that happened another day; "Llegó por", from a list
  admins edit in Ajustes (the bot says WhatsApp, Global's form itself); a Discord username as a contact detail; the old
  "Llegó por" label on sources is now "Entró por"; the Panel counts arrivals by when and where from.

## 0.1.0

### Minor Changes

- 6d930b7: M2 census schema: skills and areas to help in, edited in settings; a person's options; consents as a history with the
  wording's version; personal links; the census form's two functions for the public role; census answers in the
  Bandeja; erasure by anonymisation.
- 613d8ea: M0 foundations: database roles, staff, invitations, audit log and Better Auth's schema; Spanish messages; error
  tracking's privacy options.
- 1c5bd11: Arrivals without a name (PLAN R37): most bot reports carry only a phone number, so the bot saves a phone or an email
  alone in one step, without asking for a name, and quick-add needs a phone or an email but not a name. Such a person
  shows as "Sin nombre" in the bot, the team group and the staff app, is greeted without a name in WhatsApp, and gets a
  name from a later report, the census, a merge or their page; a name, once known, is never emptied.
- 8b141b4: M1 onboarding schema: people, identities, sources, community presence and the timeline; intake records and one
  matcher for every source; the Bandeja; merging; claiming and leaves; the attention rules; the bot's narrow functions;
  the Airtable sync's one function. Domain: contact normalisation, stages, attention reasons, and reading what the bot is
  told.
- e38e0f2: M3 outreach schema: organisations, contacts (tier, relationship stage, reason and sources, or to review; hold; a
  verified treatment only), campaigns with versioned templates per tier and sourced anchors, targets with the outreach
  CLI's statuses (never made ready or sent while their contact needs review or is held), an append-only timeline, and
  a contact's erasure. The letter renderer ported from the outreach CLI: merge fields that fail rather than blank, the
  neutral greeting, the dash and filler checks, the send order, and a mailto: link.
- f4a9480: The Telegram bot (M1): linking staff accounts from the staff app, the webhook, /alta, /baja, /mios, /libres,
  /buscar, /sincronizar, /ayuda and /cancelar, contact details deleted from the chat once saved, the team group's posts
  and claims, the daily digest and the dialog clean-up jobs, and the owner's telegram-webhook command.

### Patch Changes

- a5b0903: A campaign target starts in the queue: only an admin (the importer) adds one already written to, replied or met.

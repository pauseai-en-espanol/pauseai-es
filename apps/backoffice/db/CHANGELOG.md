# @backoffice/migrations

## 0.36.1

### Patch Changes

- af59158: Dependencies bump

## 0.36.0

### Minor Changes

- 1b33d73: Everything on the site is a page. Each section chooses whether its pages are seen as cards or as questions, and any page
  may have a theme of its section, a short answer, how it's usually said, sources and search words.
- 480c15a: The site has a search, in its header and on a page of its own, in every language, and a sitemap for search engines. Each
  page says whether they find it.

## 0.35.0

### Minor Changes

- dbc3e97: The writing assistant reads the site's pages, doubts and short texts beside their translations, and saves drafts of
  them, marked as translated by AI. A person publishes them.

## 0.34.0

### Minor Changes

- e6d4915: The menu, the footer, the home page, the notices, the themes and what is seen in the pictures can be translated too, each
  language in a screen of its own, and the site says them in it

## 0.33.0

### Minor Changes

- c35ce77: A page or a doubt can be translated to Catalan, Galician or Basque, beside its text in Spanish, and is said to be behind
  when that changes
- 24d99c0: The site can be read in Catalan, Galician and Basque, each once it's turned on in the backoffice: what is translated at
  its own address, and what isn't in Spanish, saying so

## 0.32.0

### Minor Changes

- 4b83134: A writing assistant saves drafts of the home page and the menu too, never published by it; and Portada and Menú y pie
  list what publishing the latest version would change

## 0.31.0

### Minor Changes

- a56055a: Each page and doubt says how it was written and, if it's a translation, how it was translated: chosen in its editor and
  shown under its title, in place of the line some had by hand at their end. What a writing assistant saves never says
  that people wrote it, translated it or read it through.

## 0.30.1

### Patch Changes

- 866b8df: An article dated today is saved, and a year is closed with today's assembly, also in the first hours of the day: both
  took UTC's date instead of Spain's.

## 0.30.0

### Minor Changes

- 8a7fea3: A page has a cover, chosen in its editor and seen there as it will be: it's on the cards that lead to the page and on
  the one shown when its link is shared, and a section is shared with those of its pages.

## 0.29.0

### Minor Changes

- ddb6d7d: The site's links to other sites are looked at each night, and Páginas says which lead nowhere any more, with where they
  are; under a page's text too. The job is off until the chart's `links.enabled`.

## 0.28.0

### Minor Changes

- 6eaac1a: Volunteers and contacts have their profiles on social networks (onboarding spec §1, outreach spec §1, PLAN R123).
  Contacto's one field takes them too: a link says its network by itself, and a user name alone is asked about. A contact
  has as many as needed beside its emails, phones and webs. Each shows its network and opens, the searches find people by
  them, and they're erased and exported with everything else.

## 0.27.0

### Minor Changes

- 526cfc0: A picture says whose it is, with a link if there's one, and the site shows it wherever the picture is: under a page's,
  on the home page's photos, beside a quote's face (content spec §3). It's written once, in Imágenes or as it's uploaded,
  and the writing assistant brings it with those it adds. The home page's photos no longer have a field of their own for it.

### Patch Changes

- c1cb028: Two entries posted at the same moment in Cuentas no longer stop each other, which refused one of them.

## 0.26.0

### Minor Changes

- 42ca919: The writing assistant adds pictures to the site's library and puts them in its drafts (ADR-0008): `add_image` answers
  with an address that takes one file, once and within ten minutes. Imágenes says which ones an assistant added.

## 0.25.0

### Minor Changes

- 7bb9aac: A doubt is a kind of content, not a section of the backoffice: something new is a page or a doubt, and a page that
  shows doubts has them, by its own themes, where it's edited. The themes can be added, renamed, ordered and removed
  there, on the site at once, and more than one page may have its own. Each page also says whether its description is
  under its title or only for search engines and social networks. A change is no longer lost on the site when someone
  was visiting the page at that moment.

## 0.24.0

### Minor Changes

- 65a0e87: The site has pictures. In the backoffice, Imágenes keeps them: several uploaded at once, each with what is seen in it,
  drawn anew without what the file carried, with where each one is, and deleted once nothing has it. «Poner una imagen»
  puts one in a page or a doubt, with its caption, and the home page's quotes and outlets may have a portrait and a logo.
  Changes to them are seen in Cambios, and the writing assistant can put in its drafts the ones there are. They need a
  volume of their own in the deployment; without it, everything else works as before.

## 0.23.0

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

## 0.22.0

### Minor Changes

- 560e45a: The site's pages have their addresses in Spanish (`/propuesta`, `/privacidad`, `/riesgos/noticias-falsas`…), and the
  English ones they came with redirect to them, as do the others the current site redirects to a kept page (PLAN D12). The
  writing assistant is told to propose them in Spanish.

## 0.21.0

### Minor Changes

- 5d2fd7b: Whoever writes the site's pages can connect an AI assistant of their own: with a key made in Ajustes, it lists the
  pages, reads one and saves drafts in their name, through an MCP server at `/api/mcp`. It never publishes, and it
  reaches nothing about anyone (ADR-0008, PLAN R109). A page's versions say which ones an assistant wrote.

## 0.20.0

### Minor Changes

- fa019a3: The Airtable sync's table, with Global's link, and its functions are dropped, and the `ingest` role is granted nothing
  (PLAN R107). The release before this one stopped using them.

### Patch Changes

- 91b957c: The site's menu, footer and channels as they are today become the first published version, so the backoffice shows and
  decides what the site has (PLAN R108).

## 0.19.0

### Minor Changes

- 22c76d2: Web holds everything around the site's pages: the menu, the footer, the channels and the notices, written in the
  backoffice in versions. Its pages are listed by address, and articles are no longer offered.

## 0.18.1

### Patch Changes

- 8744575: Dependencies bump

## 0.18.0

### Minor Changes

- b9712b4: The site's content is for Redacción and Publicación alone: an admin without either no longer reads, writes or publishes
  it, in the database, the API or the pages, so the permissions Equipo offers are the ones that count. `/contenido` tells
  an admin without them where to get one (PLAN R105).

## 0.17.1

### Patch Changes

- 0f262ee: Dependencies bump
- 1cdd1fd: Dependencies bump

## 0.17.0

### Minor Changes

- 1bdc123: Emails to members come from whoever presses send, through the association (PLAN R103): "Ana Ejemplo vía PauseAI
  España", the association's name from the deployment (MAILING_FROM_NAME, the chart's `mailings.fromName`), and their
  end names the association alone. Ajustes keeps "Responder a" only; Correos says who an email will come from. Nobody
  changes someone else's display name, an admin neither: each person their own.

## 0.16.0

### Minor Changes

- d7fb826: Contacts and campaigns, simpler (PLAN R101): a contact is an organisation from the directory (or one added to it
  from the form, "Otra…"), a person, a role, any number of emails, phones and webs, an owner, a stage and who sees it.
  The listing's own organisation name, treatment and greeting name, territory, scope, sector, level A/B, evidence
  paragraph, tags, reason and sources, "por revisar", "en pausa" and the notes field are gone, from the form and the
  database. Stages are five: Por contactar, Contactado, En conversación, Aliado, Ha dicho que no. A campaign has one
  letter, with no levels and no evidence paragraphs. The importer from the outreach repo is gone, and with it an
  admin's way to add a target already written to. What there was is carried over where it fits.

## 0.15.0

### Minor Changes

- 2bdfce2: Emails to members, the database (ADR-0007, member emails spec, step E1): drafts and their recipients for admins
  alone; who may get one in one rule (erased, Baja, Descartado, a "no" to email, no email are left out); the press,
  which queues only whom that rule admits; delivery's claim within a daily budget and its close, at most once; the
  unsubscribe link's function for the public role; staff record a person's answer to email at their request; the
  sender's name and Reply-To in Ajustes; erasure forgets which emails went to someone.

### Patch Changes

- 41a0ab1: Emails to members go out (member emails spec, step E3): right after an admin presses send, and then from an hourly
  CronJob, within the day's budget (`mailings.dailyLimit`, `perRun`, `pauseMs`), each to its person with a link that
  says no for them alone, from a sender of their own when one is set (`mailings.smtpUrlSecret`, `mailings.from`) and
  signed with Ajustes' name and Reply-To. A refusal for good is kept with its code; one for now is tried again, three
  times at most; nothing is sent twice. Each person's history says so.
- da670e2: Dependencies bump

## 0.14.0

### Minor Changes

- ca8dba3: A contact needn't be at an organisation (PLAN R99): it is a person, an organisation's inbox, or a person at one, never
  neither. The listing's organisation is optional in the database, the API and the contact's form, which fills it in
  with the directory's organisation when the contact is linked to one. Lists show the organisation only when there is
  one, and Contactos puts those at none last. A letter that names the organisation is refused for someone at none, as
  for any field that doesn't resolve.
- 08fbaa6: What the site reads (content spec, M7 step C3a): redirects, which moving a page writes, never from a page's address
  and always to one; Publicación and admins move pages and manage redirects, Redacción reads them; and three functions
  for the public role, the site's reads of what is published: a page at an address, a kind's index, the redirects.

## 0.13.0

### Minor Changes

- 949ad2d: The site's content's database (content spec, M7 step C1): Redacción and Publicación roles, which Equipo can grant
  and which see the team; pages and articles at their addresses, every saved version append-only, and what the site
  shows of each, which only Publicación and admins write. Addresses are lower case and unique, an article's day is
  never in the future, a publication shows only its own item's revisions, a schedule is for later, and when a page
  went live is the database's.

## 0.12.5

### Patch Changes

- b8aa4d4: The backoffice moves into pauseai-es (its docs/PLAN.md, phase 2): the first images built there, from the same code in
  its new place.

## 0.12.4

### Patch Changes

- bbf7548: Dependencies bump
- af26b81: db/schema.sql dumped again by Postgres 18.7, the image compose.yaml and CI moved to: CI's check that the dump is up
  to date failed on the dependency update, so neither it nor the Airtable change before it was released.

## 0.12.3

### Patch Changes

- 23de1b2: Dependencies bump

## 0.12.2

### Patch Changes

- a351a7f: Dependencies bump

## 0.12.1

### Patch Changes

- 6deb10b: Dependencies bump

## 0.12.0

### Minor Changes

- 2deea03: The bank and the budget in the database (ADR-0006, M6 step 2): statements imported from the bank and their lines,
  each matched to the entry that records it, and a budget per year by income or expense account; tesorería writes,
  admins read, nothing for the bot. A line is imported once and never changes but for its match, which names a posted
  entry that moves its account by its amount; a budget line sits neither above nor below another of its year; nothing
  dated in a closed year changes.

## 0.11.0

### Minor Changes

- 0b1bce8: The books' API (ADR-0006, M6 step 2): years, the chart, counterparties and projects; Ingreso, Gasto, Traspaso and
  Asiento manual, saved as drafts or posted, with amounts and days written the Spanish way (`1.234,56`, `30/10/2026`);
  Corregir; the journal, the ledger, income and expenses, the balance sheet and a project's report, each exportable as
  CSV. Closing a year and the exports want a second factor of the last 12 hours, and every export is recorded.
- 70a43ac: The books' database (ADR-0006, M6 step 1): a Tesorería role, which Equipo can grant; the chart of accounts seeded
  from the small non-profits' plan; counterparties, projects, fiscal years, journal entries and their lines, and
  receipts' rows, which tesorería writes and admins read, with nothing for the bot. Posted entries balance, never
  change, are numbered in their year without gaps and are reversed at most once; closed years refuse writes, and
  closing one posts its closing entry and the next year's opening entry.

## 0.10.0

### Minor Changes

- 19c2840: Confirming it's you again before the riskiest actions (PLAN D23). Sessions last up to a week now, so erasure, exports,
  the rights lookup, Equipo's changes, what admins change in Ajustes, the audit log and adding a passkey want a code or
  a passkey of the last 12 hours: if it is older, the page goes to "Confirma que eres tú" and comes back once confirmed.
  Five wrong codes there end the session.
- 470a216: Signing in less often (PLAN D22). A session now ends 48 hours after it was last used, and a week after sign-in at the
  latest, instead of 12 hours after sign-in whatever happened. And passkeys, optional: in Ajustes, "Llaves de acceso"
  adds one on this computer or phone (or in a password manager), and Entrar's "Usar una llave de acceso" then signs in
  with it alone, the device checking the fingerprint, face or PIN. The password and the code keep working; the owner's
  reset of a lost authenticator removes the passkeys too.

## 0.9.7

### Patch Changes

- 9ef388b: Dependencies bump

## 0.9.6

### Patch Changes

- 28347af: Where people live, everywhere it's shown (PLAN R81 to R84): the team group's post says "Dónde vive: Baviera, Alemania"
  instead of "Provincia"; the bot's `/search` and `/left` find a phone by 6 or more of its digits, however written, as
  Personas does; Latin America's and the United States' regions are offered as lists in the place pickers and suggested
  in the census form ("cdmx", "Nueva York" find theirs); and the Panel's "Dónde viven" counts people by country, Spain,
  Latin America and the rest of the world, each country leading to its people in Personas.

## 0.9.5

### Patch Changes

- 279ee41: The Bandeja says what's going on (PLAN R78): the menu counts it on every page; each item says why it waits and what
  each answer does; a conflict sits beside its record row by row ("igual", "distinto"), contact details, place and
  dates included, with what using it would change; and a phone, email or Discord already someone else's names whose.
  A record Global's view sends again attaches only what Global changed, so a value corrected by hand isn't proposed back,
  and what differs is kept; the conflicts already waiting with nothing to show are said again or settled.
- 8df7a29: In Mensajes, the version for someone without a name is optional: left empty, the message goes out with {nombre}
  taken out ("Hola, {nombre}:" reads "Hola:"), as the editor shows. Messages may be up to 10,000 characters (PLAN R76).

## 0.9.4

### Patch Changes

- e129c02: Each onboarder writes their own WhatsApp messages in Mensajes ("Solo tú lo ves"), which nobody else sees, admins
  neither; opening WhatsApp offers them first, under "Tuyos", then the team's, under "Del equipo". The team's messages
  are written and changed by admins only now, who pick "Quién lo usa" for a new one; the rest of the team sees them with
  "Es del equipo: lo cambia quien administra." A person's history names someone else's own message as "un mensaje
  propio de quien lo envió" (PLAN R71).
- 0886a95: Where someone lives has a country, and where they're from can be said too ("De dónde es": a country and a province
  or region), for Spain's community, Spaniards abroad, Latin America's and Latin Americans abroad (PLAN R74). In the
  staff app a country is picked by typing part of its name, in Spanish or English, Spain first, then Latin America,
  then the rest of the world; while it's Spain, Spain's provinces are offered the same way, by any of their names, and
  anything else typed is kept. The census form asks the same with the phone's own picker, and its privacy summary lists
  the new data. Cards say "Maite (Baviera, Alemania)", Personas filters by country, the Bandeja compares countries,
  the CSV import reads "País", "País de origen" and "De dónde es", the Airtable sync reads Global's Country, and the
  people export adds "pais". Someone living abroad isn't asked for a province. Everyone already in the backoffice whose
  province is one of Spain's, or who came from Global's view, is set as living in Spain.

## 0.9.3

### Patch Changes

- 1d230ad: Node.js 26.12.1 (images on node:26.12.1-alpine), the October 21 security release.

## 0.9.2

### Patch Changes

- cead178: A contact attempt may be made on Discord: "Discord" in "Por dónde", after "Telegram". In Contacto, only digits are
  read as a phone and the hint says to write a Discord username made of digits with an @ in front; adding a detail the
  person already has says which one ("Esta ficha ya tiene ese teléfono.") instead of "Ya existe algo con esos datos."
- ee905db: Dependencies bump: Node 26.12.0 (images on node:26.12.0-alpine) and pnpm 12.14.0.

## 0.9.1

### Patch Changes

- 4e92c54: A contact attempt may be a video call: "Videollamada" in "Por dónde", after "Teléfono".

## 0.9.0

### Minor Changes

- 7956029: The Bandeja compares a possible duplicate with each candidate, row by row, phones and emails included but for a
  census answer's, with "igual" where they agree; "¿Es otra persona? Búscala" attaches it to whoever is found, not only
  to its candidates (a census answer, still only to its own) (PLAN R60).

## 0.8.1

### Patch Changes

- f9ff6ef: One sign-up day and one way in (PLAN R58, D17): "Llegó el" is "Fecha de alta" and "Llegó por" is "Canal de alta"
  everywhere, and "Entró por" leaves the person's page, the cards, the filters and the Panel, which counts sign-ups by
  channel alone. Whoever had no channel takes it from where they came in (Global's form, or WhatsApp through the bot).
  A person's sign-up is edited in its own card, "Alta y comunidad", which never repeats the day. Importar and
  `pnpm whatsapp:csv` call the group's columns "Entrada al grupo" and "Salida del grupo".

## 0.8.0

### Minor Changes

- 2829bb3: The WhatsApp group's history comes in through Importar (PLAN R56): `pnpm whatsapp:csv`, run on the laptop that holds
  the group's export, turns it and the exporter's Google Contacts into a CSV with a row per stay in the group. The CSV
  import reads "Entró el" and "Salió el" and Baja, and saves someone known only by a phone, an email or a Discord
  username; the database records each stay once, closes it when a later export says it ended, and never reopens it.
  Joins and leaves go into a person's history on their own day. People who left come in too, as Baja (D16).

## 0.7.2

### Patch Changes

- c875740: Organisations' old notes column is dropped: each one's notes became the first note of its timeline (PLAN R50).

## 0.7.1

### Patch Changes

- 6e224b4: Sharing a private contact or organisation, or merging it into the team's contact, offers "Compartir también mis
  notas" (unticked to start): ticked, what was written while it was private goes to the team too.

## 0.7.0

### Minor Changes

- d6f6e86: Organisations have a timeline of notes, as contacts do, and a note on either may say the day the conversation it tells
  happened ("Cuándo fue"), never one to come, shown next to who wrote it and when; timelines go by that day. Each
  organisation's old notes field became its first note (PLAN M5, step 6).
- 43e95f1: Outreach contacts, organisations and notes can be kept "Solo yo": nobody else sees them, admins neither. Sharing one
  makes it the team's for good, and a contact the team already has (an email or the phone in common) is offered to
  merge into. Campaigns write to team contacts only. In Contactos, admins answer a rights request across private
  contacts too (download or erase); in Equipo, they hand a departed member's private records to someone in outreach,
  seeing how many, never what (PLAN M5, step 6).

## 0.6.0

### Minor Changes

- 5006e55: Admins set Global's Airtable view link in Ajustes, and turn the sync on or off there, instead of a sealed secret in
  gitops (ADR-0005, PLAN R49). The API stores the link encrypted with the deployment's `AIRTABLE_LINK_KEY` (a key sealed
  once by `scripts/seal-airtable-key.sh`, which never reaches the database) and never shows it again: Ajustes says who
  set it and when, and how the last run went. The sync, hourly or on demand, reads it only while it's on; off, or
  without a link, it does nothing. Importar shows the sync as off until an admin turns it on. The chart's
  `airtableSync.sharedViewUrlSecret` is now `airtableSync.linkKeySecret`, and `AIRTABLE_SHARED_VIEW_URL` is no longer
  read. The forms app only changes because the repository's root did.

## 0.5.0

### Minor Changes

- 01e38c3: Cards say who someone is (PLAN M5, step 4): the name with the province ("Maite (Madrid)"), a one-line internal
  summary the team writes in the profile (never sent to Telegram), and what is missing in plain words ("Falta: correo ·
  qué quiere hacer"), on Hoy, Personas, the Onboarding Pipeline, the Bandeja, Censo and the person's page.
- d00c2c0: Mensajes: the onboarding team writes the WhatsApp messages newcomers receive (the welcome and the census link's) in
  the staff app instead of in code. Several per purpose, picked when WhatsApp is opened; `{nombre}`, `{yo}` and
  `{enlace}` as placeholders, anything else refused as it's typed and by the database; a version for someone without a
  name; a preview. Each change is a new version, and the contact attempt and the census link name the message and
  version that went out. The code's own census link message no longer says "onboarding".
- a5a8778: Team accounts linked to their person (PLAN M5, step 5): an admin links an account to its own person record, from the
  person's page or from Equipo, where the person sharing the account's email is suggested. The person shows "Equipo",
  and Personas and the Onboarding Pipeline filter by it. The link grants nothing; a deactivated account keeps it
  without the badge, a merge moves it to the survivor, and erasure removes it.

## 0.4.1

### Patch Changes

- c101fca: The API's image no longer carries Next.js, Playwright and Vitest, which better-auth's optional peers brought in from
  the workspace: 892 MB to 435 MB (175 MB to 87 MB compressed), so each release uploads half as much. The other images
  are rebuilt only because the shared lockfile changed; nothing in them changes.

## 0.4.0

### Minor Changes

- fb626ac: The team group hears of arrivals within a window admins set in Ajustes, a week by default: someone who arrived before
  it, or on a day nobody knows, is a member entered after the fact and isn't announced. The instant post (the bot,
  Añadir) now obeys it as the sweep did.

## 0.3.0

### Minor Changes

- e24160b: Fewer stages, and when and where from (PLAN M5, step 3): Por clasificar folds into Nuevo and En conversación into
  "En contacto"; "Llegó el" on each person (unknown allowed, never in the future), with "Sin asignar" only for arrivals of
  the last 30 days; a day for attempts, notes and stage changes that happened another day; "Llegó por", from a list
  admins edit in Ajustes (the bot says WhatsApp, Global's form itself); a Discord username as a contact detail; the old
  "Llegó por" label on sources is now "Entró por"; the Panel counts arrivals by when and where from.

## 0.2.0

### Minor Changes

- 013c8a1: The Telegram bot is the onboarding team's alone (D13): only active staff with the onboarding role can connect it and
  use it, not an admin without that role. The database refuses a link code or a link for anyone else, and unlinks an
  account, dropping its unused codes, when it loses the role or is deactivated; the bot's functions answer the
  onboarding role alone. Ajustes offers "Conectar Telegram" only to onboarding staff and tells everyone else the bot
  is the onboarding team's.

## 0.1.2

### Patch Changes

- 1ebe0b8: The repository is public, so it names nothing of the infrastructure: the charts' examples are fictional, and the
  deploy scripts read the cluster's settings from the gitops checkout. No change in behaviour.

## 0.1.1

### Patch Changes

- 888111c: The images go to the registry's `pauseai-es` project, with PauseAI España's other apps, as `pauseai-es/backoffice-api`,
  `-web`, `-forms` and `-migrations`; the cluster pulls them with that project's robot, in the `pauseai-es-backoffice`
  namespace.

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

- 517fdba: Two generic census answers with the same new email or phone at once no longer fail: the second waits for the first
  and goes to the Bandeja.
- d7ac345: A Telegram link code belongs to the session that made it and goes when that session ends, and only an account with
  its second factor can be linked: a code kept from before a password or authenticator reset no longer links the bot.
- a5b0903: A campaign target starts in the queue: only an admin (the importer) adds one already written to, replied or met.

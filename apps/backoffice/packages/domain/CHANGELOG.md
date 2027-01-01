# @backoffice/domain

## 0.27.1

### Patch Changes

- af59158: Dependencies bump

## 0.27.0

### Minor Changes

- 1b33d73: Everything on the site is a page. Each section chooses whether its pages are seen as cards or as questions, and any page
  may have a theme of its section, a short answer, how it's usually said, sources and search words.
- 480c15a: The site has a search, in its header and on a page of its own, in every language, and a sitemap for search engines. Each
  page says whether they find it.

## 0.26.0

### Minor Changes

- dbc3e97: «Traducir con IA», in a page's or a doubt's translation and in the site's short texts: Claude fills what is to be
  translated, or changes only what changed in Spanish, for a person to read, correct and save. Without the API's key
  there is no button.

## 0.25.0

### Minor Changes

- e6d4915: The menu, the footer, the home page, the notices, the themes and what is seen in the pictures can be translated too, each
  language in a screen of its own, and the site says them in it

## 0.24.0

### Minor Changes

- c35ce77: A page or a doubt can be translated to Catalan, Galician or Basque, beside its text in Spanish, and is said to be behind
  when that changes
- 24d99c0: The site can be read in Catalan, Galician and Basque, each once it's turned on in the backoffice: what is translated at
  its own address, and what isn't in Spanish, saying so

## 0.23.0

### Minor Changes

- b30d175: The home page draws its percentages as people, of ten, and shows faces bigger and logos all as big as each other

## 0.22.0

### Minor Changes

- a56055a: Each page and doubt says how it was written and, if it's a translation, how it was translated: chosen in its editor and
  shown under its title, in place of the line some had by hand at their end. What a writing assistant saves never says
  that people wrote it, translated it or read it through.

## 0.21.0

### Minor Changes

- e090e12: The menu's groups have an arrow, open under their own button and may say what is behind each link, written in Menú y
  pie. The home page's photos begin with a different one on each visit.

## 0.20.0

### Minor Changes

- 8a7fea3: A page has a cover, chosen in its editor and seen there as it will be: it's on the cards that lead to the page and on
  the one shown when its link is shared, and a section is shared with those of its pages.

### Patch Changes

- 8a7fea3: The backoffice says at once that a page is opening, and a page of the site's opens without waiting for its links to be
  looked at.

## 0.19.0

### Minor Changes

- ddb6d7d: The site's links to other sites are looked at each night, and Páginas says which lead nowhere any more, with where they
  are; under a page's text too. The job is off until the chart's `links.enabled`.

## 0.18.0

### Minor Changes

- 05aa121: Scenes: a drawing in layers that moves as the page goes by, as a block of a page's text. Each layer stays, comes in,
  leaves, fades in or is uncovered. It's still and whole for whoever asks for less motion (content spec §4b, PLAN R126).

## 0.17.0

### Minor Changes

- 6eaac1a: Volunteers and contacts have their profiles on social networks (onboarding spec §1, outreach spec §1, PLAN R123).
  Contacto's one field takes them too: a link says its network by itself, and a user name alone is asked about. A contact
  has as many as needed beside its emails, phones and webs. Each shows its network and opens, the searches find people by
  them, and they're erased and exported with everything else.

## 0.16.0

### Minor Changes

- 641cb9e: The home page has a new kind of block, «Fotos de fondo»: up to eight photos behind the blocks chosen, which pass by
  themselves and stop with a button (content spec §3c). In Portada and in Menú y pie, «Publicar» pressed right after a
  save no longer publishes the version before it.
- 526cfc0: A picture says whose it is, with a link if there's one, and the site shows it wherever the picture is: under a page's,
  on the home page's photos, beside a quote's face (content spec §3). It's written once, in Imágenes or as it's uploaded,
  and the writing assistant brings it with those it adds. The home page's photos no longer have a field of their own for it.
- 7a67534: A page of the site has an index of its headings beside its text, «En esta página», which stays in sight as it's read;
  one with a single part, and a doubt's, is in the middle (content spec §4). The backoffice's preview shows it too.

## 0.15.0

### Minor Changes

- 7bb9aac: A doubt is a kind of content, not a section of the backoffice: something new is a page or a doubt, and a page that
  shows doubts has them, by its own themes, where it's edited. The themes can be added, renamed, ordered and removed
  there, on the site at once, and more than one page may have its own. Each page also says whether its description is
  under its title or only for search engines and social networks. A change is no longer lost on the site when someone
  was visiting the page at that moment.

## 0.14.0

### Minor Changes

- b30bc96: Every page of the site is light, as the doubts' already was: its title on the paper and its text on a white sheet, a
  section's as wide as the header. Each heading has an address of its own and is a link to it, so a link may lead to a part
  of a page. In the backoffice, the editor says which links lead nowhere, and which pages link to a heading that is no
  longer there; the writing assistant is told too.

## 0.13.0

### Minor Changes

- 65a0e87: The site has pictures. In the backoffice, Imágenes keeps them: several uploaded at once, each with what is seen in it,
  drawn anew without what the file carried, with where each one is, and deleted once nothing has it. «Poner una imagen»
  puts one in a page or a doubt, with its caption, and the home page's quotes and outlets may have a portrait and a logo.
  Changes to them are seen in Cambios, and the writing assistant can put in its drafts the ones there are. They need a
  volume of their own in the deployment; without it, everything else works as before.

## 0.12.0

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

## 0.11.2

### Patch Changes

- da87c4e: Páginas shows a page as it is on the site, menu and footer around it, on a computer or a phone, and lists what a version
  would change there, word by word (PLAN R112). The site and the staff app draw a page with the same code; the site looks
  the same. The list of pages says each one's description.

## 0.11.1

### Patch Changes

- 0f262ee: Dependencies bump
- 1cdd1fd: Dependencies bump

## 0.11.0

### Minor Changes

- d7fb826: Contacts and campaigns, simpler (PLAN R101): a contact is an organisation from the directory (or one added to it
  from the form, "Otra…"), a person, a role, any number of emails, phones and webs, an owner, a stage and who sees it.
  The listing's own organisation name, treatment and greeting name, territory, scope, sector, level A/B, evidence
  paragraph, tags, reason and sources, "por revisar", "en pausa" and the notes field are gone, from the form and the
  database. Stages are five: Por contactar, Contactado, En conversación, Aliado, Ha dicho que no. A campaign has one
  letter, with no levels and no evidence paragraphs. The importer from the outreach repo is gone, and with it an
  admin's way to add a target already written to. What there was is carried over where it fits.

## 0.10.0

### Minor Changes

- 784ac99: Emails to members, the staff side (member emails spec, step E2): Correos, for admins, reached from Personas and
  Mensajes. An admin picks people with Personas' filters ("Escribir un correo a estas personas"), writes the email (what
  the database would refuse said as it's typed, and how two people will read it), sees who it would reach and who not
  and why, sends a test to their own address, and presses "Enviar a N personas" with a recent second factor; "Detener"
  stops it. Personas filters by "Fecha de alta" from and to and by "Correo"; a person's page says whether they get the
  association's emails and records a change at their request; Ajustes sets the sender's name and Reply-To; the team
  group hears that an email went out. Delivery comes next: an email sent now stays queued.

### Patch Changes

- da670e2: Dependencies bump

## 0.9.0

### Minor Changes

- ca8dba3: A contact needn't be at an organisation (PLAN R99): it is a person, an organisation's inbox, or a person at one, never
  neither. The listing's organisation is optional in the database, the API and the contact's form, which fills it in
  with the directory's organisation when the contact is linked to one. Lists show the organisation only when there is
  one, and Contactos puts those at none last. A letter that names the organisation is refused for someone at none, as
  for any field that doesn't resolve.
- cb520af: The site's routes (content spec, M7 step C3b): on a port of their own (SITE_PORT, 3004) and with a secret shared with
  the site alone (SITE_TOKEN), the API serves what is published: the page at an address, a kind's index, the redirects.
  Publishing and withdrawing tell the site which of its cached reads to drop (SITE_REFRESH_URL). Off until the site is
  deployed: the chart's network policy admits no one to the port until the site's namespace is named.

## 0.8.0

### Minor Changes

- 8c7cbff: The site's content through the staff API (content spec, M7 step C1): Redacción, Publicación and admins list pages
  and articles, create one with its first revision, save revisions, and read any of them. A body is checked before it
  is saved: Markdown with the site's named blocks (recuadro, cita, formulario-inscripcion, video) and uploaded images
  only; raw HTML, an unknown block or a block written the wrong way is refused, saying where.

## 0.7.6

### Patch Changes

- bbf7548: Dependencies bump

## 0.7.5

### Patch Changes

- 1285158: A phone, email or Discord username pasted with the invisible marks WhatsApp and phones copy with it is read as one
  (PLAN R97): Contacto no longer refuses a valid number pasted there as "no es un teléfono", and an email pasted with
  them is stored without them, so it isn't a second address nobody can tell from the first. A phone spaced with narrow
  or thin spaces is read too.

## 0.7.4

### Patch Changes

- 23de1b2: Dependencies bump

## 0.7.3

### Patch Changes

- d257338: A phone is found by any 2 of its digits, however they are spaced (PLAN R96), not only from 6: in Personas, Censo, the
  Bandeja, Fusionar and ⌘K, and a number pasted from WhatsApp, with its invisible marks, is read as one. Contactos and
  ⌘K find a contact by its phone the same way, which they never did; Contactos' hint says so. The bot's search still
  needs 6 digits, since it never shows a number (ADR-0004).

## 0.7.2

### Patch Changes

- a351a7f: Dependencies bump

## 0.7.1

### Patch Changes

- 6deb10b: Dependencies bump

## 0.7.0

### Minor Changes

- 48fb433: The bank and the budget through the API (ADR-0006, M6 step 2): a Norma 43 statement imported first as a dry run
  (the real import rolled back), each account to the treasury account with its IBAN, every total checked, only what is
  new; each line's suggested entries, matched by tesorería, by suggestion or by number, and undone; an entry posted
  from a bank line, matched at once; what the bank and the books say of each account; a year's budget against what was
  posted.

## 0.6.0

### Minor Changes

- 778ba2f: Receipts on the API's volume (ADR-0006 decision 7, M6 step 3): tesorería attaches a PDF or a photo to an entry, 10 MB
  at most, recognised by its first bytes; it is stored encrypted with RECEIPTS_KEY, named by its id, before its row is
  written; tesorería and admins download it, as an attachment, sandboxed. A posted entry's receipts stay with it; a
  draft's go with their files. As the API starts, files without a row are set aside and those whose row came back are
  put back. The chart's `receipts` values add the volume and the Recreate strategy; scripts/seal-receipts-key.sh seals
  the key.
- 0b1bce8: The books' API (ADR-0006, M6 step 2): years, the chart, counterparties and projects; Ingreso, Gasto, Traspaso and
  Asiento manual, saved as drafts or posted, with amounts and days written the Spanish way (`1.234,56`, `30/10/2026`);
  Corregir; the journal, the ledger, income and expenses, the balance sheet and a project's report, each exportable as
  CSV. Closing a year and the exports want a second factor of the last 12 hours, and every export is recorded.

## 0.5.5

### Patch Changes

- 9ef388b: Dependencies bump

## 0.5.4

### Patch Changes

- 3ec8eec: Pages that list countries hydrate again, and Añadir keeps what is typed before the page comes alive (PLAN R86, R87):
  countries' names are the app's own, in Spanish order, not the platform's, which differ between Node and each browser
  ("RAE de Hong Kong (China)" and "Hong Kong"), so React no longer throws away and redraws Añadir or the census form,
  emptying what had been typed; and a name, phone, email or Discord typed in Añadir before React has hydrated it is sent
  with the person, not left out.
- 28347af: Where people live, everywhere it's shown (PLAN R81 to R84): the team group's post says "Dónde vive: Baviera, Alemania"
  instead of "Provincia"; the bot's `/search` and `/left` find a phone by 6 or more of its digits, however written, as
  Personas does; Latin America's and the United States' regions are offered as lists in the place pickers and suggested
  in the census form ("cdmx", "Nueva York" find theirs); and the Panel's "Dónde viven" counts people by country, Spain,
  Latin America and the rest of the world, each country leading to its people in Personas.

## 0.5.3

### Patch Changes

- 8df7a29: A person's page has "Escribirle": the message from Mensajes to write to them with (one's own, then the team's),
  sent by "Abrir WhatsApp", "Abrir el correo" (the mail app opens with it written) or "Copiar el mensaje" for Discord,
  Telegram or anything else, its text under "Ver el mensaje". "¿Lo has enviado?" logs the attempt on that channel,
  asking where a copied one went. A census link in Censo offers the same three ways (PLAN R77).
- 8df7a29: In Mensajes, the version for someone without a name is optional: left empty, the message goes out with {nombre}
  taken out ("Hola, {nombre}:" reads "Hola:"), as the editor shows. Messages may be up to 10,000 characters (PLAN R76).

## 0.5.2

### Patch Changes

- 0886a95: Where someone lives has a country, and where they're from can be said too ("De dónde es": a country and a province
  or region), for Spain's community, Spaniards abroad, Latin America's and Latin Americans abroad (PLAN R74). In the
  staff app a country is picked by typing part of its name, in Spanish or English, Spain first, then Latin America,
  then the rest of the world; while it's Spain, Spain's provinces are offered the same way, by any of their names, and
  anything else typed is kept. The census form asks the same with the phone's own picker, and its privacy summary lists
  the new data. Cards say "Maite (Baviera, Alemania)", Personas filters by country, the Bandeja compares countries,
  the CSV import reads "País", "País de origen" and "De dónde es", the Airtable sync reads Global's Country, and the
  people export adds "pais". Someone living abroad isn't asked for a province. Everyone already in the backoffice whose
  province is one of Spain's, or who came from Global's view, is set as living in Spain.
- 76bca35: Personas and Censo find a phone however it was written: a foreign number without its country code ("857 756 3987" for
  +1 857 756 3987), or 6 or more of its digits, such as its end (PLAN R72). "Cuándo fue" starts on today, on a person's
  page and on Contactos' and Organizaciones' notes; left so, nothing is recorded as another day (PLAN R73).

## 0.5.1

### Patch Changes

- cead178: A contact attempt may be made on Discord: "Discord" in "Por dónde", after "Telegram". In Contacto, only digits are
  read as a phone and the hint says to write a Discord username made of digits with an @ in front; adding a detail the
  person already has says which one ("Esta ficha ya tiene ese teléfono.") instead of "Ya existe algo con esos datos."

## 0.5.0

### Minor Changes

- a4a1e91: Contacto takes a phone, an email or a Discord username in one field and tells which from what is typed, with no
  "Tipo" to choose; each detail is one line with its icon and "Quitar" at the end. Fields side by side keep their boxes
  in line however long their labels, and "(opcional)" moved into the hints, so labels stay on one line.

## 0.4.1

### Patch Changes

- 4e92c54: A contact attempt may be a video call: "Videollamada" in "Por dónde", after "Teléfono".

## 0.4.0

### Minor Changes

- 2829bb3: The WhatsApp group's history comes in through Importar (PLAN R56): `pnpm whatsapp:csv`, run on the laptop that holds
  the group's export, turns it and the exporter's Google Contacts into a CSV with a row per stay in the group. The CSV
  import reads "Entró el" and "Salió el" and Baja, and saves someone known only by a phone, an email or a Discord
  username; the database records each stay once, closes it when a later export says it ended, and never reopens it.
  Joins and leaves go into a person's history on their own day. People who left come in too, as Baja (D16).

## 0.3.0

### Minor Changes

- 01e38c3: Cards say who someone is (PLAN M5, step 4): the name with the province ("Maite (Madrid)"), a one-line internal
  summary the team writes in the profile (never sent to Telegram), and what is missing in plain words ("Falta: correo ·
  qué quiere hacer"), on Hoy, Personas, the Onboarding Pipeline, the Bandeja, Censo and the person's page.
- d00c2c0: Mensajes: the onboarding team writes the WhatsApp messages newcomers receive (the welcome and the census link's) in
  the staff app instead of in code. Several per purpose, picked when WhatsApp is opened; `{nombre}`, `{yo}` and
  `{enlace}` as placeholders, anything else refused as it's typed and by the database; a version for someone without a
  name; a preview. Each change is a new version, and the contact attempt and the census link name the message and
  version that went out. The code's own census link message no longer says "onboarding".

## 0.2.0

### Minor Changes

- e24160b: Fewer stages, and when and where from (PLAN M5, step 3): Por clasificar folds into Nuevo and En conversación into
  "En contacto"; "Llegó el" on each person (unknown allowed, never in the future), with "Sin asignar" only for arrivals of
  the last 30 days; a day for attempts, notes and stage changes that happened another day; "Llegó por", from a list
  admins edit in Ajustes (the bot says WhatsApp, Global's form itself); a Discord username as a contact detail; the old
  "Llegó por" label on sources is now "Entró por"; the Panel counts arrivals by when and where from.

## 0.1.0

### Minor Changes

- 5879bda: The bot's commands in English with Spanish names that work the same (PLAN R38): `/joined` (`/alta`), `/left`
  (`/baja`), `/mine` (`/mios`), `/unassigned` (`/libres`), `/search` (`/buscar`), `/sync` (`/sincronizar`), `/help`
  (`/ayuda`), `/cancel` (`/cancelar`). The API sets Telegram's command menu on every start, by the Spanish names
  and, for English Telegram, by the English ones, described in Spanish; replies name a command by both names.
- 8b141b4: M1 onboarding schema: people, identities, sources, community presence and the timeline; intake records and one
  matcher for every source; the Bandeja; merging; claiming and leaves; the attention rules; the bot's narrow functions;
  the Airtable sync's one function. Domain: contact normalisation, stages, attention reasons, and reading what the bot is
  told.
- e38e0f2: M3 outreach schema: organisations, contacts (tier, relationship stage, reason and sources, or to review; hold; a
  verified treatment only), campaigns with versioned templates per tier and sourced anchors, targets with the outreach
  CLI's statuses (never made ready or sent while their contact needs review or is held), an append-only timeline, and
  a contact's erasure. The letter renderer ported from the outreach CLI: merge fields that fail rather than blank, the
  neutral greeting, the dash and filler checks, the send order, and a mailto: link.

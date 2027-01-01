# @backoffice/api

## 0.47.1

### Patch Changes

- af59158: Dependencies bump
- Updated dependencies [af59158]
  - @backoffice/db@0.21.1
  - @backoffice/domain@0.27.1
  - @backoffice/i18n@0.37.1
  - @backoffice/observability@0.1.8

## 0.47.0

### Minor Changes

- 1b33d73: Everything on the site is a page. Each section chooses whether its pages are seen as cards or as questions, and any page
  may have a theme of its section, a short answer, how it's usually said, sources and search words.
- 480c15a: The site has a search, in its header and on a page of its own, in every language, and a sitemap for search engines. Each
  page says whether they find it.

### Patch Changes

- Updated dependencies [1b33d73]
- Updated dependencies [d84b6d1]
- Updated dependencies [480c15a]
  - @backoffice/domain@0.27.0
  - @backoffice/db@0.21.0
  - @backoffice/i18n@0.37.0

## 0.46.0

### Minor Changes

- dbc3e97: The writing assistant reads the site's pages, doubts and short texts beside their translations, and saves drafts of
  them, marked as translated by AI. A person publishes them.
- dbc3e97: «Traducir con IA», in a page's or a doubt's translation and in the site's short texts: Claude fills what is to be
  translated, or changes only what changed in Spanish, for a person to read, correct and save. Without the API's key
  there is no button.

### Patch Changes

- Updated dependencies [dbc3e97]
  - @backoffice/domain@0.26.0
  - @backoffice/i18n@0.36.0
  - @backoffice/db@0.20.0

## 0.45.0

### Minor Changes

- e6d4915: The menu, the footer, the home page, the notices, the themes and what is seen in the pictures can be translated too, each
  language in a screen of its own, and the site says them in it

### Patch Changes

- Updated dependencies [e6d4915]
  - @backoffice/domain@0.25.0
  - @backoffice/i18n@0.35.0
  - @backoffice/db@0.20.0

## 0.44.0

### Minor Changes

- c35ce77: A page or a doubt can be translated to Catalan, Galician or Basque, beside its text in Spanish, and is said to be behind
  when that changes
- 24d99c0: The site can be read in Catalan, Galician and Basque, each once it's turned on in the backoffice: what is translated at
  its own address, and what isn't in Spanish, saying so

### Patch Changes

- Updated dependencies [c35ce77]
- Updated dependencies [24d99c0]
  - @backoffice/domain@0.24.0
  - @backoffice/i18n@0.34.0
  - @backoffice/db@0.19.0

## 0.43.0

### Minor Changes

- 4b83134: A writing assistant saves drafts of the home page and the menu too, never published by it; and Portada and Menú y pie
  list what publishing the latest version would change

### Patch Changes

- Updated dependencies [4b83134]
  - @backoffice/i18n@0.33.0

## 0.42.0

### Minor Changes

- b30d175: The home page draws its percentages as people, of ten, and shows faces bigger and logos all as big as each other

### Patch Changes

- Updated dependencies [b30d175]
  - @backoffice/domain@0.23.0
  - @backoffice/i18n@0.32.0
  - @backoffice/db@0.18.0

## 0.41.0

### Minor Changes

- a56055a: Each page and doubt says how it was written and, if it's a translation, how it was translated: chosen in its editor and
  shown under its title, in place of the line some had by hand at their end. What a writing assistant saves never says
  that people wrote it, translated it or read it through.

### Patch Changes

- Updated dependencies [a56055a]
  - @backoffice/domain@0.22.0
  - @backoffice/i18n@0.31.0
  - @backoffice/db@0.18.0

## 0.40.1

### Patch Changes

- 866b8df: An article dated today is saved, and a year is closed with today's assembly, also in the first hours of the day: both
  took UTC's date instead of Spain's.

## 0.40.0

### Minor Changes

- e090e12: The menu's groups have an arrow, open under their own button and may say what is behind each link, written in Menú y
  pie. The home page's photos begin with a different one on each visit.

### Patch Changes

- Updated dependencies [e090e12]
  - @backoffice/domain@0.21.0
  - @backoffice/i18n@0.30.0
  - @backoffice/db@0.18.0

## 0.39.1

### Patch Changes

- Updated dependencies [9235622]
  - @backoffice/i18n@0.29.1

## 0.39.0

### Minor Changes

- 8a7fea3: A page has a cover, chosen in its editor and seen there as it will be: it's on the cards that lead to the page and on
  the one shown when its link is shared, and a section is shared with those of its pages.

### Patch Changes

- 8a7fea3: The backoffice says at once that a page is opening, and a page of the site's opens without waiting for its links to be
  looked at.
- Updated dependencies [8a7fea3]
- Updated dependencies [8a7fea3]
  - @backoffice/domain@0.20.0
  - @backoffice/i18n@0.29.0
  - @backoffice/db@0.18.0

## 0.38.0

### Minor Changes

- ddb6d7d: The site's links to other sites are looked at each night, and Páginas says which lead nowhere any more, with where they
  are; under a page's text too. The job is off until the chart's `links.enabled`.

### Patch Changes

- Updated dependencies [ddb6d7d]
- Updated dependencies [04209b8]
  - @backoffice/i18n@0.28.0
  - @backoffice/domain@0.19.0
  - @backoffice/db@0.17.0

## 0.37.0

### Minor Changes

- 05aa121: Scenes: a drawing in layers that moves as the page goes by, as a block of a page's text. Each layer stays, comes in,
  leaves, fades in or is uncovered. It's still and whole for whoever asks for less motion (content spec §4b, PLAN R126).

### Patch Changes

- a113816: Opening a page in the staff app no longer waits for every text of the site to be read again (content spec §4, PLAN R127).
- Updated dependencies [05aa121]
  - @backoffice/domain@0.18.0
  - @backoffice/i18n@0.27.0
  - @backoffice/db@0.16.0

## 0.36.1

### Patch Changes

- Updated dependencies [dd6d09b]
  - @backoffice/i18n@0.26.12

## 0.36.0

### Minor Changes

- 6eaac1a: Volunteers and contacts have their profiles on social networks (onboarding spec §1, outreach spec §1, PLAN R123).
  Contacto's one field takes them too: a link says its network by itself, and a user name alone is asked about. A contact
  has as many as needed beside its emails, phones and webs. Each shows its network and opens, the searches find people by
  them, and they're erased and exported with everything else.

### Patch Changes

- Updated dependencies [6eaac1a]
  - @backoffice/db@0.16.0
  - @backoffice/domain@0.17.0
  - @backoffice/i18n@0.26.11

## 0.35.0

### Minor Changes

- 641cb9e: The home page has a new kind of block, «Fotos de fondo»: up to eight photos behind the blocks chosen, which pass by
  themselves and stop with a button (content spec §3c). In Portada and in Menú y pie, «Publicar» pressed right after a
  save no longer publishes the version before it.
- 526cfc0: A picture says whose it is, with a link if there's one, and the site shows it wherever the picture is: under a page's,
  on the home page's photos, beside a quote's face (content spec §3). It's written once, in Imágenes or as it's uploaded,
  and the writing assistant brings it with those it adds. The home page's photos no longer have a field of their own for it.

### Patch Changes

- Updated dependencies [641cb9e]
- Updated dependencies [526cfc0]
- Updated dependencies [7a67534]
- Updated dependencies [c1cb028]
  - @backoffice/domain@0.16.0
  - @backoffice/i18n@0.26.10
  - @backoffice/db@0.15.0

## 0.34.0

### Minor Changes

- 42ca919: The writing assistant adds pictures to the site's library and puts them in its drafts (ADR-0008): `add_image` answers
  with an address that takes one file, once and within ten minutes. Imágenes says which ones an assistant added.

### Patch Changes

- Updated dependencies [42ca919]
  - @backoffice/db@0.14.0
  - @backoffice/i18n@0.26.9

## 0.33.0

### Minor Changes

- 7bb9aac: A doubt is a kind of content, not a section of the backoffice: something new is a page or a doubt, and a page that
  shows doubts has them, by its own themes, where it's edited. The themes can be added, renamed, ordered and removed
  there, on the site at once, and more than one page may have its own. Each page also says whether its description is
  under its title or only for search engines and social networks. A change is no longer lost on the site when someone
  was visiting the page at that moment.

### Patch Changes

- Updated dependencies [7bb9aac]
  - @backoffice/db@0.13.0
  - @backoffice/domain@0.15.0
  - @backoffice/i18n@0.26.8

## 0.32.0

### Minor Changes

- b30bc96: Every page of the site is light, as the doubts' already was: its title on the paper and its text on a white sheet, a
  section's as wide as the header. Each heading has an address of its own and is a link to it, so a link may lead to a part
  of a page. In the backoffice, the editor says which links lead nowhere, and which pages link to a heading that is no
  longer there; the writing assistant is told too.

### Patch Changes

- Updated dependencies [b30bc96]
  - @backoffice/domain@0.14.0
  - @backoffice/i18n@0.26.7
  - @backoffice/db@0.12.0

## 0.31.1

### Patch Changes

- Updated dependencies [d2773cd]
  - @backoffice/i18n@0.26.6

## 0.31.0

### Minor Changes

- 65a0e87: The site has pictures. In the backoffice, Imágenes keeps them: several uploaded at once, each with what is seen in it,
  drawn anew without what the file carried, with where each one is, and deleted once nothing has it. «Poner una imagen»
  puts one in a page or a doubt, with its caption, and the home page's quotes and outlets may have a portrait and a logo.
  Changes to them are seen in Cambios, and the writing assistant can put in its drafts the ones there are. They need a
  volume of their own in the deployment; without it, everything else works as before.

### Patch Changes

- Updated dependencies [65a0e87]
  - @backoffice/db@0.12.0
  - @backoffice/domain@0.13.0
  - @backoffice/i18n@0.26.5

## 0.30.1

### Patch Changes

- a65fe08: What changes in a page is seen over the page itself, what goes struck through and what comes underlined, in its place
  (PLAN R115). It's there for every page and doubt: compared with what the site shows, with the version saved before where
  it shows none, or with any other one chosen. The list of changes is still there as the other way to see them. The site
  looks the same.
- Updated dependencies [a65fe08]
  - @backoffice/i18n@0.26.4

## 0.30.0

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

### Patch Changes

- Updated dependencies [f5eb576]
- Updated dependencies [a45dc93]
  - @backoffice/db@0.11.0
  - @backoffice/domain@0.12.0
  - @backoffice/i18n@0.26.3

## 0.29.0

### Minor Changes

- da87c4e: Páginas shows a page as it is on the site, menu and footer around it, on a computer or a phone, and lists what a version
  would change there, word by word (PLAN R112). The site and the staff app draw a page with the same code; the site looks
  the same. The list of pages says each one's description.

### Patch Changes

- Updated dependencies [da87c4e]
  - @backoffice/domain@0.11.2
  - @backoffice/i18n@0.26.2
  - @backoffice/db@0.10.1

## 0.28.0

### Minor Changes

- 560e45a: The site's pages have their addresses in Spanish (`/propuesta`, `/privacidad`, `/riesgos/noticias-falsas`…), and the
  English ones they came with redirect to them, as do the others the current site redirects to a kept page (PLAN D12). The
  writing assistant is told to propose them in Spanish.

## 0.27.0

### Minor Changes

- 4d3a41c: A section's page says in which order the site shows the pages under it: moved up or down in the editor's preview, and
  kept in its text as `::subpaginas{orden="…"}` (PLAN R111). Without an order they go by their title, as before.

## 0.26.0

### Minor Changes

- d84fb6f: Menú y pie is edited on the site's own header and footer: press a thing to change it, drag it to move it, within a group
  and between them too, and "+" adds one. Any link or group can be highlighted, several at once. The footer's icons are any
  of Font Awesome's free ones, searched in Spanish, each with its name. The site shows the same menu and footer as before
  (PLAN R110).

## 0.25.0

### Minor Changes

- 5d2fd7b: Whoever writes the site's pages can connect an AI assistant of their own: with a key made in Ajustes, it lists the
  pages, reads one and saves drafts in their name, through an MCP server at `/api/mcp`. It never publishes, and it
  reaches nothing about anyone (ADR-0008, PLAN R109). A page's versions say which ones an assistant wrote.

## 0.24.2

### Patch Changes

- f6df978: The site's menu, footer and channels are only the backoffice's: the list the code kept for before the first version is
  gone, now that there is one (PLAN R108).

## 0.24.1

### Patch Changes

- fa019a3: The Airtable sync's table, with Global's link, and its functions are dropped, and the `ingest` role is granted nothing
  (PLAN R107). The release before this one stopped using them.

## 0.24.0

### Minor Changes

- 3322d0d: The Airtable sync is gone: Global's form has written only to its CRM since December, and the shared view stopped
  working. No more hourly job, link in Ajustes, button in Importar or `/sync` in the bot. The people it brought stay, with
  where they came from. The chart no longer takes `airtableSync`, nor the API `INGEST_DATABASE_URL`, `AIRTABLE_LINK_KEY`
  and `AIRTABLE_REQUIRE_CHAPTER_PERMISSION` (PLAN R107).

## 0.23.0

### Minor Changes

- 22c76d2: Web holds everything around the site's pages: the menu, the footer, the channels and the notices, written in the
  backoffice in versions. Its pages are listed by address, and articles are no longer offered.

## 0.22.1

### Patch Changes

- f4ee714: The images no longer have npm, which they never ran: 23 of the 24 high vulnerabilities a scan found in each were npm's
- 8744575: Dependencies bump

## 0.22.0

### Minor Changes

- b9712b4: The site's content is for Redacción and Publicación alone: an admin without either no longer reads, writes or publishes
  it, in the database, the API or the pages, so the permissions Equipo offers are the ones that count. `/contenido` tells
  an admin without them where to get one (PLAN R105).

## 0.21.4

### Patch Changes

- 0f262ee: Dependencies bump
- 1cdd1fd: Dependencies bump
- 09ee15f: Dependencies bump
- Updated dependencies [0f262ee]
- Updated dependencies [1cdd1fd]
  - @backoffice/db@0.10.1
  - @backoffice/domain@0.11.1
  - @backoffice/i18n@0.26.1
  - @backoffice/observability@0.1.7

## 0.21.3

### Patch Changes

- 98e33c8: Dependencies bump

## 0.21.2

### Patch Changes

- Updated dependencies [d0440e7]
  - @backoffice/i18n@0.26.0

## 0.21.1

### Patch Changes

- 4ba7964: Rebuilt as the presentations move into the repository: their packages bring @babel/core into the workspace, and pnpm
  now resolves it as Next.js's optional peer, which changes the lockfile's entries for the backoffice's Next.js and what
  depends on it, not any version. Next.js still builds with SWC (there's no Babel config).

## 0.21.0

### Minor Changes

- 1bdc123: Emails to members come from whoever presses send, through the association (PLAN R103): "Ana Ejemplo vía PauseAI
  España", the association's name from the deployment (MAILING_FROM_NAME, the chart's `mailings.fromName`), and their
  end names the association alone. Ajustes keeps "Responder a" only; Correos says who an email will come from. Nobody
  changes someone else's display name, an admin neither: each person their own.

### Patch Changes

- Updated dependencies [1bdc123]
  - @backoffice/db@0.10.0
  - @backoffice/i18n@0.25.0

## 0.20.0

### Minor Changes

- 88b2785: The census can be closed while the forms app serves emails to members their links (PLAN R102): with CENSUS_OPEN=false
  (the forms chart's `censusOpen`, the API chart's `census.open`), the census's pages are not found and its routes answer
  404 in the forms app, and the API makes no personal link and answers 503 on the census's routes; `/baja` and
  `/privacidad` work as ever. Open by default.

## 0.19.0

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
- Updated dependencies [74c27fd]
- Updated dependencies [d7fb826]
  - @backoffice/db@0.9.0
  - @backoffice/domain@0.11.0
  - @backoffice/i18n@0.24.0

## 0.18.0

### Minor Changes

- 41a0ab1: Emails to members go out (member emails spec, step E3): right after an admin presses send, and then from an hourly
  CronJob, within the day's budget (`mailings.dailyLimit`, `perRun`, `pauseMs`), each to its person with a link that
  says no for them alone, from a sender of their own when one is set (`mailings.smtpUrlSecret`, `mailings.from`) and
  signed with Ajustes' name and Reply-To. A refusal for good is kept with its code; one for now is tried again, three
  times at most; nothing is sent twice. Each person's history says so.
- 784ac99: Emails to members, the staff side (member emails spec, step E2): Correos, for admins, reached from Personas and
  Mensajes. An admin picks people with Personas' filters ("Escribir un correo a estas personas"), writes the email (what
  the database would refuse said as it's typed, and how two people will read it), sees who it would reach and who not
  and why, sends a test to their own address, and presses "Enviar a N personas" with a recent second factor; "Detener"
  stops it. Personas filters by "Fecha de alta" from and to and by "Correo"; a person's page says whether they get the
  association's emails and records a change at their request; Ajustes sets the sender's name and Reply-To; the team
  group hears that an email went out. Delivery comes next: an email sent now stays queued.
- b8f50af: Saying no to the emails to members (member emails spec, step E4): the link at the end of each opens the forms app's
  `/baja`, which asks, and its button records a "no" to email for the person it went to; a mail provider's one-click post
  (RFC 8058) to `/baja/confirmar` does the same. The answer is the same whatever the token, and neither page says who
  the person is; if the API can't be reached, the page says so. The API serves it on the forms port, as the public
  role. The privacy notice the emails link to sends visitors to the association's own once PRIVACY_NOTICE_URL is set.

### Patch Changes

- da670e2: Dependencies bump
- Updated dependencies [2bdfce2]
- Updated dependencies [784ac99]
- Updated dependencies [b8f50af]
- Updated dependencies [da670e2]
  - @backoffice/db@0.8.2
  - @backoffice/domain@0.10.0
  - @backoffice/i18n@0.23.0
  - @backoffice/observability@0.1.6

## 0.17.0

### Minor Changes

- ca8dba3: A contact needn't be at an organisation (PLAN R99): it is a person, an organisation's inbox, or a person at one, never
  neither. The listing's organisation is optional in the database, the API and the contact's form, which fills it in
  with the directory's organisation when the contact is linked to one. Lists show the organisation only when there is
  one, and Contactos puts those at none last. A letter that names the organisation is refused for someone at none, as
  for any field that doesn't resolve.
- 92c09cf: Moving a page and the redirects (content spec, M7 step C3c): Publicación and admins move a page from its screen, its
  old address redirecting to the new one, and add and remove redirects in Páginas y artículos › Redirecciones, which
  Redacción reads. The site is told what changed; the database's refusals are said in their own words.
- cb520af: The site's routes (content spec, M7 step C3b): on a port of their own (SITE_PORT, 3004) and with a secret shared with
  the site alone (SITE_TOKEN), the API serves what is published: the page at an address, a kind's index, the redirects.
  Publishing and withdrawing tell the site which of its cached reads to drop (SITE_REFRESH_URL). Off until the site is
  deployed: the chart's network policy admits no one to the port until the site's namespace is named.

### Patch Changes

- Updated dependencies [ca8dba3]
- Updated dependencies [92c09cf]
- Updated dependencies [cb520af]
  - @backoffice/domain@0.9.0
  - @backoffice/i18n@0.22.0
  - @backoffice/db@0.8.1

## 0.16.0

### Minor Changes

- c72ad0b: Publishing the site's content through the staff API (content spec, M7 step C2): Publicación and admins make the site
  show an item's draft or an earlier revision, and withdraw it, which also drops what was scheduled for it.

### Patch Changes

- Updated dependencies [f8ed3ec]
  - @backoffice/i18n@0.21.0

## 0.15.0

### Minor Changes

- 8c7cbff: The site's content through the staff API (content spec, M7 step C1): Redacción, Publicación and admins list pages
  and articles, create one with its first revision, save revisions, and read any of them. A body is checked before it
  is saved: Markdown with the site's named blocks (recuadro, cita, formulario-inscripcion, video) and uploaded images
  only; raw HTML, an unknown block or a block written the wrong way is refused, saying where.
- 949ad2d: The site's content's database (content spec, M7 step C1): Redacción and Publicación roles, which Equipo can grant
  and which see the team; pages and articles at their addresses, every saved version append-only, and what the site
  shows of each, which only Publicación and admins write. Addresses are lower case and unique, an article's day is
  never in the future, a publication shows only its own item's revisions, a schedule is for later, and when a page
  went live is the database's.

### Patch Changes

- Updated dependencies [8c7cbff]
- Updated dependencies [949ad2d]
  - @backoffice/domain@0.8.0
  - @backoffice/db@0.8.0
  - @backoffice/i18n@0.20.0

## 0.14.8

### Patch Changes

- b8aa4d4: The backoffice moves into pauseai-es (its docs/PLAN.md, phase 2): the first images built there, from the same code in
  its new place.

## 0.14.7

### Patch Changes

- 7eed8c0: The Airtable sync reads the shared view again (PLAN R98): Airtable moved the data's address within its page, and the
  sync now finds it wherever the page keeps it. A failed run's log says which step failed and with which status, never
  anything of the link.
- bbf7548: Dependencies bump
- Updated dependencies [bbf7548]
  - @backoffice/db@0.7.4
  - @backoffice/domain@0.7.6
  - @backoffice/i18n@0.19.5
  - @backoffice/observability@0.1.5

## 0.14.6

### Patch Changes

- 1285158: A phone, email or Discord username pasted with the invisible marks WhatsApp and phones copy with it is read as one
  (PLAN R97): Contacto no longer refuses a valid number pasted there as "no es un teléfono", and an email pasted with
  them is stored without them, so it isn't a second address nobody can tell from the first. A phone spaced with narrow
  or thin spaces is read too.
- Updated dependencies [1285158]
  - @backoffice/domain@0.7.5
  - @backoffice/db@0.7.3

## 0.14.5

### Patch Changes

- 23de1b2: Dependencies bump
- Updated dependencies [23de1b2]
  - @backoffice/db@0.7.3
  - @backoffice/domain@0.7.4
  - @backoffice/i18n@0.19.4
  - @backoffice/observability@0.1.4

## 0.14.4

### Patch Changes

- d257338: A phone is found by any 2 of its digits, however they are spaced (PLAN R96), not only from 6: in Personas, Censo, the
  Bandeja, Fusionar and ⌘K, and a number pasted from WhatsApp, with its invisible marks, is read as one. Contactos and
  ⌘K find a contact by its phone the same way, which they never did; Contactos' hint says so. The bot's search still
  needs 6 digits, since it never shows a number (ADR-0004).
- Updated dependencies [d257338]
  - @backoffice/domain@0.7.3
  - @backoffice/i18n@0.19.3
  - @backoffice/db@0.7.2

## 0.14.3

### Patch Changes

- a351a7f: Dependencies bump
- Updated dependencies [a351a7f]
  - @backoffice/db@0.7.2
  - @backoffice/domain@0.7.2
  - @backoffice/i18n@0.19.2
  - @backoffice/observability@0.1.3

## 0.14.2

### Patch Changes

- 6deb10b: Dependencies bump
- Updated dependencies [6deb10b]
  - @backoffice/db@0.7.1
  - @backoffice/domain@0.7.1
  - @backoffice/i18n@0.19.1
  - @backoffice/observability@0.1.2

## 0.14.1

### Patch Changes

- Updated dependencies [0bdaf99]
  - @backoffice/i18n@0.19.0

## 0.14.0

### Minor Changes

- 48fb433: The bank and the budget through the API (ADR-0006, M6 step 2): a Norma 43 statement imported first as a dry run
  (the real import rolled back), each account to the treasury account with its IBAN, every total checked, only what is
  new; each line's suggested entries, matched by tesorería, by suggestion or by number, and undone; an entry posted
  from a bank line, matched at once; what the bank and the books say of each account; a year's budget against what was
  posted.

### Patch Changes

- Updated dependencies [dc268fc]
- Updated dependencies [48fb433]
- Updated dependencies [2deea03]
  - @backoffice/i18n@0.18.0
  - @backoffice/domain@0.7.0
  - @backoffice/db@0.7.0

## 0.13.0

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
- 70a43ac: The books' database (ADR-0006, M6 step 1): a Tesorería role, which Equipo can grant; the chart of accounts seeded
  from the small non-profits' plan; counterparties, projects, fiscal years, journal entries and their lines, and
  receipts' rows, which tesorería writes and admins read, with nothing for the bot. Posted entries balance, never
  change, are numbered in their year without gaps and are reversed at most once; closed years refuse writes, and
  closing one posts its closing entry and the next year's opening entry.

### Patch Changes

- Updated dependencies [fbeba1b]
- Updated dependencies [778ba2f]
- Updated dependencies [0b1bce8]
- Updated dependencies [70a43ac]
  - @backoffice/i18n@0.17.0
  - @backoffice/domain@0.6.0
  - @backoffice/db@0.6.0

## 0.12.0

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

### Patch Changes

- Updated dependencies [19c2840]
- Updated dependencies [470a216]
  - @backoffice/i18n@0.16.0

## 0.11.9

### Patch Changes

- 9ef388b: Dependencies bump
- Updated dependencies [9ef388b]
  - @backoffice/db@0.5.3
  - @backoffice/domain@0.5.5
  - @backoffice/i18n@0.15.5
  - @backoffice/observability@0.1.1

## 0.11.8

### Patch Changes

- c2b2e62: nodemailer 10.1.4: its address parser no longer turns a crafted name or comment into a recipient
  (GHSA-8c8m-p3m8-cjg8, GHSA-m943-m63m-w62w, GHSA-85x2-q946-cp5h)

## 0.11.7

### Patch Changes

- 28347af: Where people live, everywhere it's shown (PLAN R81 to R84): the team group's post says "Dónde vive: Baviera, Alemania"
  instead of "Provincia"; the bot's `/search` and `/left` find a phone by 6 or more of its digits, however written, as
  Personas does; Latin America's and the United States' regions are offered as lists in the place pickers and suggested
  in the census form ("cdmx", "Nueva York" find theirs); and the Panel's "Dónde viven" counts people by country, Spain,
  Latin America and the rest of the world, each country leading to its people in Personas.
- Updated dependencies [3ec8eec]
- Updated dependencies [28347af]
- Updated dependencies [a3222cc]
  - @backoffice/domain@0.5.4
  - @backoffice/i18n@0.15.4
  - @backoffice/db@0.5.2

## 0.11.6

### Patch Changes

- 279ee41: The Bandeja says what's going on (PLAN R78): the menu counts it on every page; each item says why it waits and what
  each answer does; a conflict sits beside its record row by row ("igual", "distinto"), contact details, place and
  dates included, with what using it would change; and a phone, email or Discord already someone else's names whose.
  A record Global's view sends again attaches only what Global changed, so a value corrected by hand isn't proposed back,
  and what differs is kept; the conflicts already waiting with nothing to show are said again or settled.
- 8df7a29: A person's page has "Escribirle": the message from Mensajes to write to them with (one's own, then the team's),
  sent by "Abrir WhatsApp", "Abrir el correo" (the mail app opens with it written) or "Copiar el mensaje" for Discord,
  Telegram or anything else, its text under "Ver el mensaje". "¿Lo has enviado?" logs the attempt on that channel,
  asking where a copied one went. A census link in Censo offers the same three ways (PLAN R77).
- 8df7a29: In Mensajes, the version for someone without a name is optional: left empty, the message goes out with {nombre}
  taken out ("Hola, {nombre}:" reads "Hola:"), as the editor shows. Messages may be up to 10,000 characters (PLAN R76).
- c60e632: Hoy keeps what one just did at hand (PLAN R79): "Mis personas" lists everyone one holds still in onboarding, what
  needs something first and then by their step's day, and "Recientes" the last people one did anything with in the past
  two weeks, newest first.
- 3298b5e: Añadir rápido says whose place it is: "Dónde vive" is a labelled group whose country, province and town sit side by
  side while they fit, no longer squeezed into each other, and "Añadir de dónde es" opens a second group for where
  they're from (PLAN R75).
- d463294: A search from anywhere (PLAN R80): Ctrl K (⌘K on a Mac), or "Buscar" in the header, opens a dialog that finds as it's
  typed: people by name, phone, email or Discord, best first, with their stage and place; contacts and organisations for
  outreach staff; what can be done and the sections. Empty, it offers the people one last worked with.
- Updated dependencies [279ee41]
- Updated dependencies [8df7a29]
- Updated dependencies [8df7a29]
- Updated dependencies [c60e632]
- Updated dependencies [3298b5e]
- Updated dependencies [d463294]
  - @backoffice/i18n@0.15.3
  - @backoffice/domain@0.5.3
  - @backoffice/db@0.5.2

## 0.11.5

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
- 76bca35: Personas and Censo find a phone however it was written: a foreign number without its country code ("857 756 3987" for
  +1 857 756 3987), or 6 or more of its digits, such as its end (PLAN R72). "Cuándo fue" starts on today, on a person's
  page and on Contactos' and Organizaciones' notes; left so, nothing is recorded as another day (PLAN R73).
- Updated dependencies [e129c02]
- Updated dependencies [0886a95]
- Updated dependencies [76bca35]
  - @backoffice/i18n@0.15.2
  - @backoffice/domain@0.5.2
  - @backoffice/db@0.5.2

## 0.11.4

### Patch Changes

- 1d230ad: Node.js 26.12.1 (images on node:26.12.1-alpine), the October 21 security release.

## 0.11.3

### Patch Changes

- cead178: A contact attempt may be made on Discord: "Discord" in "Por dónde", after "Telegram". In Contacto, only digits are
  read as a phone and the hint says to write a Discord username made of digits with an @ in front; adding a detail the
  person already has says which one ("Esta ficha ya tiene ese teléfono.") instead of "Ya existe algo con esos datos."
- 11e8e7d: Hoy's "Mis personas" goes most urgent first: a late step, then one for today, then whoever is still "Nuevo" (not
  contacted yet, as someone just taken), then the rest. It always links to all of mine in Personas ("Ver todas mis
  personas"), and to all of mine that need something when it shows fewer than it counts.
- ee905db: Dependencies bump: Node 26.12.0 (images on node:26.12.0-alpine) and pnpm 12.14.0.
- Updated dependencies [cd098d5]
- Updated dependencies [cead178]
- Updated dependencies [11e8e7d]
  - @backoffice/i18n@0.15.1
  - @backoffice/domain@0.5.1
  - @backoffice/db@0.5.2

## 0.11.2

### Patch Changes

- Updated dependencies [a4a1e91]
- Updated dependencies [a42a927]
- Updated dependencies [32a393d]
- Updated dependencies [d2e6e54]
  - @backoffice/domain@0.5.0
  - @backoffice/i18n@0.15.0
  - @backoffice/db@0.5.2

## 0.11.1

### Patch Changes

- 4e92c54: A contact attempt may be a video call: "Videollamada" in "Por dónde", after "Teléfono".
- Updated dependencies [4e92c54]
  - @backoffice/domain@0.4.1
  - @backoffice/i18n@0.14.1
  - @backoffice/db@0.5.2

## 0.11.0

### Minor Changes

- 7956029: The Bandeja compares a possible duplicate with each candidate, row by row, phones and emails included but for a
  census answer's, with "igual" where they agree; "¿Es otra persona? Búscala" attaches it to whoever is found, not only
  to its candidates (a census answer, still only to its own) (PLAN R60).

### Patch Changes

- Updated dependencies [7956029]
  - @backoffice/i18n@0.14.0

## 0.10.0

### Minor Changes

- 2b540cc: Personas counts what it finds, in all and in each stage, each stage's counter being its filter; the rest of the
  filters are folded under "Más filtros", and those on are listed, each with a link that takes it off (PLAN R59). The
  Onboarding Pipeline folds its filters the same way. `GET /api/people` returns the counts with its first page.

### Patch Changes

- Updated dependencies [2b540cc]
  - @backoffice/i18n@0.13.0

## 0.9.2

### Patch Changes

- f9ff6ef: One sign-up day and one way in (PLAN R58, D17): "Llegó el" is "Fecha de alta" and "Llegó por" is "Canal de alta"
  everywhere, and "Entró por" leaves the person's page, the cards, the filters and the Panel, which counts sign-ups by
  channel alone. Whoever had no channel takes it from where they came in (Global's form, or WhatsApp through the bot).
  A person's sign-up is edited in its own card, "Alta y comunidad", which never repeats the day. Importar and
  `pnpm whatsapp:csv` call the group's columns "Entrada al grupo" and "Salida del grupo".
- Updated dependencies [f9ff6ef]
  - @backoffice/i18n@0.12.0

## 0.9.1

### Patch Changes

- Updated dependencies [47fb5d4]
  - @backoffice/i18n@0.11.0

## 0.9.0

### Minor Changes

- 2829bb3: The WhatsApp group's history comes in through Importar (PLAN R56): `pnpm whatsapp:csv`, run on the laptop that holds
  the group's export, turns it and the exporter's Google Contacts into a CSV with a row per stay in the group. The CSV
  import reads "Entró el" and "Salió el" and Baja, and saves someone known only by a phone, an email or a Discord
  username; the database records each stay once, closes it when a later export says it ended, and never reopens it.
  Joins and leaves go into a person's history on their own day. People who left come in too, as Baja (D16).

### Patch Changes

- Updated dependencies [2829bb3]
  - @backoffice/i18n@0.10.0
  - @backoffice/domain@0.4.0
  - @backoffice/db@0.5.2

## 0.8.2

### Patch Changes

- Updated dependencies [c875740]
  - @backoffice/db@0.5.1

## 0.8.1

### Patch Changes

- 6e224b4: Sharing a private contact or organisation, or merging it into the team's contact, offers "Compartir también mis
  notas" (unticked to start): ticked, what was written while it was private goes to the team too.
- Updated dependencies [6e224b4]
  - @backoffice/i18n@0.9.1

## 0.8.0

### Minor Changes

- d6f6e86: Organisations have a timeline of notes, as contacts do, and a note on either may say the day the conversation it tells
  happened ("Cuándo fue"), never one to come, shown next to who wrote it and when; timelines go by that day. Each
  organisation's old notes field became its first note (PLAN M5, step 6).
- 43e95f1: Outreach contacts, organisations and notes can be kept "Solo yo": nobody else sees them, admins neither. Sharing one
  makes it the team's for good, and a contact the team already has (an email or the phone in common) is offered to
  merge into. Campaigns write to team contacts only. In Contactos, admins answer a rights request across private
  contacts too (download or erase); in Equipo, they hand a departed member's private records to someone in outreach,
  seeing how many, never what (PLAN M5, step 6).

### Patch Changes

- Updated dependencies [d6f6e86]
- Updated dependencies [43e95f1]
  - @backoffice/i18n@0.9.0
  - @backoffice/db@0.5.0

## 0.7.0

### Minor Changes

- 5006e55: Admins set Global's Airtable view link in Ajustes, and turn the sync on or off there, instead of a sealed secret in
  gitops (ADR-0005, PLAN R49). The API stores the link encrypted with the deployment's `AIRTABLE_LINK_KEY` (a key sealed
  once by `scripts/seal-airtable-key.sh`, which never reaches the database) and never shows it again: Ajustes says who
  set it and when, and how the last run went. The sync, hourly or on demand, reads it only while it's on; off, or
  without a link, it does nothing. Importar shows the sync as off until an admin turns it on. The chart's
  `airtableSync.sharedViewUrlSecret` is now `airtableSync.linkKeySecret`, and `AIRTABLE_SHARED_VIEW_URL` is no longer
  read. The forms app only changes because the repository's root did.

### Patch Changes

- Updated dependencies [5006e55]
  - @backoffice/db@0.4.0
  - @backoffice/i18n@0.8.0

## 0.6.0

### Minor Changes

- a88d283: Censo lists everyone waiting, 50 at a time ("Ver las siguientes"), with a search by name, phone, email or Discord and
  the count of everyone waiting: it used to stop at the 200 oldest, so with more the newest never showed. On a computer
  the sidebar is tighter, so an admin's whole menu, Ajustes and Salir included, fits a 1280×720 screen.

### Patch Changes

- Updated dependencies [a88d283]
  - @backoffice/i18n@0.7.0

## 0.5.1

### Patch Changes

- cfa6c82: The admins' CSV export of Personas has a "resumen" column: each person's one-line internal summary, as on their card.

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

### Patch Changes

- a3e2970: Every database connection runs without Postgres's JIT. The planner's estimate for the attention view passes
  `jit_above_cost` with a few hundred people, and compiling the plan took ~0.6 s of a ~0.65 s Hoy (and as much of the
  Onboarding Pipeline), on every load: the query itself runs in ~20 ms.
- Updated dependencies [01e38c3]
- Updated dependencies [d00c2c0]
- Updated dependencies [a3e2970]
- Updated dependencies [a5a8778]
  - @backoffice/domain@0.3.0
  - @backoffice/i18n@0.6.0
  - @backoffice/db@0.3.0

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

### Patch Changes

- Updated dependencies [fb626ac]
  - @backoffice/i18n@0.5.0

## 0.3.0

### Minor Changes

- e24160b: Fewer stages, and when and where from (PLAN M5, step 3): Por clasificar folds into Nuevo and En conversación into
  "En contacto"; "Llegó el" on each person (unknown allowed, never in the future), with "Sin asignar" only for arrivals of
  the last 30 days; a day for attempts, notes and stage changes that happened another day; "Llegó por", from a list
  admins edit in Ajustes (the bot says WhatsApp, Global's form itself); a Discord username as a contact detail; the old
  "Llegó por" label on sources is now "Entró por"; the Panel counts arrivals by when and where from.

### Patch Changes

- Updated dependencies [e24160b]
  - @backoffice/domain@0.2.0
  - @backoffice/i18n@0.4.0
  - @backoffice/db@0.2.0

## 0.2.1

### Patch Changes

- Updated dependencies [b7ef3dc]
- Updated dependencies [27cd280]
  - @backoffice/i18n@0.3.0

## 0.2.0

### Minor Changes

- 013c8a1: The Telegram bot is the onboarding team's alone (D13): only active staff with the onboarding role can connect it and
  use it, not an admin without that role. The database refuses a link code or a link for anyone else, and unlinks an
  account, dropping its unused codes, when it loses the role or is deactivated; the bot's functions answer the
  onboarding role alone. Ajustes offers "Conectar Telegram" only to onboarding staff and tells everyone else the bot
  is the onboarding team's.

### Patch Changes

- cce1869: The app and the bot say "onboarding" where they said "acogida" (the role, the digest, the settings, the WhatsApp
  message, the census form's thanks and its draft privacy notice), and the board by stage is the "Onboarding Pipeline",
  at `/pipeline` instead of `/embudo` (D14).
- Updated dependencies [013c8a1]
- Updated dependencies [cce1869]
  - @backoffice/i18n@0.2.0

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

- c0ef724: The Airtable sync imports every row of Global's view by default (PLAN R14, decided by Dani):
  `AIRTABLE_REQUIRE_CHAPTER_PERMISSION=true` still limits it to the rows with the chapter-share permission ticked.
- 866007f: M0 API: sign-in with Better Auth and mandatory TOTP, invitations, the team (roles, deactivation, password links), the
  audit log, the owner's create-account and reset-authenticator commands, and the session-cleanup job.
- 5879bda: The bot's commands in English with Spanish names that work the same (PLAN R38): `/joined` (`/alta`), `/left`
  (`/baja`), `/mine` (`/mios`), `/unassigned` (`/libres`), `/search` (`/buscar`), `/sync` (`/sincronizar`), `/help`
  (`/ayuda`), `/cancel` (`/cancelar`). The API sets Telegram's command menu on every start, by the Spanish names
  and, for English Telegram, by the English ones, described in Spanish; replies name a command by both names.
- 9b8add8: M2 census API: the forms app's routes (shared secret, rate limit, honeypot, fill time, normalised contact details),
  Censo's progress and queue, personal links with a WhatsApp message ready, marking them sent, the option lists, a
  person's census answers on their page, and the admin's export (JSON) and erasure.
- 88b04bb: The forms app's routes are served on a port of their own (`FORMS_PORT`, 3003), the only one the forms app's pods
  are admitted to: a forms pod taken over reaches neither sign-in nor the staff routes. The charts expose and use it,
  and the network policy check keeps it so.
- 1c5bd11: Arrivals without a name (PLAN R37): most bot reports carry only a phone number, so the bot saves a phone or an email
  alone in one step, without asking for a name, and quick-add needs a phone or an email but not a name. Such a person
  shows as "Sin nombre" in the bot, the team group and the staff app, is greeted without a name in WhatsApp, and gets a
  name from a later report, the census, a merge or their page; a name, once known, is never emptied.
- ba205cc: M1 onboarding API: Hoy, Personas (search, filters, cursor), Embudo, Persona (profile, identities, presence, timeline,
  WhatsApp link), quick-add with the duplicate check, the Bandeja, merging, claiming, contact attempts and notes, CSV
  import with a dry run, the Airtable sync (on demand and as an hourly job), settings, and the admin's CSV export.
- e38e0f2: M3 outreach API: organisations, contacts and campaigns with their templates, anchors and targets; each letter
  rendered and handed over (text, mailto: and wa.me links), never sent; Siguiente, the next target in send order;
  "Sí, enviado"; a contact's erasure; and the one-off import of a campaign from the outreach repo's files, dry run
  first. The Bandeja shows a census answer without its contact details, and a census list is reordered in one go.
- e38e0f2: M4 Panel: people by stage, arrivals per week by source, how long arrivals waited for a first contact attempt, and who
  has waited more than 48 hours with nobody on them.
- f4a9480: The Telegram bot (M1): linking staff accounts from the staff app, the webhook, /alta, /baja, /mios, /libres,
  /buscar, /sincronizar, /ayuda and /cancelar, contact details deleted from the chat once saved, the team group's posts
  and claims, the daily digest and the dialog clean-up jobs, and the owner's telegram-webhook command.

### Patch Changes

- 7fc7783: Errors are logged without what could quote a person (a database error's detail and where are dropped; messages,
  stacks and every log line are redacted of emails and phone numbers), and an error no route caught answers
  `{"error":"internal"}` instead of its message.
- 6c25821: The bot deletes messages with a phone or email from every conversation that ends without saving or expires, and
  `/sync` runs at most ten times an hour per person, one sync at a time.
- 1901b93: Names and provinces from outside are posted to Telegram with look-alike characters for dots, @, `://` and a leading
  slash, so a sign-up can't put a clickable link in the team group.
- 9472502: The exports (people CSV, a person's data) refuse a request another site started, so a page can't make an admin's
  browser download one or log an export in their name.
- a3e2c8f: M2 census form: the public form on its own host (generic and personal links, the token only in the address's
  fragment), which reaches the API's census routes only from its server, with the shared secret; no cookies, no
  sessions, nothing third-party; a draft privacy notice until the association publishes its own. The API chart takes
  the census settings (the public role, the shared secret, the form's origin) and lets the form's pods in.
- d7ac345: A Telegram link code belongs to the session that made it and goes when that session ends, and only an account with
  its second factor can be linked: a code kept from before a password or authenticator reset no longer links the bot.
- Updated dependencies [5879bda]
- Updated dependencies [6c25821]
- Updated dependencies [9b8add8]
- Updated dependencies [6d930b7]
- Updated dependencies [613d8ea]
- Updated dependencies [a3e2c8f]
- Updated dependencies [1c5bd11]
- Updated dependencies [a4b91d0]
- Updated dependencies [8b141b4]
- Updated dependencies [e38e0f2]
- Updated dependencies [e38e0f2]
- Updated dependencies [e38e0f2]
- Updated dependencies [a5b0903]
- Updated dependencies [f4a9480]
- Updated dependencies [5cf2102]
- Updated dependencies [970da1b]
- Updated dependencies [7bbad20]
- Updated dependencies [54b233e]
  - @backoffice/domain@0.1.0
  - @backoffice/i18n@0.1.0
  - @backoffice/db@0.1.0
  - @backoffice/observability@0.1.0

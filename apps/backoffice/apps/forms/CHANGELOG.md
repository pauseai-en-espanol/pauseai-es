# @backoffice/forms

## 0.3.38

### Patch Changes

- af59158: Dependencies bump
- Updated dependencies [af59158]
  - @backoffice/domain@0.27.1
  - @backoffice/i18n@0.37.1
  - @backoffice/observability@0.1.8

## 0.3.37

### Patch Changes

- Updated dependencies [1b33d73]
- Updated dependencies [d84b6d1]
- Updated dependencies [480c15a]
  - @backoffice/domain@0.27.0
  - @backoffice/i18n@0.37.0

## 0.3.36

### Patch Changes

- Updated dependencies [dbc3e97]
  - @backoffice/domain@0.26.0
  - @backoffice/i18n@0.36.0

## 0.3.35

### Patch Changes

- Updated dependencies [e6d4915]
  - @backoffice/domain@0.25.0
  - @backoffice/i18n@0.35.0

## 0.3.34

### Patch Changes

- Updated dependencies [c35ce77]
- Updated dependencies [24d99c0]
  - @backoffice/domain@0.24.0
  - @backoffice/i18n@0.34.0

## 0.3.33

### Patch Changes

- Updated dependencies [4b83134]
  - @backoffice/i18n@0.33.0

## 0.3.32

### Patch Changes

- Updated dependencies [b30d175]
  - @backoffice/domain@0.23.0
  - @backoffice/i18n@0.32.0

## 0.3.31

### Patch Changes

- Updated dependencies [a56055a]
  - @backoffice/domain@0.22.0
  - @backoffice/i18n@0.31.0

## 0.3.30

### Patch Changes

- Updated dependencies [e090e12]
  - @backoffice/domain@0.21.0
  - @backoffice/i18n@0.30.0

## 0.3.29

### Patch Changes

- Updated dependencies [9235622]
  - @backoffice/i18n@0.29.1

## 0.3.28

### Patch Changes

- Updated dependencies [8a7fea3]
- Updated dependencies [8a7fea3]
  - @backoffice/domain@0.20.0
  - @backoffice/i18n@0.29.0

## 0.3.27

### Patch Changes

- Updated dependencies [ddb6d7d]
- Updated dependencies [04209b8]
  - @backoffice/i18n@0.28.0
  - @backoffice/domain@0.19.0

## 0.3.26

### Patch Changes

- Updated dependencies [05aa121]
  - @backoffice/domain@0.18.0
  - @backoffice/i18n@0.27.0

## 0.3.25

### Patch Changes

- Updated dependencies [dd6d09b]
  - @backoffice/i18n@0.26.12

## 0.3.24

### Patch Changes

- Updated dependencies [6eaac1a]
  - @backoffice/domain@0.17.0
  - @backoffice/i18n@0.26.11

## 0.3.23

### Patch Changes

- Updated dependencies [641cb9e]
- Updated dependencies [526cfc0]
- Updated dependencies [7a67534]
  - @backoffice/domain@0.16.0
  - @backoffice/i18n@0.26.10

## 0.3.22

### Patch Changes

- Updated dependencies [42ca919]
  - @backoffice/i18n@0.26.9

## 0.3.21

### Patch Changes

- Updated dependencies [7bb9aac]
  - @backoffice/domain@0.15.0
  - @backoffice/i18n@0.26.8

## 0.3.20

### Patch Changes

- Updated dependencies [b30bc96]
  - @backoffice/domain@0.14.0
  - @backoffice/i18n@0.26.7

## 0.3.19

### Patch Changes

- Updated dependencies [d2773cd]
  - @backoffice/i18n@0.26.6

## 0.3.18

### Patch Changes

- 65a0e87: The site has pictures. In the backoffice, Imágenes keeps them: several uploaded at once, each with what is seen in it,
  drawn anew without what the file carried, with where each one is, and deleted once nothing has it. «Poner una imagen»
  puts one in a page or a doubt, with its caption, and the home page's quotes and outlets may have a portrait and a logo.
  Changes to them are seen in Cambios, and the writing assistant can put in its drafts the ones there are. They need a
  volume of their own in the deployment; without it, everything else works as before.
- Updated dependencies [65a0e87]
  - @backoffice/domain@0.13.0
  - @backoffice/i18n@0.26.5

## 0.3.17

### Patch Changes

- a65fe08: What changes in a page is seen over the page itself, what goes struck through and what comes underlined, in its place
  (PLAN R115). It's there for every page and doubt: compared with what the site shows, with the version saved before where
  it shows none, or with any other one chosen. The list of changes is still there as the other way to see them. The site
  looks the same.
- Updated dependencies [a65fe08]
  - @backoffice/i18n@0.26.4

## 0.3.16

### Patch Changes

- f5eb576: The doubts (PLAN R114): what people usually say against a pause, each a question with a short answer, its sources and,
  when there is one, a long answer, written and published in Dudas like a page. The site has them all in the page with the
  new block `::dudas`, by theme, by a search or one at random, and each at its own address. A writing assistant drafts them
  with a tool of its own, `save_doubt`. The page of counterarguments moves to `/dudas`.
- a45dc93: The site's home page is written in the backoffice, block by block (PLAN R113): Portada edits it on the site's own
  drawing, with its versions, and Publicación publishes it. Its news and events come on their own from the feeds in
  Fuentes: YouTube's videos and Shorts, a Substack, a Luma calendar or any site's RSS, read every half hour once the
  deployment turns the job on. Each block says how many it shows, in how many columns and in what order, as a carousel, a
  grid or a list. The pictures are the backoffice's own copies, so a visitor's browser asks nothing of where they are from.
- Updated dependencies [f5eb576]
- Updated dependencies [a45dc93]
  - @backoffice/domain@0.12.0
  - @backoffice/i18n@0.26.3

## 0.3.15

### Patch Changes

- da87c4e: Páginas shows a page as it is on the site, menu and footer around it, on a computer or a phone, and lists what a version
  would change there, word by word (PLAN R112). The site and the staff app draw a page with the same code; the site looks
  the same. The list of pages says each one's description.
- Updated dependencies [da87c4e]
  - @backoffice/domain@0.11.2
  - @backoffice/i18n@0.26.2

## 0.3.14

### Patch Changes

- 4d3a41c: A section's page says in which order the site shows the pages under it: moved up or down in the editor's preview, and
  kept in its text as `::subpaginas{orden="…"}` (PLAN R111). Without an order they go by their title, as before.

## 0.3.13

### Patch Changes

- d84fb6f: Menú y pie is edited on the site's own header and footer: press a thing to change it, drag it to move it, within a group
  and between them too, and "+" adds one. Any link or group can be highlighted, several at once. The footer's icons are any
  of Font Awesome's free ones, searched in Spanish, each with its name. The site shows the same menu and footer as before
  (PLAN R110).

## 0.3.12

### Patch Changes

- 5d2fd7b: Whoever writes the site's pages can connect an AI assistant of their own: with a key made in Ajustes, it lists the
  pages, reads one and saves drafts in their name, through an MCP server at `/api/mcp`. It never publishes, and it
  reaches nothing about anyone (ADR-0008, PLAN R109). A page's versions say which ones an assistant wrote.

## 0.3.11

### Patch Changes

- f6df978: The site's menu, footer and channels are only the backoffice's: the list the code kept for before the first version is
  gone, now that there is one (PLAN R108).

## 0.3.10

### Patch Changes

- fa019a3: The Airtable sync's table, with Global's link, and its functions are dropped, and the `ingest` role is granted nothing
  (PLAN R107). The release before this one stopped using them.

## 0.3.9

### Patch Changes

- 3322d0d: The Airtable sync is gone: Global's form has written only to its CRM since December, and the shared view stopped
  working. No more hourly job, link in Ajustes, button in Importar or `/sync` in the bot. The people it brought stay, with
  where they came from. The chart no longer takes `airtableSync`, nor the API `INGEST_DATABASE_URL`, `AIRTABLE_LINK_KEY`
  and `AIRTABLE_REQUIRE_CHAPTER_PERMISSION` (PLAN R107).

## 0.3.8

### Patch Changes

- 22c76d2: Web holds everything around the site's pages: the menu, the footer, the channels and the notices, written in the
  backoffice in versions. Its pages are listed by address, and articles are no longer offered.

## 0.3.7

### Patch Changes

- f4ee714: The images no longer have npm, which they never ran: 23 of the 24 high vulnerabilities a scan found in each were npm's
- 8744575: Dependencies bump

## 0.3.6

### Patch Changes

- b9712b4: The site's content is for Redacción and Publicación alone: an admin without either no longer reads, writes or publishes
  it, in the database, the API or the pages, so the permissions Equipo offers are the ones that count. `/contenido` tells
  an admin without them where to get one (PLAN R105).

## 0.3.5

### Patch Changes

- 0f262ee: Dependencies bump
- 1cdd1fd: Dependencies bump
- Updated dependencies [0f262ee]
- Updated dependencies [1cdd1fd]
  - @backoffice/domain@0.11.1
  - @backoffice/i18n@0.26.1
  - @backoffice/observability@0.1.7

## 0.3.4

### Patch Changes

- 98e33c8: Dependencies bump

## 0.3.3

### Patch Changes

- Updated dependencies [d0440e7]
  - @backoffice/i18n@0.26.0

## 0.3.2

### Patch Changes

- 4ba7964: Rebuilt as the presentations move into the repository: their packages bring @babel/core into the workspace, and pnpm
  now resolves it as Next.js's optional peer, which changes the lockfile's entries for the backoffice's Next.js and what
  depends on it, not any version. Next.js still builds with SWC (there's no Babel config).

## 0.3.1

### Patch Changes

- Updated dependencies [1bdc123]
  - @backoffice/i18n@0.25.0

## 0.3.0

### Minor Changes

- 88b2785: The census can be closed while the forms app serves emails to members their links (PLAN R102): with CENSUS_OPEN=false
  (the forms chart's `censusOpen`, the API chart's `census.open`), the census's pages are not found and its routes answer
  404 in the forms app, and the API makes no personal link and answers 503 on the census's routes; `/baja` and
  `/privacidad` work as ever. Open by default.

## 0.2.1

### Patch Changes

- Updated dependencies [d7fb826]
  - @backoffice/domain@0.11.0
  - @backoffice/i18n@0.24.0

## 0.2.0

### Minor Changes

- b8f50af: Saying no to the emails to members (member emails spec, step E4): the link at the end of each opens the forms app's
  `/baja`, which asks, and its button records a "no" to email for the person it went to; a mail provider's one-click post
  (RFC 8058) to `/baja/confirmar` does the same. The answer is the same whatever the token, and neither page says who
  the person is; if the API can't be reached, the page says so. The API serves it on the forms port, as the public
  role. The privacy notice the emails link to sends visitors to the association's own once PRIVACY_NOTICE_URL is set.

### Patch Changes

- da670e2: Dependencies bump
- Updated dependencies [784ac99]
- Updated dependencies [b8f50af]
- Updated dependencies [da670e2]
  - @backoffice/domain@0.10.0
  - @backoffice/i18n@0.23.0
  - @backoffice/observability@0.1.6

## 0.1.39

### Patch Changes

- Updated dependencies [ca8dba3]
- Updated dependencies [92c09cf]
- Updated dependencies [cb520af]
  - @backoffice/domain@0.9.0
  - @backoffice/i18n@0.22.0

## 0.1.38

### Patch Changes

- Updated dependencies [f8ed3ec]
  - @backoffice/i18n@0.21.0

## 0.1.37

### Patch Changes

- Updated dependencies [8c7cbff]
- Updated dependencies [949ad2d]
  - @backoffice/domain@0.8.0
  - @backoffice/i18n@0.20.0

## 0.1.36

### Patch Changes

- b8aa4d4: The backoffice moves into pauseai-es (its docs/PLAN.md, phase 2): the first images built there, from the same code in
  its new place.

## 0.1.35

### Patch Changes

- bbf7548: Dependencies bump
- Updated dependencies [bbf7548]
  - @backoffice/domain@0.7.6
  - @backoffice/i18n@0.19.5
  - @backoffice/observability@0.1.5

## 0.1.34

### Patch Changes

- 1285158: A phone, email or Discord username pasted with the invisible marks WhatsApp and phones copy with it is read as one
  (PLAN R97): Contacto no longer refuses a valid number pasted there as "no es un teléfono", and an email pasted with
  them is stored without them, so it isn't a second address nobody can tell from the first. A phone spaced with narrow
  or thin spaces is read too.
- Updated dependencies [1285158]
  - @backoffice/domain@0.7.5

## 0.1.33

### Patch Changes

- 23de1b2: Dependencies bump
- Updated dependencies [23de1b2]
  - @backoffice/domain@0.7.4
  - @backoffice/i18n@0.19.4
  - @backoffice/observability@0.1.4

## 0.1.32

### Patch Changes

- Updated dependencies [d257338]
  - @backoffice/domain@0.7.3
  - @backoffice/i18n@0.19.3

## 0.1.31

### Patch Changes

- a351a7f: Dependencies bump
- Updated dependencies [a351a7f]
  - @backoffice/domain@0.7.2
  - @backoffice/i18n@0.19.2
  - @backoffice/observability@0.1.3

## 0.1.30

### Patch Changes

- 6deb10b: Dependencies bump
- Updated dependencies [6deb10b]
  - @backoffice/domain@0.7.1
  - @backoffice/i18n@0.19.1
  - @backoffice/observability@0.1.2

## 0.1.29

### Patch Changes

- Updated dependencies [0bdaf99]
  - @backoffice/i18n@0.19.0

## 0.1.28

### Patch Changes

- Updated dependencies [dc268fc]
- Updated dependencies [48fb433]
  - @backoffice/i18n@0.18.0
  - @backoffice/domain@0.7.0

## 0.1.27

### Patch Changes

- 0b1bce8: The books' API (ADR-0006, M6 step 2): years, the chart, counterparties and projects; Ingreso, Gasto, Traspaso and
  Asiento manual, saved as drafts or posted, with amounts and days written the Spanish way (`1.234,56`, `30/10/2026`);
  Corregir; the journal, the ledger, income and expenses, the balance sheet and a project's report, each exportable as
  CSV. Closing a year and the exports want a second factor of the last 12 hours, and every export is recorded.
- Updated dependencies [fbeba1b]
- Updated dependencies [778ba2f]
- Updated dependencies [0b1bce8]
- Updated dependencies [70a43ac]
  - @backoffice/i18n@0.17.0
  - @backoffice/domain@0.6.0

## 0.1.26

### Patch Changes

- Updated dependencies [19c2840]
- Updated dependencies [470a216]
  - @backoffice/i18n@0.16.0

## 0.1.25

### Patch Changes

- 9ef388b: Dependencies bump
- Updated dependencies [9ef388b]
  - @backoffice/domain@0.5.5
  - @backoffice/i18n@0.15.5
  - @backoffice/observability@0.1.1

## 0.1.24

### Patch Changes

- 9dd814f: A form sent before the page comes alive never puts what was typed in its address (PLAN R88): every form the page
  sends is a POST, so pressing Entrar or Intro before React has hydrated it sends a body, which Next answers with the
  page again, not `/entrar?email=…&password=…` in the browser's history and the access logs; the same for a person's
  details, the Airtable link and a census answer.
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
- Updated dependencies [3ec8eec]
- Updated dependencies [28347af]
- Updated dependencies [a3222cc]
  - @backoffice/domain@0.5.4
  - @backoffice/i18n@0.15.4

## 0.1.23

### Patch Changes

- Updated dependencies [279ee41]
- Updated dependencies [8df7a29]
- Updated dependencies [8df7a29]
- Updated dependencies [c60e632]
- Updated dependencies [3298b5e]
- Updated dependencies [d463294]
  - @backoffice/i18n@0.15.3
  - @backoffice/domain@0.5.3

## 0.1.22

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
- Updated dependencies [e129c02]
- Updated dependencies [0886a95]
- Updated dependencies [76bca35]
  - @backoffice/i18n@0.15.2
  - @backoffice/domain@0.5.2

## 0.1.21

### Patch Changes

- 1d230ad: Node.js 26.12.1 (images on node:26.12.1-alpine), the October 21 security release.

## 0.1.20

### Patch Changes

- ee905db: Dependencies bump: Node 26.12.0 (images on node:26.12.0-alpine) and pnpm 12.14.0.
- Updated dependencies [cd098d5]
- Updated dependencies [cead178]
- Updated dependencies [11e8e7d]
  - @backoffice/i18n@0.15.1
  - @backoffice/domain@0.5.1

## 0.1.19

### Patch Changes

- Updated dependencies [a4a1e91]
- Updated dependencies [a42a927]
- Updated dependencies [32a393d]
- Updated dependencies [d2e6e54]
  - @backoffice/domain@0.5.0
  - @backoffice/i18n@0.15.0

## 0.1.18

### Patch Changes

- Updated dependencies [4e92c54]
  - @backoffice/domain@0.4.1
  - @backoffice/i18n@0.14.1

## 0.1.17

### Patch Changes

- Updated dependencies [7956029]
  - @backoffice/i18n@0.14.0

## 0.1.16

### Patch Changes

- Updated dependencies [2b540cc]
  - @backoffice/i18n@0.13.0

## 0.1.15

### Patch Changes

- Updated dependencies [f9ff6ef]
  - @backoffice/i18n@0.12.0

## 0.1.14

### Patch Changes

- Updated dependencies [47fb5d4]
  - @backoffice/i18n@0.11.0

## 0.1.13

### Patch Changes

- Updated dependencies [2829bb3]
  - @backoffice/i18n@0.10.0
  - @backoffice/domain@0.4.0

## 0.1.12

### Patch Changes

- Updated dependencies [6e224b4]
  - @backoffice/i18n@0.9.1

## 0.1.11

### Patch Changes

- Updated dependencies [d6f6e86]
- Updated dependencies [43e95f1]
  - @backoffice/i18n@0.9.0

## 0.1.10

### Patch Changes

- 5006e55: Admins set Global's Airtable view link in Ajustes, and turn the sync on or off there, instead of a sealed secret in
  gitops (ADR-0005, PLAN R49). The API stores the link encrypted with the deployment's `AIRTABLE_LINK_KEY` (a key sealed
  once by `scripts/seal-airtable-key.sh`, which never reaches the database) and never shows it again: Ajustes says who
  set it and when, and how the last run went. The sync, hourly or on demand, reads it only while it's on; off, or
  without a link, it does nothing. Importar shows the sync as off until an admin turns it on. The chart's
  `airtableSync.sharedViewUrlSecret` is now `airtableSync.linkKeySecret`, and `AIRTABLE_SHARED_VIEW_URL` is no longer
  read. The forms app only changes because the repository's root did.
- Updated dependencies [5006e55]
  - @backoffice/i18n@0.8.0

## 0.1.9

### Patch Changes

- Updated dependencies [a88d283]
  - @backoffice/i18n@0.7.0

## 0.1.8

### Patch Changes

- Updated dependencies [01e38c3]
- Updated dependencies [d00c2c0]
- Updated dependencies [a5a8778]
  - @backoffice/domain@0.3.0
  - @backoffice/i18n@0.6.0

## 0.1.7

### Patch Changes

- c101fca: The API's image no longer carries Next.js, Playwright and Vitest, which better-auth's optional peers brought in from
  the workspace: 892 MB to 435 MB (175 MB to 87 MB compressed), so each release uploads half as much. The other images
  are rebuilt only because the shared lockfile changed; nothing in them changes.

## 0.1.6

### Patch Changes

- Updated dependencies [fb626ac]
  - @backoffice/i18n@0.5.0

## 0.1.5

### Patch Changes

- Updated dependencies [e24160b]
  - @backoffice/domain@0.2.0
  - @backoffice/i18n@0.4.0

## 0.1.4

### Patch Changes

- Updated dependencies [b7ef3dc]
- Updated dependencies [27cd280]
  - @backoffice/i18n@0.3.0

## 0.1.3

### Patch Changes

- a363d6a: The tab icon is the chapter's mark (PauseAI en Español, with its ñ tilde), copied unchanged from the brand's logos,
  instead of a stand-in.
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

- a3e2c8f: M2 census form: the public form on its own host (generic and personal links, the token only in the address's
  fragment), which reaches the API's census routes only from its server, with the shared secret; no cookies, no
  sessions, nothing third-party; a draft privacy notice until the association publishes its own. The API chart takes
  the census settings (the public role, the shared secret, the form's origin) and lets the form's pods in.

### Patch Changes

- 88b04bb: The forms app's routes are served on a port of their own (`FORMS_PORT`, 3003), the only one the forms app's pods
  are admitted to: a forms pod taken over reaches neither sign-in nor the staff routes. The charts expose and use it,
  and the network policy check keeps it so.
- a4b91d0: The draft privacy notice no longer promises erasure after 12 months: D9 decided no automatic erasure, so data stays
  until the person asks for it to be erased.
- d978ed8: With network policies on, the web and forms pods may connect only to the API (each on the port it calls), DNS and
  error tracking (`networkPolicy.errorTracking`), and the API's forms port moves to 3003, clear of the forms app's own
  3002 in development.
- Updated dependencies [5879bda]
- Updated dependencies [6c25821]
- Updated dependencies [9b8add8]
- Updated dependencies [613d8ea]
- Updated dependencies [a3e2c8f]
- Updated dependencies [1c5bd11]
- Updated dependencies [a4b91d0]
- Updated dependencies [8b141b4]
- Updated dependencies [e38e0f2]
- Updated dependencies [e38e0f2]
- Updated dependencies [e38e0f2]
- Updated dependencies [f4a9480]
- Updated dependencies [5cf2102]
- Updated dependencies [970da1b]
- Updated dependencies [7bbad20]
- Updated dependencies [54b233e]
  - @backoffice/domain@0.1.0
  - @backoffice/i18n@0.1.0
  - @backoffice/observability@0.1.0

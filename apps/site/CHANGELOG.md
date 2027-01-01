# site

## 0.23.1

### Patch Changes

- af59158: Dependencies bump
- Updated dependencies [af59158]
  - @backoffice/domain@0.27.1
  - @pauseai-es/site-ui@0.18.1

## 0.23.0

### Minor Changes

- 1b33d73: Everything on the site is a page. Each section chooses whether its pages are seen as cards or as questions, and any page
  may have a theme of its section, a short answer, how it's usually said, sources and search words.
- d84b6d1: The outlets that wrote about it go by in one line without an end, the links to see more are beside their titles on a
  computer, and the scroll bars are the site's orange.
- 480c15a: The site has a search, in its header and on a page of its own, in every language, and a sitemap for search engines. Each
  page says whether they find it.

### Patch Changes

- Updated dependencies [1b33d73]
- Updated dependencies [d84b6d1]
- Updated dependencies [480c15a]
  - @backoffice/domain@0.27.0
  - @pauseai-es/site-ui@0.18.0

## 0.22.1

### Patch Changes

- Updated dependencies [dbc3e97]
  - @backoffice/domain@0.26.0
  - @pauseai-es/site-ui@0.17.1

## 0.22.0

### Minor Changes

- e6d4915: The menu, the footer, the home page, the notices, the themes and what is seen in the pictures can be translated too, each
  language in a screen of its own, and the site says them in it

### Patch Changes

- Updated dependencies [e6d4915]
  - @pauseai-es/site-ui@0.17.0
  - @backoffice/domain@0.25.0

## 0.21.0

### Minor Changes

- 24d99c0: The site can be read in Catalan, Galician and Basque, each once it's turned on in the backoffice: what is translated at
  its own address, and what isn't in Spanish, saying so

### Patch Changes

- Updated dependencies [c35ce77]
- Updated dependencies [24d99c0]
  - @backoffice/domain@0.24.0
  - @pauseai-es/site-ui@0.16.0

## 0.20.0

### Minor Changes

- b30d175: The home page draws its percentages as people, of ten, and shows faces bigger and logos all as big as each other

### Patch Changes

- Updated dependencies [b30d175]
  - @backoffice/domain@0.23.0
  - @pauseai-es/site-ui@0.15.0

## 0.19.0

### Minor Changes

- a56055a: Each page and doubt says how it was written and, if it's a translation, how it was translated: chosen in its editor and
  shown under its title, in place of the line some had by hand at their end. What a writing assistant saves never says
  that people wrote it, translated it or read it through.

### Patch Changes

- Updated dependencies [a56055a]
  - @backoffice/domain@0.22.0
  - @pauseai-es/site-ui@0.14.0

## 0.18.0

### Minor Changes

- 8f6a49a: The site has a copy of the pictures it shows, for while the backoffice doesn't answer, as when it restarts.

## 0.17.0

### Minor Changes

- e090e12: The menu's groups have an arrow, open under their own button and may say what is behind each link, written in Menú y
  pie. The home page's photos begin with a different one on each visit.

### Patch Changes

- Updated dependencies [e090e12]
  - @backoffice/domain@0.21.0
  - @pauseai-es/site-ui@0.13.0

## 0.16.0

### Minor Changes

- 8a7fea3: A page has a cover, chosen in its editor and seen there as it will be: it's on the cards that lead to the page and on
  the one shown when its link is shared, and a section is shared with those of its pages.

### Patch Changes

- Updated dependencies [8a7fea3]
- Updated dependencies [8a7fea3]
  - @backoffice/domain@0.20.0
  - @pauseai-es/site-ui@0.12.0

## 0.15.1

### Patch Changes

- Updated dependencies [ddb6d7d]
  - @backoffice/domain@0.19.0
  - @pauseai-es/site-ui@0.11.1

## 0.15.0

### Minor Changes

- 05aa121: Scenes: a drawing in layers that moves as the page goes by, as a block of a page's text. Each layer stays, comes in,
  leaves, fades in or is uncovered. It's still and whole for whoever asks for less motion (content spec §4b, PLAN R126).

### Patch Changes

- db32cab: What the keyboard is on is marked without touching what is beside it, and the link to skip to the content looks like the
  rest of the site.
- Updated dependencies [db32cab]
- Updated dependencies [05aa121]
  - @pauseai-es/site-ui@0.11.0
  - @backoffice/domain@0.18.0

## 0.14.1

### Patch Changes

- Updated dependencies [6eaac1a]
  - @backoffice/domain@0.17.0
  - @pauseai-es/site-ui@0.10.1

## 0.14.0

### Minor Changes

- 641cb9e: The home page has a new kind of block, «Fotos de fondo»: up to eight photos behind the blocks chosen, which pass by
  themselves and stop with a button (content spec §3c). In Portada and in Menú y pie, «Publicar» pressed right after a
  save no longer publishes the version before it.
- 526cfc0: A picture says whose it is, with a link if there's one, and the site shows it wherever the picture is: under a page's,
  on the home page's photos, beside a quote's face (content spec §3). It's written once, in Imágenes or as it's uploaded,
  and the writing assistant brings it with those it adds. The home page's photos no longer have a field of their own for it.
- 7a67534: A page of the site has an index of its headings beside its text, «En esta página», which stays in sight as it's read;
  one with a single part, and a doubt's, is in the middle (content spec §4). The backoffice's preview shows it too.

### Patch Changes

- Updated dependencies [641cb9e]
- Updated dependencies [526cfc0]
- Updated dependencies [7a67534]
  - @backoffice/domain@0.16.0
  - @pauseai-es/site-ui@0.10.0

## 0.13.0

### Minor Changes

- 7bb9aac: A doubt is a kind of content, not a section of the backoffice: something new is a page or a doubt, and a page that
  shows doubts has them, by its own themes, where it's edited. The themes can be added, renamed, ordered and removed
  there, on the site at once, and more than one page may have its own. Each page also says whether its description is
  under its title or only for search engines and social networks. A change is no longer lost on the site when someone
  was visiting the page at that moment.

### Patch Changes

- Updated dependencies [7bb9aac]
  - @backoffice/domain@0.15.0
  - @pauseai-es/site-ui@0.9.0

## 0.12.0

### Minor Changes

- b30bc96: Every page of the site is light, as the doubts' already was: its title on the paper and its text on a white sheet, a
  section's as wide as the header. Each heading has an address of its own and is a link to it, so a link may lead to a part
  of a page. In the backoffice, the editor says which links lead nowhere, and which pages link to a heading that is no
  longer there; the writing assistant is told too.

### Patch Changes

- Updated dependencies [b30bc96]
  - @backoffice/domain@0.14.0
  - @pauseai-es/site-ui@0.8.0

## 0.11.0

### Minor Changes

- d2773cd: The page of the doubts is wide and light, as its prototype was: its title on the paper, its themes as small round
  buttons, and each doubt under its theme's name. A page in no section no longer has the site's name over its title, which
  the header says already. In the backoffice, where a link leads is found by typing part of the page's title or address.

### Patch Changes

- Updated dependencies [d2773cd]
  - @pauseai-es/site-ui@0.7.0

## 0.10.0

### Minor Changes

- 65a0e87: The site has pictures. In the backoffice, Imágenes keeps them: several uploaded at once, each with what is seen in it,
  drawn anew without what the file carried, with where each one is, and deleted once nothing has it. «Poner una imagen»
  puts one in a page or a doubt, with its caption, and the home page's quotes and outlets may have a portrait and a logo.
  Changes to them are seen in Cambios, and the writing assistant can put in its drafts the ones there are. They need a
  volume of their own in the deployment; without it, everything else works as before.

### Patch Changes

- Updated dependencies [65a0e87]
  - @backoffice/domain@0.13.0
  - @pauseai-es/site-ui@0.6.0

## 0.9.1

### Patch Changes

- a65fe08: What changes in a page is seen over the page itself, what goes struck through and what comes underlined, in its place
  (PLAN R115). It's there for every page and doubt: compared with what the site shows, with the version saved before where
  it shows none, or with any other one chosen. The list of changes is still there as the other way to see them. The site
  looks the same.
- Updated dependencies [a65fe08]
  - @pauseai-es/site-ui@0.5.0

## 0.9.0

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
  - @backoffice/domain@0.12.0
  - @pauseai-es/site-ui@0.4.0

## 0.8.2

### Patch Changes

- da87c4e: Páginas shows a page as it is on the site, menu and footer around it, on a computer or a phone, and lists what a version
  would change there, word by word (PLAN R112). The site and the staff app draw a page with the same code; the site looks
  the same. The list of pages says each one's description.
- Updated dependencies [da87c4e]
  - @backoffice/domain@0.11.2
  - @pauseai-es/site-ui@0.3.0

## 0.8.1

### Patch Changes

- 560e45a: The site's pages have their addresses in Spanish (`/propuesta`, `/privacidad`, `/riesgos/noticias-falsas`…), and the
  English ones they came with redirect to them, as do the others the current site redirects to a kept page (PLAN D12). The
  writing assistant is told to propose them in Spanish.

## 0.8.0

### Minor Changes

- 8d3f86f: Visits can be counted by a self-hosted Plausible, without cookies (`analytics` in the chart's values): pages, links to
  other sites, downloads and forms, as the current site does. Its code is the site's own, so nothing else loads; without
  the setting, nothing changes (PLAN Q5).

## 0.7.0

### Minor Changes

- 4d3a41c: A section's page says in which order the site shows the pages under it: moved up or down in the editor's preview, and
  kept in its text as `::subpaginas{orden="…"}` (PLAN R111). Without an order they go by their title, as before.

### Patch Changes

- c8ea25f: A new version of the site that starts before the new backoffice does no longer keeps the old one's answer for an hour,
  not ready meanwhile: an answer it can't read is asked for again past the cache.

## 0.6.0

### Minor Changes

- d84fb6f: Menú y pie is edited on the site's own header and footer: press a thing to change it, drag it to move it, within a group
  and between them too, and "+" adds one. Any link or group can be highlighted, several at once. The footer's icons are any
  of Font Awesome's free ones, searched in Spanish, each with its name. The site shows the same menu and footer as before
  (PLAN R110).

### Patch Changes

- Updated dependencies [d84fb6f]
  - @pauseai-es/site-ui@0.2.0

## 0.5.4

### Patch Changes

- f6df978: The site's menu, footer and channels are only the backoffice's: the list the code kept for before the first version is
  gone, now that there is one (PLAN R108).

## 0.5.3

### Patch Changes

- 691d6fc: Rebuilt with the build settings every app shares, which lose a test's variable. Nothing changes on the site.

## 0.5.2

### Patch Changes

- 9dd87bc: Rebuilt with the library it shares with the backoffice, which loses the bot's sync command. Nothing changes on the site.

## 0.5.1

### Patch Changes

- 6092005: A page's white sheet is as wide as its text and stands in the middle, instead of leaving a third of it empty; the cards
  of the pages under one fill the same width.

## 0.5.0

### Minor Changes

- 311ce28: The menu, the footer, the channels and the notice over the header are the backoffice's, and no link leads to a page
  that isn't published. `/riesgos` is a page like any other. The site shows its last good copy when the backoffice
  doesn't answer, and a new version takes no visitors until it has read everything it shows.

## 0.4.0

### Minor Changes

- d78f252: Every page has its own card when its link is shared: its title, as large as it fits, with the brand's mark or, for the
  risks that have one, their illustration. Drawn on the server from the published title, so a new page has one without
  anybody making it. A preview's links have cards too: who draws them may read it, search engines still may not. The site
  has its icon in the browser's tab and on a phone's home screen.

### Patch Changes

- f4ee714: The images no longer have npm, which they never ran: 23 of the 24 high vulnerabilities a scan found in each were npm's
- 8744575: Dependencies bump

## 0.3.0

### Minor Changes

- 6bb09a9: The new look: ink on warm paper, white sheets, dark title bands, the brand's typefaces and logo. The association's
  channels are icons in the footer, WhatsApp among them; the menu closes once a link in it is followed, on a click
  elsewhere and on Escape, and is one button on a phone; the footer ends the window on a short page.

## 0.2.0

### Minor Changes

- 49082c6: The site's image and Helm chart: a Next.js standalone server, its root filesystem read-only, the pages it renders kept
  in memory; the chart's deployment refuses to render without the backoffice's address and the shared secret, a route
  for the site's hosts, and a network policy that lets in only the gateways and the backoffice's refresh call, and out
  only to the backoffice's site port. `noindex` makes a preview. The release builds it from now on.

### Patch Changes

- 0f262ee: Dependencies bump
- 1cdd1fd: Dependencies bump
- Updated dependencies [0f262ee]
- Updated dependencies [1cdd1fd]
  - @backoffice/domain@0.11.1

## 0.1.0

### Minor Changes

- 4e75a8a: The new pauseai.es, first version (PLAN, phase 4, step 5): the current site's look as Panda tokens, its header and
  footer; pages and articles read from the backoffice's site routes and rendered on the server, kept until it says they
  changed; old addresses redirected, dropped ones 404; the refresh call; a preview that search engines are told to skip.

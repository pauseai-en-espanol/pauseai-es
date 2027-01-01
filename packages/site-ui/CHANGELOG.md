# @pauseai-es/site-ui

## 0.18.1

### Patch Changes

- af59158: Dependencies bump
- Updated dependencies [af59158]
  - @backoffice/domain@0.27.1

## 0.18.0

### Minor Changes

- 1b33d73: Everything on the site is a page. Each section chooses whether its pages are seen as cards or as questions, and any page
  may have a theme of its section, a short answer, how it's usually said, sources and search words.
- d84b6d1: The outlets that wrote about it go by in one line without an end, the links to see more are beside their titles on a
  computer, and the scroll bars are the site's orange.
- 480c15a: The site has a search, in its header and on a page of its own, in every language, and a sitemap for search engines. Each
  page says whether they find it.

### Patch Changes

- Updated dependencies [1b33d73]
- Updated dependencies [480c15a]
  - @backoffice/domain@0.27.0

## 0.17.1

### Patch Changes

- Updated dependencies [dbc3e97]
  - @backoffice/domain@0.26.0

## 0.17.0

### Minor Changes

- e6d4915: The menu, the footer, the home page, the notices, the themes and what is seen in the pictures can be translated too, each
  language in a screen of its own, and the site says them in it

### Patch Changes

- Updated dependencies [e6d4915]
  - @backoffice/domain@0.25.0

## 0.16.0

### Minor Changes

- 24d99c0: The site can be read in Catalan, Galician and Basque, each once it's turned on in the backoffice: what is translated at
  its own address, and what isn't in Spanish, saying so

### Patch Changes

- Updated dependencies [c35ce77]
- Updated dependencies [24d99c0]
  - @backoffice/domain@0.24.0

## 0.15.0

### Minor Changes

- b30d175: The home page draws its percentages as people, of ten, and shows faces bigger and logos all as big as each other

### Patch Changes

- Updated dependencies [b30d175]
  - @backoffice/domain@0.23.0

## 0.14.0

### Minor Changes

- a56055a: Each page and doubt says how it was written and, if it's a translation, how it was translated: chosen in its editor and
  shown under its title, in place of the line some had by hand at their end. What a writing assistant saves never says
  that people wrote it, translated it or read it through.

### Patch Changes

- Updated dependencies [a56055a]
  - @backoffice/domain@0.22.0

## 0.13.0

### Minor Changes

- e090e12: The menu's groups have an arrow, open under their own button and may say what is behind each link, written in Menú y
  pie. The home page's photos begin with a different one on each visit.

### Patch Changes

- Updated dependencies [e090e12]
  - @backoffice/domain@0.21.0

## 0.12.0

### Minor Changes

- 8a7fea3: A page has a cover, chosen in its editor and seen there as it will be: it's on the cards that lead to the page and on
  the one shown when its link is shared, and a section is shared with those of its pages.

### Patch Changes

- Updated dependencies [8a7fea3]
- Updated dependencies [8a7fea3]
  - @backoffice/domain@0.20.0

## 0.11.1

### Patch Changes

- Updated dependencies [ddb6d7d]
  - @backoffice/domain@0.19.0

## 0.11.0

### Minor Changes

- 05aa121: Scenes: a drawing in layers that moves as the page goes by, as a block of a page's text. Each layer stays, comes in,
  leaves, fades in or is uncovered. It's still and whole for whoever asks for less motion (content spec §4b, PLAN R126).

### Patch Changes

- db32cab: What the keyboard is on is marked without touching what is beside it, and the link to skip to the content looks like the
  rest of the site.
- Updated dependencies [05aa121]
  - @backoffice/domain@0.18.0

## 0.10.1

### Patch Changes

- Updated dependencies [6eaac1a]
  - @backoffice/domain@0.17.0

## 0.10.0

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

## 0.9.0

### Minor Changes

- 7bb9aac: A doubt is a kind of content, not a section of the backoffice: something new is a page or a doubt, and a page that
  shows doubts has them, by its own themes, where it's edited. The themes can be added, renamed, ordered and removed
  there, on the site at once, and more than one page may have its own. Each page also says whether its description is
  under its title or only for search engines and social networks. A change is no longer lost on the site when someone
  was visiting the page at that moment.

### Patch Changes

- Updated dependencies [7bb9aac]
  - @backoffice/domain@0.15.0

## 0.8.0

### Minor Changes

- b30bc96: Every page of the site is light, as the doubts' already was: its title on the paper and its text on a white sheet, a
  section's as wide as the header. Each heading has an address of its own and is a link to it, so a link may lead to a part
  of a page. In the backoffice, the editor says which links lead nowhere, and which pages link to a heading that is no
  longer there; the writing assistant is told too.

### Patch Changes

- Updated dependencies [b30bc96]
  - @backoffice/domain@0.14.0

## 0.7.0

### Minor Changes

- d2773cd: The page of the doubts is wide and light, as its prototype was: its title on the paper, its themes as small round
  buttons, and each doubt under its theme's name. A page in no section no longer has the site's name over its title, which
  the header says already. In the backoffice, where a link leads is found by typing part of the page's title or address.

## 0.6.0

### Minor Changes

- 65a0e87: The site has pictures. In the backoffice, Imágenes keeps them: several uploaded at once, each with what is seen in it,
  drawn anew without what the file carried, with where each one is, and deleted once nothing has it. «Poner una imagen»
  puts one in a page or a doubt, with its caption, and the home page's quotes and outlets may have a portrait and a logo.
  Changes to them are seen in Cambios, and the writing assistant can put in its drafts the ones there are. They need a
  volume of their own in the deployment; without it, everything else works as before.

### Patch Changes

- Updated dependencies [65a0e87]
  - @backoffice/domain@0.13.0

## 0.5.0

### Minor Changes

- a65fe08: What changes in a page is seen over the page itself, what goes struck through and what comes underlined, in its place
  (PLAN R115). It's there for every page and doubt: compared with what the site shows, with the version saved before where
  it shows none, or with any other one chosen. The list of changes is still there as the other way to see them. The site
  looks the same.

## 0.4.0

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

## 0.3.0

### Minor Changes

- da87c4e: Páginas shows a page as it is on the site, menu and footer around it, on a computer or a phone, and lists what a version
  would change there, word by word (PLAN R112). The site and the staff app draw a page with the same code; the site looks
  the same. The list of pages says each one's description.

### Patch Changes

- Updated dependencies [da87c4e]
  - @backoffice/domain@0.11.2

## 0.2.0

### Minor Changes

- d84fb6f: Menú y pie is edited on the site's own header and footer: press a thing to change it, drag it to move it, within a group
  and between them too, and "+" adds one. Any link or group can be highlighted, several at once. The footer's icons are any
  of Font Awesome's free ones, searched in Spanish, each with its name. The site shows the same menu and footer as before
  (PLAN R110).

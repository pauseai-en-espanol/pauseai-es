# Content: the site's pages, written and published in the backoffice

- **Status:** Drafted 2026-12-05 in pauseai-es's docs, its questions decided by Dani on 2026-12-07 (§9; pauseai-es PLAN
  D11), moved here as building started. **Steps C1 to C4 built** (§8): C1 (migrations `20261207100000` to `100200`, the
  staff API, the body's check), C2 (publishing, the editor) and C3 (redirects and moving, the site's functions, routes
  and port, the refresh call). C4 (pictures) built 2026-12-28.
- **Relates to:** pauseai-es [ADR-0003](../../../../docs/adr/0003-site-content.md) (content in the backoffice),
  [ADR-0004](../../../../docs/adr/0004-technology-and-conventions.md) (the site's stack), the
  [inventory](../../../../docs/site/inventory.md) (what moves) and [PLAN](../../../../docs/PLAN.md) phase 4; here,
  [ADR-0001](../adr/0001-hosting-and-delivery.md) (jobs), [ADR-0002](../adr/0002-authorization-and-data-protection.md)
  (roles, RLS, audit, public surfaces), [data model](data-model.md), [personal data](personal-data.md) §9b, and
  [PLAN](../PLAN.md) M7

## 1. What it covers

The team writes the site's pages in the backoffice, schedules or publishes them, and the site shows
what is published, within seconds, without a deploy. The backoffice keeps every version, who made it, and who
published what when. Redirects live there too, for the address a page leaves behind when it moves: never for dropped
content, which answers 404 (pauseai-es PLAN D10).

Not covered here: the site's design (pauseai-es PLAN, phase 4, step 2), the join form (its Q2), analytics (its Q5).

## 2. Who

Two module roles, as `tesoreria` was added for the books (C-Q1, decided: publishing by role). **`redaccion`** writes;
**`publicacion`** decides what the site shows. Roles combine: whoever holds both publishes their own work. An admin has
neither by being one, and holds one of the two to work on the site (PLAN R105). Both see the team, as every staff
member does, and nothing else outside the content.

| Who                   | Reads and saves drafts | Publishes, schedules, withdraws | Redirects (C3) | Pictures (C4)               |
| --------------------- | ---------------------- | ------------------------------- | -------------- | --------------------------- |
| `redaccion`           | yes                    | no                              | no             | adds, describes and deletes |
| `publicacion`         | yes                    | yes                             | yes            | adds, describes and deletes |
| Admins, others, bot   | no                     | no                              | no             | no                          |
| The site (read route) | published only         | no                              | read           | those what it shows has     |

Whoever has one of the two may also connect **a writing assistant** of their own, in Ajustes
([ADR-0008](../adr/0008-writing-assistant.md)): a program that reads the pages, the home page (§3c), the menu
(§3b) and their translations (§3f) and saves drafts of them in their name, never publishes, and never sees a byline or
anything about anyone. It also sees which pictures there are and adds others, to put them in a
draft; it describes none anew and deletes none.

In the staff app's menu, the Web group (Páginas, Portada, Imágenes, Menú y pie, Fuentes, Avisos) is for whoever holds
`redaccion` or `publicacion`, who are also the only ones its pages, the API and the database let in. An admin who opens
`/contenido` without either is told where to give themselves one: Equipo.

Publishing is writing to `app.content_publications` (§3), which only `publicacion` may write: who may
publish is a policy, and no rule inside a trigger needs to know a role.

## 3. Tables

All in `app`, under the new-table checklist (CONTRIBUTING.md): RLS through `staff_can`, explicit grants,
`private.stamp`, `private.audit`, an RLS matrix entry, data-rule tests (`packages/db/tests/content.spec.ts`) and
mutations (`scripts/mutations/content.json`). Nothing is deleted, but a picture that nothing has (`app.content_images`).

### `app.content_items`: the pages (C1, built)

| Column                     | Type               | Notes                                                                    |
| -------------------------- | ------------------ | ------------------------------------------------------------------------ |
| `id`                       | `uuid`             | `uuidv7()`                                                               |
| `kind`                     | `app.content_kind` | `page`, whatever is written: on its way out (PLAN R144)                  |
| `path`                     | `text`             | Unique: `/pausa`, `/riesgos/empleo`; lower case segments, single hyphens |
| `language`                 | `text`             | `es`, or the language it's translated to: `ca`, `gl` or `eu` (§3f)       |
| `translation_of`           | `uuid`, null       | What it translates; null for what is in Spanish                          |
| `created_by`, `created_at` | as everywhere      | Stamped                                                                  |

Its language and what it translates are fixed once written. An address is in Spanish (pauseai-es PLAN
D12), a translation's in its own language and under it (`/ca/proposta`). Publicación may move it to another,
and its old address then redirects to the new one, in the same transaction (`app.redirects`, below).

### `app.content_revisions`: every saved version, append-only (C1, built)

| Column                                            | Type          | Notes                                                                  |
| ------------------------------------------------- | ------------- | ---------------------------------------------------------------------- |
| `id`                                              | `uuid`        | `uuidv7()`; the latest of an item's is its draft                       |
| `item_id`                                         | `uuid`        | Its item                                                               |
| `title`, `description`                            | `text`        | `description` is what search engines and social cards show             |
| `body`                                            | `text`        | Markdown with named blocks (§4), which the API checks; at most 200,000 |
| `happened_on`                                     | `date`, null  | Unused: an article's day, on its way out (PLAN R144)                   |
| `byline`                                          | `text`, null  | Optional (C-Q2): a name, with the person's agreement; `personal data`  |
| `description_shown`                               | `boolean`     | Whether the page has its description under its title too; it does      |
| `findable`                                        | `boolean`     | Whether the site's search and search engines find it (§6); they do     |
| `cover_image`, `cover_x`, `cover_y`               | null          | Its cover, a picture of §3, and the point that stays in sight, 0–100   |
| `written_by`, `translated_by`                     | `text`, null  | How it was made (§3e); null where nobody has said it                   |
| `theme_id`                                        | `uuid`, null  | The theme it's under, one of its section's (§3d)                       |
| `theme`, `claim`, `answer`, `sources`, `keywords` | `text`, null  | What it says besides its text (§3d)                                    |
| `translated_from`                                 | `uuid`, null  | The version of its original a translation's was made from (§3f)        |
| `channel`                                         | `text`        | `web`, or `assistant` for a writing assistant's (ADR-0008); stamped    |
| `created_by`, `created_at`                        | as everywhere | Stamped                                                                |

`private.forbid_mutation()` on `UPDATE`, `DELETE` and `TRUNCATE`, the owner included, and an entry in the catalog
test's `APPEND_ONLY`: undoing is publishing an earlier revision again, never editing one.

### `app.content_publications`: what the site shows of an item (C1, built)

A row once the item is first published or scheduled; `publicacion` writes it, both roles of §2 read it.

| Column                     | Type                | Notes                                                        |
| -------------------------- | ------------------- | ------------------------------------------------------------ |
| `item_id`                  | `uuid`              | Primary key: the item                                        |
| `published_revision_id`    | `uuid`, null        | What the site shows; null once withdrawn                     |
| `published_at`             | `timestamptz`, null | When what the site shows last changed: set by the database   |
| `scheduled_revision_id`    | `uuid`, null        | What goes live at `publish_at`, both or neither              |
| `publish_at`               | `timestamptz`, null | In the future when set or moved                              |
| `updated_by`, `updated_at` | as everywhere       | Stamped: who last published, scheduled or withdrew, and when |

Both revisions are foreign keys on `(item_id, revision)`, so a publication only ever shows or schedules a revision of
its own item. `published_at` is the database's: now when what is shown changes, null when withdrawn, unchanged
otherwise. A schedule already due that the job (C5) hasn't acted on yet doesn't block other changes.

### `app.content_images`: the pictures there are (C4, built)

| Column                     | Type          | Notes                                                                                                   |
| -------------------------- | ------------- | ------------------------------------------------------------------------------------------------------- |
| `id`                       | `uuid`        | What a page names it by, `imagen:<id>`, and its folder on the volume                                    |
| `alt`                      | `text`        | What is seen in it (WCAG 2.2 AA), on one line, up to 300; `''` on purpose for one that only decorates   |
| `credit`                   | `text`        | Whose it is, as it's read beside it: "Foto: Persona de ejemplo"; on one line, up to 200; personal data  |
| `credit_url`               | `text`        | Where to find them, `https`, up to 500: what their words lead to; only with them; personal data         |
| `width`, `height`          | `integer`     | Of the widest it's kept in, fixed once written; the others follow from it (`@backoffice/domain/images`) |
| `channel`                  | `text`        | `web` or `assistant`, stamped: which way it came                                                        |
| `created_by`, `created_at` | as everywhere | Stamped                                                                                                 |

- **Uploading** (`apps/api/src/content/image-routes.ts`; `image-adding.ts` for both ways in) takes JPEG, PNG, WebP or
  AVIF, 20 MB at most, and draws it anew, as WebP and in a few widths, never on request. Nothing of the file it came in
  is kept, neither where a photo was taken nor with what. A GIF is refused, since it would stop moving, and so is an
  iPhone's HEIC, which the drawing library doesn't read; Safari turns it into a JPEG by itself when it's chosen. One is
  drawn at a time, whoever asks, and there's a limit of pixels for each kind, for the API not to run out of memory.
- **Its files are on a persistent volume** that the API alone mounts (`IMAGES_ROOT`; C-Q5), behind a small interface
  (`image-store.ts`), so moving them elsewhere changes one module. The backups must copy it. They are written before the
  row, so a row never names a picture that isn't there. Without the volume nothing can be uploaded, the library says so,
  and the rest goes on.
- **What a picture says of itself** is where each use starts: a page may say it another way, since the same photo may be
  there for something else. A quote's portrait and an outlet's logo have the library's words.
- **One is deleted only when nothing has it:** the trigger `image_is_unused` looks in the latest version of each page
  and home page and in the one the site shows or will show, and Imágenes says which they are. An older version
  that had it is left without it, and says so where it was. A version can't be saved with one that is gone
  (`images_are_there`).
- **A writing assistant adds them too** ([ADR-0008](../adr/0008-writing-assistant.md)), in its person's name, by the same
  rules; Imágenes says which ones it added.
- **Whose a picture is, is said once, in it** (PLAN R122), and the site shows it wherever the picture is, as it was
  written: under a page's, after its caption, unless the caption says it already; in brackets after one among words; on
  the home page's photos; under whoever said a quote, after their portrait. An outlet's logo has none beside it: it's
  the outlet's own mark. Changing it changes them all at once.
- **A page's cover** (PLAN R130) is a picture of the library's on the cards that lead to the page (`subpaginas`) and on
  the one shown when its link is shared (§6). It counts as a use of its picture, as one in the text does; and it has a
  point, in hundredths of its width and its height, that stays in sight however it's cropped, since each place has
  another shape. It has no words of its own to whoever can't see it: the title beside it is the card's name.
- **A picture of people that can be told apart** needs their agreement, as anywhere, and one someone else made, its
  licence, which may be said with whose it is; the backoffice doesn't record that either was given (C-Q3).

In the staff app, **Imágenes** has them all, the last added first, with what is seen in each, whose it is, where it is
and a search by those words. Several can be added at once: each asks what is seen in it before it goes, and whose they
are is written once for all of them. Whose it is asks for the name alone, with the word before it chosen beside it
("Foto", "Ilustración", "Fuente" or none), and says how the two will be read, which is what is kept (PLAN R124). In a
page's editor,
**Poner una imagen** shows the same library in a dialog, and puts the one chosen where the cursor is, in a paragraph of
its own, with a caption if it needs one; a new one can be added from there.

### `app.redirects` (C3)

| Column                   | Type          | Notes                                              |
| ------------------------ | ------------- | -------------------------------------------------- |
| `from_path`              | `text`        | Unique, fixed once written; never a page's address |
| `to_path`                | `text`        | A page's address: the one it leads to              |
| `created_*`, `updated_*` | as everywhere | Stamped                                            |

Always permanent (308), and only from an address the site had to where its page now is: dropped content answers
404 (pauseai-es PLAN D10). A redirect never starts at a page's address and always leads to one, and no page takes an
address that redirects, so none chains and none leads nowhere (pages are never deleted). Moving a page redirects its
old address to the new one and sends what led to the old address on to the new one too; moving it back where a
redirect started removes that redirect. Redacción reads the redirects; Publicación adds and removes them in
the staff app (Páginas › Redirecciones), and move a page from its own screen.

## 3b. What surrounds the pages: menu, footer, notices

Agreed with Dani on 2026-12-27, once the site's preview showed a menu fixed in its code, seven of its links leading to
pages nobody had written: whatever a visitor reads or presses is written in the backoffice, and the site's code keeps
the design and the kinds of block. In the staff app, the Web group is **Páginas** (with a link to **Redirecciones**),
**Portada** (§3c), **Imágenes** (§3), **Menú y pie**, **Fuentes** (§3c) and **Avisos**.

- **One kind of thing to write: a page.** News stays on Substack. A **section** is a page that shows those under its
  address (`/riesgos`, `/riesgos/empleo`), by the block `subpaginas` (§3d, §4), so `/riesgos` is a page like any other.
  The label over a page's title is its section's, a link to it.
- **The menu, the footer and its icons** are one document, saved in versions and published like a page
  (`app.site_navigation_revisions`, append-only; `app.site_navigation_publication`, one row, Publicación's). A link
  names one of the pages by its id, or another site by its `https://` address. The site gets the published version with
  the pages' addresses in the ids' place: a page that moves keeps its links, and **a link to a page the site doesn't
  show isn't shown either**, nor a group left with none, so the menu can't lead nowhere. The first version
  is a migration's (`navigation_first_version`, PLAN R108), so none of these links is in the code.
  - Any link, and any group of the menu, may be **highlighted** (`highlighted`, "Destacado"): it looks like a button,
    whatever colour the site gives one, and there may be several. A column of the footer may not.
  - A link in a group of the menu may say **what is there** in a few words (`text`, "Descripción corta", up to 80
    letters), under its name in the list the group opens. Nowhere else is there room for it, a phone's menu included,
    where the whole of it is one list; a link taken out of its group loses it on saving.
  - An **icon** is a drawing, a name and an address: another site, an email address or a telephone. The drawing is any
    of Font Awesome's free ones, named by style and name (`brands/whatsapp`, `solid/envelope`), and the same one may be
    there twice. Its name is what a screen reader says and a pointer shows.
  - Versions saved until 2026-12-28 had one highlighted entry, a button of the footer's own and channels without a name
    (PLAN R110). They are never rewritten: `currentNavigation` reads them as one is now.
- **The menu's groups say they are one** (PLAN R133): an arrow beside the name, which turns as the list opens, under
  its button, or back from the button's end near the page's own. They open on a click, or with the keyboard, never by
  passing over them. A link to another site has an arrow too, which a screen reader reads as "en otra web".
- **Menú y pie is the site's own header and footer, edited in place** (PLAN R110). The site and the staff app draw them
  with the same code (`packages/site-ui`), so what is edited is what a visitor gets.
  - Pressing a thing opens its panel beside it (along the foot of a phone's screen): its name, where it leads, whether
    it's highlighted, moving it and removing it. A "+" is wherever something can go. With a mouse, things are dragged:
    within the menu or a group, from one to another, into the footer, and beside a group or into it. The panel's
    buttons and "Está en" do the same without dragging (WCAG 2.5.7).
  - Where a link leads, here, in Portada and in Avisos, is found by typing part of a page's title or address, accents
    or not; "Otra dirección", for another site, is always at the end of what is found.
  - **Ordenador** and **Móvil** show both sizes; **Ver como visitante** shows only what the site would, with no marks.
    Nothing is saved until **Guardar versión**, and **Deshacer** goes back a step.
  - What the site won't show yet says so on itself ("no sale todavía"). The editor warns, without refusing, when the
    footer has no link to the legal notice and the privacy policy, with a button that adds it, and when the menu is too
    long for a laptop's line.
  - The icons are found by their Spanish words (`packages/i18n`, `icons.es.json` and `brands.es.json`), or by browsing
    the whole catalogue.
- **What publishing would change is listed** under the editor, in Menú y pie and in Portada, while the latest version
  isn't the one the site shows (since 2026-12-31, PLAN R138); and on each version's own page, against the same one. A
  line for each thing, with where it is: a name, a link's address, a picture by what is seen in it, a block that comes,
  goes or changes places. It's worked out from the documents themselves, so no address changes without being there; if
  two versions differ in something no line says, it says that. Over the editor, a link to it, and that an assistant
  saved the draft, when one did (`channel`, as the pages').
- **A notice** (`app.site_notices`) is a line over the header, with a link or none, between two moments; the site shows
  one, the last to start. Publicación writes them, since each is on the site when its time comes; Redacción reads them.
  A visitor may close it, which their browser alone remembers, and it isn't shown on the page it leads to.
- **When the backoffice doesn't answer,** the site goes on showing the last good answer of everything it reads, and
  asks again every 30 seconds; a new process of the site takes no visitors until it has read it all once. What was
  withdrawn is forgotten as soon as the site reads that it's gone. The same goes for the pictures (PLAN R135): the site
  has a copy of each one it shows, served only while the backoffice doesn't answer, and forgets it a few seconds after
  nothing published has it.

## 3c. The home page and its feeds

Agreed with Dani on 2026-12-28, from a mock-up to click on (PLAN R113). The home page is blocks one under another,
written in **Portada**; what some of them show comes from elsewhere on its own, from the feeds in **Fuentes**. The code
keeps how each kind of block looks, and nobody chooses colours or layout.

**The document** (`app.site_home_revisions`, append-only; `app.site_home_publication`, one row, Publicación's) is saved
in versions and published as the menu is, by the same two roles. It names pages and feeds by id, so a page that moves
keeps its links; a link to a page the site doesn't show isn't shown (`resolveHome`, `@backoffice/domain/home`). The
first version is a migration's (`home_first_version`), so none of its words is in the site's code. The kinds of block:

| Block                    | What it is                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| `hero`, Cabecera         | The page's title, its opening text and up to four buttons. Always there, the first, and only one |
| `photos`, Fotos de fondo | Up to eight photos, from side to side of the page, behind the blocks chosen                      |
| `cards`, Tarjetas        | Short texts, each with a link or none                                                            |
| `news`, Novedades        | The latest of the feeds it names, newsletter, videos or any other                                |
| `events`, Eventos        | The next ones of the calendars it names                                                          |
| `quotes`, Citas          | What others said, with who and what they are, and their picture or none                          |
| `stats`, Cifras          | A big figure, what it's of, who measured it and, for a percentage, that many people drawn of ten |
| `press`, Prensa          | Outlets that wrote about it, each a link to its article, by its name or its logo                 |
| `letter`, Boletín        | An invitation to the newsletter: a link to its own site, which takes the address                 |
| `text`, Texto            | A title and Markdown, as a page's body (§4)                                                      |

- Every block but the first may be moved, **hidden** (it stays, out of the site) or taken out, and there may be several
  of a kind, 20 in all. Cards, news, events, quotes and figures say in **how many columns** they go on a computer; a
  narrower screen has those that fit.
- **News and events** say which feeds, how many things (up to 12) and how they look: carousel, grid or list. News also
  say **which come first**: one of each feed in turns, so one that publishes a lot doesn't cover the rest, or by date
  alone. A block may have a link to each of its feeds' own page, and another: beside its title on a computer, and under
  its things on a narrower screen, or where it has no title. With nothing to show it isn't on the page; an events block
  may say so instead.
- **Figures** may have their percentages drawn, `people`: ten people under each, as many in colour as it says and the
  next one by its share, made from the figure itself so they can't disagree (PLAN R137). Any other figure, "3 de 4",
  goes without. **Logos** are all given the same room, whatever their shape, so a long name isn't bigger than a short
  one (`packages/site-ui/src/sizes.ts`).
- **Outlets** that don't fit side by side go by in one line without an end (`packages/site-ui/src/EndlessLine.tsx`, PLAN
  R146): it moves by itself, slowly, is dragged with a finger or the mouse, and waits under either and while the keyboard
  is in it. A button stops it (WCAG 2.2.2). Each is there once: what goes out at one end comes in at the other. For
  whoever asks their device for less motion, or has no scripts, they are all in sight, on as many lines as it takes; and
  so they stay still while the page is edited.
- **Photos** are behind the blocks that follow them with `onPhotos`, however many, the first of the page included, and
  are as tall as those need; with none, they are photos alone. Each is a picture of the library's, which says whose it
  is (§3), with the part of it that is always in sight, since the screen crops it. They pass by themselves, every 4 to
  20 seconds, with buttons to stop them and to see another (WCAG 2.2.2); for whoever asks their device for less motion
  they don't start. Each visit begins with any of them, and the rest follow in their order (PLAN R134). Only the first
  is asked for with the page. On a phone, where what is over them is several screens
  long, they are never taller than the screen, and stay in sight as it goes by. What is written on them is light, over a
  veil that reads on the whitest photo (`packages/site-ui/src/contrast.spec.ts`); cards, long texts and logos keep their
  sheet. Hidden or taken out, what was over them stays on the page.
- **The carousel never moves by itself.** On a computer it has a button at each end, over the pictures; on a phone it's
  dragged, and the next card is in sight; the keyboard moves it too.

**Portada** is the site's own drawing, edited in place, as Menú y pie is (`packages/site-ui/src/Home.tsx`, which the
site draws it with): pressing a block, or its words, opens it in the panel beside, or along the foot of a phone's
screen. A "+" is wherever a block can go, and what to add opens beside the one pressed. The panel stays in sight as far
as the page goes, and its list has every block in order, to drag, or to move, hide and add with buttons (WCAG 2.5.7);
those over photos are under them, and a step or a drag past their ends takes one in or out. What is
unfinished, hidden or not on the site yet says so where it is, in words. Ordenador and Móvil, Ver como visitante,
Deshacer, Guardar versión and Publicar do what they do there.

**A feed** (`app.site_feeds`) is a YouTube channel's videos or its Shorts, a Substack, a Luma calendar, or any site's
RSS or Atom. Publicación adds one by pasting an address: the API finds what is there (`POST /api/feeds/find`) and says
what its latest things are called, to choose from. It has a name, which a visitor reads over each of its things. What
it brings is on the site as it comes, so all of it is Publicación's: adding, renaming, taking off, reading it now, and
**keeping a thing off the site**, which lasts however many times the feed is read. Redacción sees the feeds and
chooses among them in the blocks. A feed taken off is kept for the versions that name it, which go on without it.

- **Reading** is a job's (`site-feeds`, every half hour), and the API's own when one is added or Publicación asks. It
  runs without an actor, through two functions that reach these tables alone (ADR-0002 §7). Each reading replaces the
  copy (`app.site_feed_items`, up to 30 things); one that fails changes nothing, and Fuentes says why and since when.
- **What is kept** is a title, an address, a summary, a date, a place, and the picture: never an author, nor the people
  a calendar names. A picture is drawn anew by the API, at most 800 by 1,000, as WebP, without what the file carried
  (where it was taken, for one), and the site serves it: **a visitor's browser asks nothing of YouTube, Substack or
  Luma** until they press a link.
- **The way out** (`apps/api/src/feeds/fetch.ts`) takes `https` addresses on the internet at large alone, whatever name
  leads to them, each redirect checked again, with a limit of size and time; it says nothing of who asks. A feed's XML
  that declares entities is refused, and nothing it writes is taken as HTML.

## 3d. The sections, and what any page may say

Every page is of one kind (Dani, 2027-01-01: PLAN R144), and **a section is a page that shows those under it**: the block
`subpaginas` (§4) in its text makes it one, and says how they are seen and in what order. Anyone who writes may make one,
a page of frequent questions or of myths, say, without anything being built for it.

- **As cards** (`como="tarjetas"`, or nothing), the way of Riesgos: each page's cover, title and description, numbered.
- **As questions** (`como="preguntas"`), the way of Dudas: a list to look through, where each opens in its place with its
  short answer and a link to its page. It has a search, the section's themes to choose one, and "Una al azar", which
  repeats none until all have come out. All of it is in the page as it's served: without scripts, the questions are
  there and each can be opened.
- **The order** is the one given by moving them up and down in the preview; within each theme, where there are themes.

Dudas was the first of the second: what people usually say against a pause, each turned into a question with a short
answer (Dani, 2026-12-28: PLAN R114), from the association's list of classic counterarguments and the "Explorar las dudas"
prototype it gave rise to. It isn't a page with 24 headings: each is shared, corrected and published on its own.

**Any page, in whatever section, may say besides its text:**

| Column     | What it is                                                                                   |
| ---------- | -------------------------------------------------------------------------------------------- |
| `theme_id` | Its theme, one of its section's; `theme` keeps what it was called then                       |
| `claim`    | How what it answers is usually said ("Bastaría con desenchufarla"); up to 200                |
| `answer`   | The short answer: about a hundred words, 3,000 letters at most; Markdown without blocks      |
| `sources`  | Where it comes from, with the credit and licence of what it adapts; up to 5,000; as `answer` |
| `keywords` | Words people look for it with that aren't in it; up to 300; never drawn                      |

All are optional. Its page has them where they go: how it's said under the title, the short answer over the text, the
sources after it, and the others of its theme. What search engines and social cards say of it is its description or,
without one, the start of its answer. One in a section of questions leads back to all of them.

- **The themes are a section's** (`app.section_themes`; Dani, 2026-12-28: PLAN R118), and optional. Each has a name of up
  to 60 letters, no two alike in a section, and a place among them. They are managed on the section's own screen, with
  each one's pages under it:
  - **What changes there is on the site at once,** without a version: a theme renamed has its new name in all its
    pages. So Publicación renames, orders and removes them; Redacción may add one, which the site doesn't show until a
    page is published under it.
  - **One that a page has isn't removed,** by its draft or by what the site shows of it: its pages go to another first.
    It's never deleted, since older versions are under it, and none of those is shown again once it's gone.
  - **A page's theme is one of its section's** (the trigger `theme`), so a page moved to another section is under none
    until it's given one there. Those under none are last, under "Otros temas" where others have one.
- **A section's page is to look through, not to read** (Dani, 2026-12-28: the prototype's first option), so its sheet is
  as wide as the header. Having the block is what makes it so (`isToLookThrough`).
- **The search of a section of questions** is the browser's, since they are few and all there: by the start of each word,
  without accents or plurals, those with every word first, and what is in the question, how it's said, its theme or its
  search words before what is in its answer (`packages/domain/src/section-pages.ts`). It compares words as the whole
  site's does (§6, `search.ts` there). What is looked for is told to nobody.
- **In the staff app,** the editor is the same for all, and asks first for what the page's section needs: a question, its
  theme and its short answer in a section of questions, and a title, a description and a text anywhere else. The rest is
  folded under them. A new page starts by where it goes, which its address then starts with. Páginas says beside a section
  of questions how many it has and how many have something unpublished, and leads to them; any other page is a line there.
- **The page of arguments (`/contraargumentos`) became `/dudas`** by a migration (`doubts_address`), its links and its old
  address with it. Its block, `::dudas`, is still taken for what it now is, `subpaginas` as questions.

## 3e. How a text was made

The site says of each page how it was written and, if it's a translation, how it was translated (Dani,
2026-12-31: "tagging of the pages (100% human, ai generated, 100% human+ai translations)"; PLAN R136). It took the place
of a line some pages had by hand at their end.

| `written_by`     | What the site says                    | When                                                       |
| ---------------- | ------------------------------------- | ---------------------------------------------------------- |
| `people`         | Escrito por humanos                   | No AI wrote any of it                                      |
| `people_with_ai` | Escrito por humanos con ayuda de IA   | People wrote it; an AI corrected, shortened or arranged it |
| `ai_reviewed`    | Escrito con IA y revisado por humanos | An AI wrote it, and someone read it all and answers for it |
| `ai`             | Escrito con IA                        | An AI wrote it, and nobody has read it all yet             |

| `translated_by` | What the site says                      | When                                                               |
| --------------- | --------------------------------------- | ------------------------------------------------------------------ |
| `people`        | Traducido por humanos                   | With whatever dictionary or program, someone translated it         |
| `ai_reviewed`   | Traducido con IA y revisado por humanos | An AI translated it, and someone compared it all with the original |
| `ai`            | Traducido con IA                        | An AI translated it, and nobody has compared it yet                |

- **They're two things,** since a text people wrote may be translated by an AI: "Escrito por humanos" and "Traducido
  con IA". One that isn't a translation says the first alone.
- **It's each version's,** so it changes with the text, and an earlier version shown again says what it said. A version
  that says nothing of it keeps what the one before said.
- **What nobody has said isn't shown.** Saying it isn't required to publish, and nothing guesses it: Páginas says which
  pages lack it, "Sin decir".
- **The writing assistant never says people did something** (ADR-0008): that they wrote a text alone, translated it or
  read it through. A version of its, whatever it changed, takes "Escrito por humanos" to "con ayuda de IA", and
  "revisado por humanos" away; in a translation, only what is said of the translation changes. A constraint keeps it
  so, whatever the API does. Whoever has read what it did says it in the editor.
- **It's under the title,** after the description, in words with an icon beside them: never by the icon or a colour
  alone. A page's drawing has it, so the staff app's preview does too (`packages/site-ui`, `Made.tsx`).

## 3f. The languages

The site is written in Spanish and translated to Catalan (one text for Valencian too), Galician and Basque
(pauseai-es ADR-0005; PLAN R139). **A translation is an item of its own** that says which page it translates, one for
each language: the editor, the versions, «Cambios», publishing and moving are the same for it.

- **Each of its versions says which of its original's it was made from.** What isn't words is the original's, whatever is
  sent: its cover, its theme, whether the description shows, and how it was written. How it was translated is its own,
  and has to be said.
- **It's behind** (`private.words_have_changed`) while the site shows its original in other words than those it was made
  from: its title, description, text, or what else it says (§3d). A new cover, theme or label leaves none behind. It's
  behind from the moment the Spanish is published, not while it's a draft.
- **It starts as a copy of the Spanish,** to be written over, so its pictures, blocks and links stay where they are; what
  is still word for word as in Spanish is listed under the text, and stops nothing, since a quote may stay as it is. Its
  address comes from its title, under its section's own translation where there is one.
- **Its editor has the Spanish beside it** instead of the preview, which is in «Vista previa»: as the site shows it or,
  while it shows none, its draft. Above, what changed there since, and a tick for whoever translates to say that the
  translation has it. Saving without it changes the words and leaves it behind.
- **Páginas has a row for each page in Spanish,** with the languages it's in once there's any, what each needs (sin
  publicar, con cambios sin publicar, por actualizar), and how many are behind. A page's own screen has them all in
  «Idiomas», with where to start each. A translation is in its page's row.
- **Links stay with their Spanish address,** in the text and in what offers them: the site takes them to the translation
  where there's one.
- **The writing assistant** (ADR-0008) reads a page beside its translation, with what changed in Spanish since, and saves
  drafts of it and of the short texts below, always as translated by AI. It needs no key of Claude's: it's the program its
  person already uses. It doesn't get the notices nor the feeds' names, which a person translates.

**The site is offered in a language once Publicación says so,** in «Idiomas de la web» (`site_languages`), which says how
much of the site is in each and how much is behind. Until then no visitor finds its translations, though they are
published: neither they, nor their place in a list, nor their pictures, nor the addresses they had. From then on:

- **A page is in its languages, each at its own address,** and says which it's in and, to search engines, where the
  others are. The button in the header leads to the page in each language, or to that language's home page where it
  isn't in it yet, which it says.
- **What isn't translated is still there,** in Spanish: a link to it says so («ES», in words for a screen reader), and so
  does its place in its section.
- **A link leads to the translation** where there is one, and to the same part of it: `/propuesta#como-se-vigila` is the
  heading in the same place, if the two have as many; the start of the page if they don't.
- **A translation that is behind says so** under how it was made, and leads to the Spanish one. It's shown all the same.
- **One whose original isn't on the site isn't either,** whatever its own publication says.
- The site's own words (its buttons, its search, what a page's label says) are in each language, in its code.

**What the site says besides its pages** (the menu, the footer, the home page, the notices, the themes and what is seen
in the pictures) isn't copied for each language: a translation is kept by its words in Spanish (`site_texts`; PLAN R141),
and put in their place wherever they are.

- **One screen for each language,** from «Idiomas de la web»: every text the site has, or a draft would give it, beside
  its translation, in the site's order; what is missing first said and then listed alone, if wanted. A text is asked for
  once, however many places have it. Not asked for: a network's name, a newspaper's, a figure.
- **It's saved as a draft,** for whoever goes on, and is the site's when Publicación publishes it, all of it at once.
  Saving is refused, whole, when somebody changed one of them since it was read, so nobody's words are lost.
- **A text that changes in Spanish has no translation** until somebody gives it one: it's in the list again, with what it
  said before and how that was translated, to start from. The old translation is kept, and is back if the text is.
- **What is left is said where the Spanish is changed** (Páginas, Portada, Menú y pie and Avisos): how many texts of each
  language the site is offered in, with the way to them.
- **A piece changes language once all its words have:** an entry of the menu with its list, a column of the footer, a
  block of the home page. Until then it's whole in Spanish, and says so to a screen reader; half in each would be worse.
- **What is seen in a picture** is asked for where a page in that language has the picture and doesn't say it, and for the
  home page's photos.
- **News, videos and events** stay in the language they were published in, marked as Spanish.

**«Traducir con IA»** ([ADR-0009](../adr/0009-translating-with-claude.md)) is in a translation's editor and among the
short texts, once the API has a key for it. It fills the fields and saves nothing: whoever translates reads it, corrects
it and saves it, as «Traducido con IA» unless they say otherwise.

- **A new translation, or one that is up to date,** is translated whole. Where there's something written it asks first.
- **One whose Spanish has changed** is brought up to date («Poner al día con IA»): only what follows from the change is
  replaced, every other word stays as people left it, and «La traducción ya recoge estos cambios» is ticked.
- **The short texts** that are missing are filled («Traducir con IA lo que falta»); those that have something stay.
- **«Deshacer»** puts everything back as it was. If somebody writes while it's being translated, it asks before writing
  over that.
- **Links, pictures and blocks** are checked against the Spanish. If they still differ after a second try, the editor
  says so.
- It says the site's names and titles as its translations already do, so one page's words match another's.

## 4. Writing: Markdown and named blocks

The body is Markdown (CommonMark and GFM tables), the format the current pages are in, plus a fixed set of named
blocks for what Markdown can't say, in the directive syntax:

```markdown
:::recuadro{titulo="¿Qué es la interpretabilidad?"}
Texto del recuadro, en Markdown.
:::

::formulario-inscripcion

![Manifestación en Madrid](imagen:0193b3c2-… 'Foto: [Persona de ejemplo](https://ejemplo.test/), CC BY 4.0')
```

| Block                     | What the site renders                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| `recuadro`                | The info box of the current risk articles                                                   |
| `formulario-inscripcion`  | The join form (Global's embed until pauseai-es PLAN Q2 is decided)                          |
| `subpaginas`              | The published pages right under this one's address, as its `como` and its `orden` say (§3d) |
| `video`                   | A YouTube video, loaded only when played (no third-party request before)                    |
| `cita`                    | A quote with its source                                                                     |
| `escena`                  | A drawing in layers that moves as the page goes by, for an article's illustration (§4b)     |
| `imagen:<id>` in an image | A picture of the library (§3), in the size that fits the screen, with its caption or none   |

As built (C1, `packages/domain/src/content.ts`): `recuadro` takes an optional `titulo`, `cita` an optional `fuente`
(each non-blank, 200 characters at most); `video` needs `youtube`, an 11-character video id; `formulario-inscripcion`
takes nothing. `subpaginas` takes an optional `como`, `tarjetas` or `preguntas`, and an optional `orden`, the last part
of each page's address (`la-carrera, noticias-falsas, empleo`), both of which the editor writes as they are chosen in
its preview; a page it doesn't name goes after those it does, by its title (PLAN R111). `dudas` is the same as
`subpaginas{como="preguntas"}`, for the versions that have it, with its `temas` of then ignored. A short answer and the
sources take no blocks. Only whole lines are blocks (`:::name` and `::name`): an inline `:name`, which the directive
syntax also reads, is ordinary text (a time such as 10:30), printed as written. A picture's address is one of the
library's, `imagen:<uuid>`; what is in its brackets is what is seen in it, and its title, the caption, which may have
links. One alone in its paragraph is a figure; among words, it's one more of them. A short answer and the sources take
none.

**Every heading of a page has an address** (Dani, 2026-12-28), which its words give:
`# Resumen de los riesgos` is `/pausa#resumen-de-los-riesgos`, and a second one alike has `-2` after
(`sectionsIn`). On the site the heading is a link to itself, for its address to be copied. So a link may lead to a part
of a page, and **a link that leads nowhere is said**, without stopping anything, since what it leads to may be written
later (`@backoffice/domain/links`):

- under the text of the page that has it, as it's typed: there is no such page, or no such heading in it, or the site
  doesn't show it yet;
- under the text of the page it leads to, when the heading it names is no longer there or has other words, with the
  pages that link to it, by their drafts or by what the site shows of them;
- to the writing assistant, in the answer to each draft it saves.

**A link to another site that leads nowhere any more is said too** (PLAN R129): under the text that has it, as it's
typed, and in «Enlaces rotos», beside Páginas, with every page, Portada or Menú y pie the site shows it in, and
whether the last version saved has already mended it. A job (`site-links`) looks at them at night: each once a week,
and the new and the missing ones every night, as what the site shows has them; a draft's aren't, until it's published.

- **It's said only when it can't be anything else:** the page answers that it isn't there (404 or 410), or there's no
  site by that name, and twice, since once may be a bad night. Many sites refuse a program what they show a person, and
  others say of a page they no longer have that all is well (a YouTube video, for one): none of those is said.
- **It asks for the page as anyone would** (`apps/api/src/links/`), over `https` and to public addresses alone (§3c),
  for one page of each site at a time, and lets go as soon as there's an answer. What is kept is the address, what it
  answered and since when (`app.outside_links`); a link the site no longer has is forgotten.

An old address that redirects counts as the page it leads to. What a version says of its links is read once and kept in
the API's memory (`linked.ts`), since a version never changes: reading all the site's texts each time held back whoever
opened a page.

**A page has an index of its main headings beside its text**, «En esta página» (Dani, 2026-12-28: PLAN R121), which
stays in sight as it's read. It's made of the text (`indexOf`), so nobody writes it: those at the highest level the page
uses, but a block's. It's there on a computer's screen; on a phone, and where the two don't fit, the text is alone. A
page with a single part has none, as has a page to look through, a section's, and the text of any without
an index is in the middle.

Content is data, never code (pauseai-es [ADR-0004](../../../../docs/adr/0004-technology-and-conventions.md)): the API
refuses a body with raw HTML or an unknown block, and the site renders only these. A new block is a change to both,
reviewed as code.

**The editor** (Páginas; PLAN R112) shows a page three ways, the one in sight in its address (`?vista=`), so a link can
lead to it. Nothing written is lost between one and another.

- **Escribir:** the fields, whether the description is under the title too (PLAN R118), how the text was made (§3e), the
  page's cover, seen as it will be on a card and when it's shared (PLAN R130), and beside the text the page as the site
  shows it, as it's typed, with the buttons that put a section's pages in order and those it doesn't show yet.
- **Vista previa:** the whole page within the site, its published menu and footer around it, on a computer's screen or a
  phone's. The site and the staff app draw it with the same code (`packages/site-ui`), so it can't look other than the
  site. Links to the site's own pages say where they lead and don't lead there; the join form is said in words, since
  nothing is loaded from anyone else's site; and a section's cards say each page's latest title and description, which
  may not be published yet.
- **Cambios** (PLAN R115): what changes in this, saved or not, from another version: the one the site shows, so what
  publishing this would change there; where it shows none, or that very one, the version saved before; or any other,
  chosen in "Comparar con". A page saved once has none before, and says so. What goes is struck through and what comes
  underlined, word by word, seen in either of two ways:
  - **En la página:** in its place, over the page as it would be. A paragraph or block that comes or goes is beside a
    rule, with what happens to it said over it; where the words don't tell what changes (a link's address, a heading's
    level, a block's options), how it was is said too.
  - **En una lista:** the title, the description, whether it's under the title, the cover, how the text was made, and
    each paragraph or block that isn't the same, under its heading, as it's written. What the page doesn't mark, its
    cover, how it was made, its search words or the same thing written another way, is only here, and the page says
    when there's some.

**The text's buttons** (PLAN R128) are over it, for whoever doesn't know how Markdown is written: bold, a link, a heading
and one under it, a quote, a box, a video and a picture. Each does it to what is selected, or where the cursor is, and is
undone with the keyboard as what is typed. A link's asks where it leads as the menu's does (§3b), looking among the
site's pages, and which part of the page, by its headings; a video's takes any address of YouTube's. Where a text takes
no blocks, a short answer and the sources, only bold and the link are there. Portada's text has them too.

**Leaving with something unsaved asks first**, in the pages, Portada and Menú y pie (PLAN R128): on closing or reloading,
which the browser asks in its own words; on following a link of the backoffice's; and on going back, where the browser
lets a page say so. Going from one of the three views to another isn't leaving.

The list of pages leads from "Publicada, con cambios sin publicar" to **Cambios**, and so does the page's own state. A
version already saved is seen the same two last ways, compared with any other. Below are the page's address and its
versions, with who saved each.

## 4b. A scene

A drawing in layers that moves as the page goes by (Dani, 2026-12-29: PLAN R126), for the risks' articles and any other:

```markdown
:::escena{descripcion="Un brazo robótico le quita un billete a una mano" recorte="28"}
::capa{imagen="imagen:0193b3c2-…"}
::capa{imagen="imagen:0193b3c3-…" hace="sale" por="derecha" cuanto="67" de="5"}
::capa{imagen="imagen:0193b3c4-…"}
:::
```

The **scene**: `descripcion`, required, is what is seen in all of it, whole (300 characters at most), for whoever can't
see it. `encuadre` is the point that stays in sight where it's cropped, across and down it in % (`50 50`), and `recorte`
how much of its width a phone leaves out, up to 60 %, so that the rest is larger.

Its **layers**, from 1 to 12 and nothing else, are pictures of the library, each over those before. The first gives the
scene its shape, so they're all of one size. Each does one thing (`hace`):

| `hace`     | What it does                                        | What else it takes                                               |
| ---------- | --------------------------------------------------- | ---------------------------------------------------------------- |
| `quieta`   | Stays in its place; what one that says nothing does |                                                                  |
| `entra`    | Comes in to its place                               | `por`: `izquierda`, `derecha`, `arriba`, `abajo`; `cuanto`, in % |
| `sale`     | Leaves its place                                    | The same                                                         |
| `aparece`  | Fades in                                            |                                                                  |
| `descubre` | Is uncovered by a circle that grows, and by a mouse | `desde`: the point it starts from                                |

`de` and `a` are from where to where of the scene's time it does it, in %, all of it unless they say otherwise.

- **It moves only with the page**, forwards and back: nothing plays by itself, and the page never waits for it. It starts
  as the page opens or when most of it is in sight, whichever comes last, and ends as its top reaches the header.
- **As the first thing of a page**, it goes over the text, as wide as the page; elsewhere it's as wide as the text.
- **Without it moving it says the same.** For whoever asks for less motion, without scripts, and where there's nothing to
  scroll, every layer is in its place. One that leaves is then where it leaves from.
- **It's one picture** to whoever can't see it, with its description, and says whose its layers are once each.
- Each layer is one more picture of the page: the site has it once published, and it can't be deleted while in use.

It's written in the page's text, by the assistant or by hand; it has no editor of its own. A layer that does something
else is a change to the code, once, for every scene from then on.

## 5. Publishing

| Action   | Who                        | What it does                                                                 |
| -------- | -------------------------- | ---------------------------------------------------------------------------- |
| Save     | `redaccion`, `publicacion` | A new revision; the draft moves to it; the site doesn't change               |
| Preview  | `redaccion`, `publicacion` | Any version as the site would show it, and what changes from another (§4)    |
| Publish  | `publicacion`              | The draft (or a chosen earlier revision) is what the site shows, from now on |
| Schedule | `publicacion`              | The draft goes live at `publish_at`; cancelling it clears both               |
| Withdraw | `publicacion`              | The site stops showing it: 404, or a redirect if the page moved              |

A **job** (a CronJob from the API's image, [ADR-0001](../adr/0001-hosting-and-delivery.md)) runs every five minutes:
each scheduled item whose `publish_at` has passed becomes published, as `published_by` stamped at scheduling.
Publishing, withdrawing, a scheduled item falling due and a redirect changing each tell the site which paths to refresh
(§6).

## 6. The site's read route

The site has no database and no credentials to the backoffice's (pauseai-es
[ADR-0003](../../../../docs/adr/0003-site-content.md)). It reads through routes of the API reserved for it, as the
census form has its own:

- **A port of its own** (`SITE_PORT`), the only one the site's pods are admitted to, as the forms app's
  (`FORMS_PORT`); the staff port doesn't serve these routes, and these routes serve nothing else. The network policy
  check covers it.
- **As `pauseai_backoffice_public`, through definer functions** that return only what is published, and none of the
  stamps' staff ids: `private.published_page(path)`, `private.published_pages()` (every one as its section shows it,
  without bodies) and `private.content_redirects()` from C3;
  `private.published_navigation()` and `private.current_notice()` (§3b); `private.published_home()` and
  `private.feed_image(item, version)` (§3c); `private.site_languages()` and `private.site_texts(language)` (§3f);
  `private.published_images(ids)`, from C4, how wide each is, what is seen in it and whose it is, of those that something
  published has. A new grant to a runtime role (C-Q4, decided: the existing role):
  ADR-0002 and the catalog test's allowlists are updated with it.
- **Routes:** `GET /site/page?path=…`, `GET /site/pages` and `GET /site/redirects` (C3b, [staff
  API](staff-api.md)); `GET /site/navigation` and `GET /site/notice` (§3b); `GET /site/home` and
  `GET /site/pictures/<id>/<version>` (§3c); `GET /site/languages` and
  `GET /site/texts?language=…` (§3f);
  `GET /site/images/<id>/<width>` (C4). Cached by the site; refreshed when told. And `POST /site/stems`, for the
  search, which is kept nowhere. The site serves the images under its own address, so its pages load nothing from
  another (C-Q5).
- **A shared link's card** is drawn by the site for each page, from its title and its section's name, and its cover: over
  the title or beside it, where more of the picture is seen. A page that shows those under it (`subpaginas`) and has no
  cover of its own has theirs, side by side, four at most, in their order; and one with neither, the brand's mark. The
  drawing is the one the editor shows (`packages/site-ui`). One with a picture is a JPEG, so that a photo weighs little
  enough for WhatsApp; and its address changes with whatever it shows, since networks remember a card by its address.
- **Refreshing:** the API posts the site's refresh route, inside the cluster, with the shared secret and the cache tags
  to drop (`content:<path>`, `pages`, `redirects`, `navigation`, `notice`, `home`, `languages`, and
  `translations`, every page that isn't in Spanish, since one is behind when another changes, and the short texts:
  `@backoffice/domain/site`),
  once the change is committed and without waiting for it; the site drops them from its cache (Next.js's cache tags)
  and serves the new pages on the next request. It drops them once more three seconds later: Next.js dates an answer
  when it's kept, so a visit being served at that moment would leave the old one as new. Its cache also runs out on
  its own, so a refresh that never arrived is put right.
- **The search of the whole site** (built; PLAN R145) is the site's own, over the published texts it has already read to
  show them, so it goes on while the backoffice doesn't answer (`apps/site/src/search`). It finds the pages, by their
  title, what is said of them, what the menu calls them and their text, and the links to other sites that the menu, the
  footer and the icons have. Two rules, in every language:
  - **the word itself**, by how it starts, without accents, capitals or plurals, nor its article in Basque (`arrisku` for
    `arriskua`); one of fewer than four letters is only itself or its plural (`packages/domain/src/search.ts`);
  - **another of its family** (`regular` for `regulación`), for less, as the database's dictionary has them: Postgres's
    Spanish, Catalan and Basque ones, and the Spanish one for Galician, which it has none of. The site asks for what
    each word comes down to (`POST /site/stems`) and remembers it for its own words alone. What is left of a long word
    in fewer than four letters says too little, and isn't used.

  What has every word comes first and, where nothing has, what has some. Results are by sections, the one with the best
  first, each drawn as its section shows its pages: cards with their cover, questions that open where they are, and the
  rest with the sentence the word is in and a link to that part. In the header, what is there as one types, three of each
  section's; all of it at an address of its own in each language (`/buscar`, `/ca/cerca`, `/gl/buscar`, `/eu/bilatu`:
  `SEARCH_PATHS`, which no page may have). A page not yet translated is found in Spanish, and says so.
  - **What somebody looks for is kept nowhere.** As they type it goes in a request's body, which no log has; the
    analytics are told the results' address without it. Once sent it's in that page's address, as any search's is, for
    it to be shared and gone back to.

- **The sitemap** (`/sitemap.xml`) has the home page and every page published, in each language it's in, by itself: what
  is published or withdrawn is there or not at the next visit. Its addresses are this instance's (`SITE_ORIGIN`), and
  `robots.txt` names it, but on a preview.
- **A page may be kept out** (`findable`, in the editor "Que se encuentre en el buscador de la web y en Google", ticked
  unless someone unticks it): of the site's search, of the sitemap and, by what the page itself says, of search engines.
  It's still at its address for whoever has it, and in its section. A translation is as its original.

## 7. Moving the current pages in

Through the writing assistant ([ADR-0008](../adr/0008-writing-assistant.md); PLAN R109), rather than the one-off script
first planned here. It reads the pages the inventory keeps or rewrites, from the current site's repository, and saves
each as a draft, which a person reads and publishes:

1. Each page becomes an item with one revision, a draft, its path the old URL; front matter becomes title and
   description.
2. The Svelte in the pages becomes blocks (the info boxes, the join embed); anything else is left out, and the report
   says so.
3. Pictures come after (C4): a person says which, once its licence is clear, and the assistant adds it to the library
   and puts it in its page.
4. A link to a dropped page becomes plain text, and the report lists it, for the team to rewrite or leave: 34 links in
   10 pages ([inventory](../../../../docs/site/inventory.md#links-from-kept-pages-to-dropped-ones)). No redirects:
   dropped content is gone (pauseai-es PLAN D10).

Run against a local database first, then in production, with its report kept.

## 8. Order of work

| Step | Ships                                                                                           |
| ---- | ----------------------------------------------------------------------------------------------- |
| C1   | The roles, tables, RLS, grants, triggers, matrix and mutations; staff API to save, list (built) |
| C2   | The editor screen with preview; publish, withdraw, the revisions list (built)                   |
| C3   | The site's read route and port, the refresh call, redirects (built)                             |
| C4   | Pictures: upload, resizing, the library, the persistent volume (built)                          |
| C5   | Search (built); scheduling and its job                                                          |
| C6   | The current pages, as drafts, through the writing assistant (ADR-0008), then published          |

Beside these steps, and built: the menu, the footer and the notices (§3b), the home page and its feeds (§3c), and the
sections' themes and questions (§3d).

## 9. Decided (Dani, 2026-12-07)

- **C-Q1. Who publishes:** by role: `redaccion` writes, `publicacion` publishes (§2).
- **C-Q2. Bylines:** optional, with the person's agreement, as personal data.
- **C-Q3. Images of people:** nothing recorded; their agreement is the team's to get, as for any photo.
- **C-Q4. The read role:** the existing `public` role, through new definer functions.
- **C-Q5. Images:** on a persistent volume in the cluster (a single-node cluster), the API its only reader and writer;
  the site serves them under its own address.

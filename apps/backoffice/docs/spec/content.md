# Content: the site's pages, written and published in the backoffice

- **Status:** Drafted 2026-12-05 in pauseai-es's docs, its questions decided by Dani on 2026-12-07 (§9; pauseai-es PLAN
  D11), moved here as building started. **Steps C1 to C3 built** (§8): C1 (migrations `20261207100000` to `100200`, the
  staff API, the body's check) and C2 (publishing, the editor) released 2026-12-08; C3 (redirects and moving, the site's
  functions, routes and port, the refresh call) built 2026-12-08.
- **Relates to:** pauseai-es [ADR-0003](../../../../docs/adr/0003-site-content.md) (content in the backoffice),
  [ADR-0004](../../../../docs/adr/0004-technology-and-conventions.md) (the site's stack), the
  [inventory](../../../../docs/site/inventory.md) (what moves) and [PLAN](../../../../docs/PLAN.md) phase 4; here,
  [ADR-0001](../adr/0001-hosting-and-delivery.md) (jobs), [ADR-0002](../adr/0002-authorization-and-data-protection.md)
  (roles, RLS, audit, public surfaces), [data model](data-model.md), [personal data](personal-data.md) §9b, and
  [PLAN](../PLAN.md) M7

## 1. What it covers

The team writes the site's pages and articles in the backoffice, schedules or publishes them, and the site shows
what is published, within seconds, without a deploy. The backoffice keeps every version, who made it, and who
published what when. Redirects live there too, for the address a page leaves behind when it moves: never for dropped
content, which answers 404 (pauseai-es PLAN D10).

Not covered here: the site's design (pauseai-es PLAN, phase 4, step 2), the join form (its Q2), analytics (its Q5).

## 2. Who

Two module roles, as `tesoreria` was added for the books (C-Q1, decided: publishing by role). **`redaccion`** writes;
**`publicacion`** decides what the site shows. Roles combine: whoever holds both publishes their own work. An admin has
neither by being one, and holds one of the two to work on the site (PLAN R105). Both see the team, as every staff
member does, and nothing else outside the content.

| Who                   | Reads and saves drafts | Publishes, schedules, withdraws | Redirects (C3) | Images (C4) |
| --------------------- | ---------------------- | ------------------------------- | -------------- | ----------- |
| `redaccion`           | yes                    | no                              | no             | uploads     |
| `publicacion`         | yes                    | yes                             | yes            | uploads     |
| Admins, others, bot   | no                     | no                              | no             | no          |
| The site (read route) | published only         | no                              | read           | served      |

Whoever has one of the two may also connect **a writing assistant** of their own, in Ajustes
([ADR-0008](../adr/0008-writing-assistant.md)): a program that reads the pages and saves drafts in their name, never
publishes, and never sees an article, a byline or anything about anyone.

In the staff app's menu, the Web group (Páginas, Menú y pie, Avisos) is for whoever holds `redaccion` or `publicacion`,
who are also the only ones its pages, the API and the database let in. An admin who opens `/contenido` without either is
told where to give themselves one: Equipo.

Publishing is writing to `app.content_publications` (§3), which only `publicacion` may write: who may
publish is a policy, and no rule inside a trigger needs to know a role.

## 3. Tables

All in `app`, under the new-table checklist (CONTRIBUTING.md): RLS through `staff_can`, explicit grants,
`private.stamp`, `private.audit`, an RLS matrix entry, data-rule tests (`packages/db/tests/content.spec.ts`) and
mutations (`scripts/mutations/content.json`). Nothing is deleted.

### `app.content_items`: a page or an article (C1, built)

| Column                     | Type               | Notes                                                                    |
| -------------------------- | ------------------ | ------------------------------------------------------------------------ |
| `id`                       | `uuid`             | `uuidv7()`                                                               |
| `kind`                     | `app.content_kind` | `page` (stands alone) or `article` (dated, in the articles' index)       |
| `path`                     | `text`             | Unique: `/pausa`, `/riesgos/empleo`; lower case segments, single hyphens |
| `created_by`, `created_at` | as everywhere      | Stamped                                                                  |

Its kind is fixed once written. An address is in Spanish (pauseai-es PLAN D12). Publicación may move it to another,
and its old address then redirects to the new one, in the same transaction (`app.redirects`, below).

### `app.content_revisions`: every saved version, append-only (C1, built)

| Column                     | Type          | Notes                                                                  |
| -------------------------- | ------------- | ---------------------------------------------------------------------- |
| `id`                       | `uuid`        | `uuidv7()`; the latest of an item's is its draft                       |
| `item_id`                  | `uuid`        | Its item                                                               |
| `title`, `description`     | `text`        | `description` is what search engines and social cards show             |
| `body`                     | `text`        | Markdown with named blocks (§4), which the API checks; at most 200,000 |
| `happened_on`              | `date`, null  | An article's day, never in the future                                  |
| `byline`                   | `text`, null  | Optional (C-Q2): a name, with the person's agreement; `personal data`  |
| `channel`                  | `text`        | `web`, or `assistant` for a writing assistant's (ADR-0008); stamped    |
| `created_by`, `created_at` | as everywhere | Stamped                                                                |

`private.forbid_mutation()` on `UPDATE`, `DELETE` and `TRUNCATE`, the owner included, and an entry in the catalog
test's `APPEND_ONLY`: undoing is publishing an earlier revision again, never editing one. Step C4 adds the social
card's image (`image_id`), step C5 the search column; neither changes a revision written before.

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

### `app.content_images`: what the pages show (C4)

| Column                     | Type          | Notes                                                                   |
| -------------------------- | ------------- | ----------------------------------------------------------------------- |
| `id`                       | `uuid`        | `uuidv7()`                                                              |
| `storage_key`              | `text`        | Where the original is, on the images volume                             |
| `alt`                      | `text`        | Required (WCAG 2.2 AA); a decorative image says so with `''` on purpose |
| `width`, `height`          | `integer`     | Of the original                                                         |
| `variants`                 | `jsonb`       | The resized AVIF and WebP files, by width                               |
| `created_by`, `created_at` | as everywhere | Stamped                                                                 |

Images are resized when uploaded (the API, with sharp), never on request. They're kept on a persistent volume that
the API alone mounts (C-Q5), behind a small storage interface, so moving them to object storage later changes one
module. The volume is in the cluster's backups. An image of identifiable people needs their agreement, as anywhere;
the backoffice doesn't record it (C-Q3).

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
**Menú y pie** and **Avisos**.

- **One kind of thing to write: a page.** News stays on Substack, so nobody creates an article any more; the kind stays
  in the database, unused. A **section** is a page with others under its address (`/riesgos`, `/riesgos/empleo`), and
  the block `subpaginas` (§4) lists them in the order it gives, so `/riesgos` is a page like any other. The label over a
  page's title is its section's, a link to it.
- **The menu, the footer and its icons** are one document, saved in versions and published like a page
  (`app.site_navigation_revisions`, append-only; `app.site_navigation_publication`, one row, Publicación's). A link
  names one of the pages by its id, or another site by its `https://` address. The site gets the published version with
  the pages' addresses in the ids' place: a page that moves keeps its links, and **a link to a page the site doesn't
  show isn't shown either**, nor a group left with none, so the menu can't lead nowhere. The first version
  is a migration's (`navigation_first_version`, PLAN R108), so none of these links is in the code.
  - Any link, and any group of the menu, may be **highlighted** (`highlighted`, "Destacado"): it looks like a button,
    whatever colour the site gives one, and there may be several. A column of the footer may not.
  - An **icon** is a drawing, a name and an address: another site, an email address or a telephone. The drawing is any
    of Font Awesome's free ones, named by style and name (`brands/whatsapp`, `solid/envelope`), and the same one may be
    there twice. Its name is what a screen reader says and a pointer shows.
  - Versions saved until 2026-12-28 had one highlighted entry, a button of the footer's own and channels without a name
    (PLAN R110). They are never rewritten: `currentNavigation` reads them as one is now.
- **Menú y pie is the site's own header and footer, edited in place** (PLAN R110). The site and the staff app draw them
  with the same code (`packages/site-ui`), so what is edited is what a visitor gets.
  - Pressing a thing opens its panel beside it (along the foot of a phone's screen): its name, where it leads, whether
    it's highlighted, moving it and removing it. A "+" is wherever something can go. With a mouse, things are dragged:
    within the menu or a group, from one to another, into the footer, and beside a group or into it. The panel's
    buttons and "Está en" do the same without dragging (WCAG 2.5.7).
  - **Ordenador** and **Móvil** show both sizes; **Ver como visitante** shows only what the site would, with no marks.
    Nothing is saved until **Guardar versión**, and **Deshacer** goes back a step.
  - What the site won't show yet says so on itself ("no sale todavía"). The editor warns, without refusing, when the
    footer has no link to the legal notice and the privacy policy, with a button that adds it, and when the menu is too
    long for a laptop's line.
  - The icons are found by their Spanish words (`packages/i18n`, `icons.es.json` and `brands.es.json`), or by browsing
    the whole catalogue.
- **A notice** (`app.site_notices`) is a line over the header, with a link or none, between two moments; the site shows
  one, the last to start. Publicación writes them, since each is on the site when its time comes; Redacción reads them.
  A visitor may close it, which their browser alone remembers, and it isn't shown on the page it leads to.
- **When the backoffice doesn't answer,** the site goes on showing the last good answer of everything it reads, and
  asks again every 30 seconds; a new process of the site takes no visitors until it has read it all once. What was
  withdrawn is forgotten as soon as the site reads that it's gone.

The home page's words and blocks come later, decided with Dani first (pauseai-es PLAN, phase 4, step 2).

## 4. Writing: Markdown and named blocks

The body is Markdown (CommonMark and GFM tables), the format the current pages are in, plus a fixed set of named
blocks for what Markdown can't say, in the directive syntax:

```markdown
:::recuadro{titulo="¿Qué es la interpretabilidad?"}
Texto del recuadro, en Markdown.
:::

::formulario-inscripcion

![Manifestación en Madrid](imagen:0193b3c2-…)
```

| Block                     | What the site renders                                                                              |
| ------------------------- | -------------------------------------------------------------------------------------------------- |
| `recuadro`                | The info box of the current risk articles                                                          |
| `formulario-inscripcion`  | The join form (Global's embed until pauseai-es PLAN Q2 is decided)                                 |
| `subpaginas`              | The published pages right under this one's address, as cards, in the order its `orden` gives (§3b) |
| `video`                   | A YouTube video, loaded only when played (no third-party request before)                           |
| `cita`                    | A quote with its source                                                                            |
| `imagen:<id>` in an image | An uploaded image, with its variants and its `alt`                                                 |

As built (C1, `packages/domain/src/content.ts`): `recuadro` takes an optional `titulo`, `cita` an optional `fuente`
(each non-blank, 200 characters at most); `video` needs `youtube`, an 11-character video id; `formulario-inscripcion`
takes nothing. `subpaginas` takes an optional `orden`, the last part of each page's address (`la-carrera, noticias-falsas,
empleo`), which the editor writes when they are moved up or down in its preview; a page it doesn't name goes after
those it does, by its title (PLAN R111). Only whole lines are blocks (`:::name` and `::name`): an inline `:name`,
which the directive syntax also reads, is ordinary text (a time such as 10:30), printed as written. An image's address
must be an uploaded one, `imagen:<uuid>` (step C4); until then a page has none.

Content is data, never code (pauseai-es [ADR-0004](../../../../docs/adr/0004-technology-and-conventions.md)): the API
refuses a body with raw HTML or an unknown block, and the site renders only these. A new block is a change to both,
reviewed as code.

**The editor** (Páginas; PLAN R112) shows a page three ways, the one in sight in its address (`?vista=`), so a link can
lead to it. Nothing written is lost between one and another.

- **Escribir:** the fields, and beside the text the page as the site shows it, as it's typed, with the buttons that put
  a section's pages in order and those it doesn't show yet.
- **Vista previa:** the whole page within the site, its published menu and footer around it, on a computer's screen or a
  phone's. The site and the staff app draw it with the same code (`packages/site-ui`), so it can't look other than the
  site. Links to the site's own pages say where they lead and don't lead there; the join form is said in words, since
  nothing is loaded from anyone else's site; and a section's cards say each page's latest title and description, which
  may not be published yet.
- **Cambios:** what publishing this would change on the site, saved or not, where the site shows the page: its title, its
  description, and each paragraph or block that isn't the same, under its heading, word by word. The text is compared as
  it's written, so a link that leads elsewhere is a change too. What goes is struck through and what comes underlined.

The list of pages leads from "Publicada, con cambios sin publicar" to **Cambios**, and so does the page's own state. A
version already saved is seen the same two last ways. Below are the page's address and its versions, with who saved each.

## 5. Publishing

| Action   | Who                        | What it does                                                                 |
| -------- | -------------------------- | ---------------------------------------------------------------------------- |
| Save     | `redaccion`, `publicacion` | A new revision; the draft moves to it; the site doesn't change               |
| Preview  | `redaccion`, `publicacion` | Any version as the site would show it, and what it would change there (§4)   |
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
  stamps' staff ids: `private.published_content(path)`, `private.published_index(kind)` (without bodies, the latest
  first: an article by its day, a page by when it was published) and `private.content_redirects()` from C3;
  `private.published_navigation()` and `private.current_notice()` (§3b); `private.image(id, variant)` from C4 and
  `private.search(query)` from C5. A new grant to a runtime role (C-Q4, decided: the existing role): ADR-0002 and the
  catalog test's allowlists are updated with it.
- **Routes:** `GET /site/content?path=…`, `GET /site/index?kind=article` and `GET /site/redirects` (C3b, [staff
  API](staff-api.md)); `GET /site/navigation` and `GET /site/notice` (§3b); `GET /site/images/<id>/<variant>` (C4) and
  `GET /site/search?q=…` (C5). Cached by the site; refreshed when told. The site serves the images under its own
  address, so its pages load nothing from another (C-Q5).
- **Refreshing:** the API posts the site's refresh route, inside the cluster, with the shared secret and the cache tags
  to drop (`content:<path>`, `index:<kind>`, `redirects`, `navigation`, `notice`: `@backoffice/domain/site`), once the
  change is committed and without waiting for it; the site drops them from its cache (Next.js's cache tags) and serves
  the new pages on the next request. Its cache also runs out on its own, so a refresh that never arrived is put right.
- **Search:** Postgres full-text search with the `spanish` configuration over published revisions, ranked, with
  highlighted snippets.

## 7. Moving the current pages in

Through the writing assistant ([ADR-0008](../adr/0008-writing-assistant.md); PLAN R109), rather than the one-off script
first planned here. It reads the pages the inventory keeps or rewrites, from the current site's repository, and saves
each as a draft, which a person reads and publishes:

1. Each page becomes an item with one revision, a draft, its path the old URL; front matter becomes title and
   description.
2. The Svelte in the pages becomes blocks (the info boxes, the join embed); anything else is left out, and the report
   says so.
3. Images wait for step C4.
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
| C4   | Images: upload, resizing, the persistent volume (the deployment repository's part first)        |
| C5   | Scheduling and its job; search                                                                  |
| C6   | The current pages, as drafts, through the writing assistant (ADR-0008), then published          |

## 9. Decided (Dani, 2026-12-07)

- **C-Q1. Who publishes:** by role: `redaccion` writes, `publicacion` publishes (§2).
- **C-Q2. Bylines:** optional, with the person's agreement, as personal data.
- **C-Q3. Images of people:** nothing recorded; their agreement is the team's to get, as for any photo.
- **C-Q4. The read role:** the existing `public` role, through new definer functions.
- **C-Q5. Images:** on a persistent volume in the cluster (a single-node cluster), the API its only reader and writer;
  the site serves them under its own address.

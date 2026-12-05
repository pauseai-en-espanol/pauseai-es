# Content: the site's pages, written and published in the backoffice

- **Status:** Draft by Claude, 2026-12-05, for Dani to review before building ([PLAN](../PLAN.md), phase 4, step 3).
  It moves to the backoffice's `docs/spec/content.md` once the backoffice has moved in (phase 2).
- **Relates to:** [ADR-0003](../adr/0003-site-content.md) (content in the backoffice),
  [ADR-0004](../adr/0004-technology-and-conventions.md) (the site's stack), [inventory](inventory.md) (what moves);
  the backoffice's ADR-0001 (jobs), ADR-0002 (roles, RLS, audit, public surfaces), ADR-0003 (stack) and data model
  spec (conventions)

## 1. What it covers

The team writes the site's pages and articles in the backoffice, schedules or publishes them, and the site shows
what is published, within seconds, without a deploy. The backoffice keeps every version, who made it, and who
published what when. Redirects for the URLs the old site had, and those a page leaves behind when it moves, live
there too.

Not covered here: the site's design (PLAN, phase 4, step 2), the join form (PLAN Q2), analytics (PLAN Q5).

## 2. Who

A new module role, **`contenido`**, as `tesoreria` was added for the books (PLAN Q4 asks whether a role or a
capability; a role is the backoffice's existing way). Policies admit `staff_can('admin', 'contenido')`:

| Who                   | Reads drafts | Saves drafts | Publishes, schedules, withdraws | Redirects | Images |
| --------------------- | ------------ | ------------ | ------------------------------- | --------- | ------ |
| `contenido`, `admin`  | yes          | yes          | yes                             | yes       | yes    |
| Other staff           | no           | no           | no                              | no        | no     |
| The bot               | no           | no           | no                              | no        | no     |
| The site (read route) | no           | no           | published only                  | read      | served |

**Open (C-Q1):** one person may write and publish, as now on the old site, or publishing needs a second person. This
draft proposes one person: the team is small, and every publication is audited and can be undone to any earlier
version.

## 3. Tables

All in `app`, under the backoffice's new-table checklist: RLS through `staff_can`, explicit grants, `private.stamp`,
`private.audit`, an RLS matrix entry, data-rule tests and mutations.

### `app.content_items`: a page or an article

| Column                   | Type                | Notes                                                       |
| ------------------------ | ------------------- | ----------------------------------------------------------- |
| `id`                     | `uuid`              | `uuidv7()`                                                  |
| `kind`                   | `app.content_kind`  | `page` (stands alone) or `article` (dated, in the index)    |
| `path`                   | `text`              | Unique, `/pausa`, `/riesgos/empleo`; lower case, no end `/` |
| `draft_revision_id`      | `uuid`              | The latest saved revision                                   |
| `published_revision_id`  | `uuid`, null        | What the site shows; null when nothing is                   |
| `scheduled_revision_id`  | `uuid`, null        | What goes live at `publish_at`                              |
| `publish_at`             | `timestamptz`, null | Set with `scheduled_revision_id`, in the future             |
| `published_at`           | `timestamptz`, null | When the shown revision went live (stamped)                 |
| `published_by`           | `uuid`, null        | Who made it live, or scheduled it (stamped)                 |
| `created_*`, `updated_*` | as everywhere       | Stamped                                                     |

Rules, in triggers: a path changes only with a redirect from the old one (the same transaction adds it);
`publish_at` is in the future when set; a withdrawn item has no published or scheduled revision; an article's
`happened_on` (below) is never in the future.

### `app.content_revisions`: every saved version, append-only

| Column                     | Type          | Notes                                                             |
| -------------------------- | ------------- | ----------------------------------------------------------------- |
| `id`                       | `uuid`        | `uuidv7()`                                                        |
| `item_id`                  | `uuid`        | Its item                                                          |
| `title`, `description`     | `text`        | `description` is what search engines and social cards show        |
| `body`                     | `text`        | Markdown with named blocks (§4); refused if a block isn't known   |
| `happened_on`              | `date`, null  | An article's date                                                 |
| `byline`                   | `text`, null  | **Open (C-Q2):** names on articles; `personal data` if kept       |
| `image_id`                 | `uuid`, null  | The social card's image                                           |
| `search`                   | `tsvector`    | Generated: `spanish` text search over title, description and body |
| `created_by`, `created_at` | as everywhere | Stamped                                                           |

`private.forbid_mutation()` on `UPDATE`, `DELETE` and `TRUNCATE`, and an entry in the catalog test's `APPEND_ONLY`:
undoing is publishing an earlier revision again, never editing one.

### `app.content_images`: what the pages show

| Column                     | Type          | Notes                                                                   |
| -------------------------- | ------------- | ----------------------------------------------------------------------- |
| `id`                       | `uuid`        | `uuidv7()`                                                              |
| `storage_key`              | `text`        | Where the original is, in object storage                                |
| `alt`                      | `text`        | Required (WCAG 2.2 AA); a decorative image says so with `''` on purpose |
| `width`, `height`          | `integer`     | Of the original                                                         |
| `variants`                 | `jsonb`       | The resized AVIF and WebP files, by width                               |
| `created_by`, `created_at` | as everywhere | Stamped                                                                 |

Images are resized when uploaded (the API, with sharp), never on request. Faces of members are personal data: an image
of people is uploaded only with their consent, which the editor confirms when uploading (C-Q3).

### `app.redirects`

| Column                   | Type          | Notes                                                                     |
| ------------------------ | ------------- | ------------------------------------------------------------------------- |
| `from_path`              | `text`        | Unique; never a path a content item has                                   |
| `to`                     | `text`        | A path of the site, or an `https://` address (Global's English originals) |
| `created_*`, `updated_*` | as everywhere | Stamped                                                                   |

Always permanent (308). A redirect to a path that redirects in turn is refused, so none chains.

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

| Block                     | What the site renders                                                    |
| ------------------------- | ------------------------------------------------------------------------ |
| `recuadro`                | The info box of the current risk articles                                |
| `formulario-inscripcion`  | The join form (Global's embed until PLAN Q2 is decided)                  |
| `video`                   | A YouTube video, loaded only when played (no third-party request before) |
| `cita`                    | A quote with its source                                                  |
| `imagen:<id>` in an image | An uploaded image, with its variants and its `alt`                       |

Content is data, never code (ADR-0004): the API refuses a body with raw HTML or an unknown block, and the site renders
only these. A new block is a change to both, reviewed as code.

The editor screen in the backoffice's web app: an existing Markdown editor component with a side-by-side preview
rendered by the same code as the site (a shared package), the list of revisions with who saved each, and the actions
of §5.

## 5. Publishing

| Action   | Who                  | What it does                                                                 |
| -------- | -------------------- | ---------------------------------------------------------------------------- |
| Save     | `contenido`, `admin` | A new revision; the draft moves to it; the site doesn't change               |
| Publish  | `contenido`, `admin` | The draft (or a chosen earlier revision) is what the site shows, from now on |
| Schedule | `contenido`, `admin` | The draft goes live at `publish_at`; cancelling it clears both               |
| Withdraw | `contenido`, `admin` | The site stops showing it (404, or a redirect added in the same step)        |
| Preview  | `contenido`, `admin` | The draft, as the site would show it, in the editor                          |

A **job** (a CronJob from the API's image, the backoffice's ADR-0001) runs every five minutes: each scheduled item
whose `publish_at` has passed becomes published, as `published_by` stamped at scheduling. Publishing, withdrawing, a
scheduled item falling due and a redirect changing each tell the site which paths to refresh (§6).

## 6. The site's read route

The site has no database and no credentials to the backoffice's (ADR-0003). It reads through routes of the API
reserved for it, as the census form has its own:

- **A port of its own** (`SITE_PORT`), the only one the site's pods are admitted to, as the forms app's
  (`FORMS_PORT`); the staff port doesn't serve these routes, and these routes serve nothing else. The network policy
  check covers it.
- **As `pauseai_backoffice_public`, through definer functions** that return only what is published, and none of the
  stamps' staff ids: `private.published_content(path)`, `private.published_index(kind)`, `private.search(query)`,
  `private.redirects()`. A new grant to a runtime role: ADR-0002 and the catalog test's allowlists are updated with it
  (C-Q4 weighs a role of its own instead).
- **Routes:** `GET /site/content?path=…`, `GET /site/index?kind=article`, `GET /site/search?q=…`,
  `GET /site/redirects`. Cached by the site; refreshed when told.
- **Refreshing:** the API calls the site's refresh route, inside the cluster, with a shared secret and the paths;
  the site drops those pages from its cache (Next.js's cache tags) and serves the new ones on the next request.
- **Search:** Postgres full-text search with the `spanish` configuration over published revisions, ranked, with
  highlighted snippets.

## 7. Moving the current pages in

A one-off script reads the pages the inventory keeps or rewrites, from the current site's repository:

1. Each page becomes an item with one revision, published, its path the old URL; front matter becomes title,
   description and date.
2. The Svelte in the pages becomes blocks (the info boxes, the join embed); anything else stops the script, to be
   handled by hand.
3. Images are uploaded and their references rewritten.
4. Every redirect of the inventory goes into `app.redirects`.

Run against a local database first, then once in production, by an admin, with its report kept.

## 8. Order of work

| Step | Ships                                                                                  |
| ---- | -------------------------------------------------------------------------------------- |
| C1   | The role, tables, RLS, grants, triggers, matrix and mutations; staff API to save, list |
| C2   | The editor screen with preview; publish, withdraw, the revisions list                  |
| C3   | The site's read route and port, the refresh call, redirects                            |
| C4   | Images: upload, resizing, object storage (the deployment repository's part first)      |
| C5   | Scheduling and its job; search                                                         |
| C6   | The import script, run locally, then in production with the site's switch              |

## 9. Open questions

- **C-Q1. Publishing by one person or two** (§2).
- **C-Q2. Bylines** on articles: names of volunteers in public, as personal data with their consent, or none.
- **C-Q3. Images of people:** the consent the editor confirms, and what is kept about it.
- **C-Q4. The read role:** the existing `public` role with new definer functions, or a role of its own for the site.
- **C-Q5. Object storage:** where images live (the deployment repository's decision), and whether the site serves
  them directly or through itself.

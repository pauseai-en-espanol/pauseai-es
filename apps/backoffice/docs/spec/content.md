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
**`publicacion`** decides what the site shows. Roles combine: whoever holds both publishes their own work, and admins
hold every power of both. Both see the team, as every staff member does, and nothing else outside the content.

| Who                   | Reads and saves drafts | Publishes, schedules, withdraws | Redirects (C3) | Images (C4) |
| --------------------- | ---------------------- | ------------------------------- | -------------- | ----------- |
| `redaccion`           | yes                    | no                              | no             | uploads     |
| `publicacion`         | yes                    | yes                             | yes            | uploads     |
| `admin`               | yes                    | yes                             | yes            | uploads     |
| Other staff, the bot  | no                     | no                              | no             | no          |
| The site (read route) | published only         | no                              | read           | served      |

In the staff app's menu, the Web group (Páginas y artículos) is for whoever holds `redaccion` or `publicacion`: an
admin's menu has to fit a laptop's screen (PLAN R95), so an admin who works on the site holds one of them too; every
admin may open `/contenido` all the same.

Publishing is writing to `app.content_publications` (§3), which only `publicacion` and admins may write: who may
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

Its kind is fixed once written. Publicación and admins may move it to another address, and its old address then
redirects to the new one, in the same transaction (`app.redirects`, below).

### `app.content_revisions`: every saved version, append-only (C1, built)

| Column                     | Type          | Notes                                                                  |
| -------------------------- | ------------- | ---------------------------------------------------------------------- |
| `id`                       | `uuid`        | `uuidv7()`; the latest of an item's is its draft                       |
| `item_id`                  | `uuid`        | Its item                                                               |
| `title`, `description`     | `text`        | `description` is what search engines and social cards show             |
| `body`                     | `text`        | Markdown with named blocks (§4), which the API checks; at most 200,000 |
| `happened_on`              | `date`, null  | An article's day, never in the future                                  |
| `byline`                   | `text`, null  | Optional (C-Q2): a name, with the person's agreement; `personal data`  |
| `created_by`, `created_at` | as everywhere | Stamped                                                                |

`private.forbid_mutation()` on `UPDATE`, `DELETE` and `TRUNCATE`, the owner included, and an entry in the catalog
test's `APPEND_ONLY`: undoing is publishing an earlier revision again, never editing one. Step C4 adds the social
card's image (`image_id`), step C5 the search column; neither changes a revision written before.

### `app.content_publications`: what the site shows of an item (C1, built)

A row once the item is first published or scheduled; `publicacion` and admins write it, everyone in §2 reads it.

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
redirect started removes that redirect. Redacción reads the redirects; Publicación and admins add and remove them in
the staff app (Páginas y artículos › Redirecciones), and move a page from its own screen.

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
| `formulario-inscripcion`  | The join form (Global's embed until pauseai-es PLAN Q2 is decided)       |
| `video`                   | A YouTube video, loaded only when played (no third-party request before) |
| `cita`                    | A quote with its source                                                  |
| `imagen:<id>` in an image | An uploaded image, with its variants and its `alt`                       |

As built (C1, `packages/domain/src/content.ts`): `recuadro` takes an optional `titulo`, `cita` an optional `fuente`
(each non-blank, 200 characters at most); `video` needs `youtube`, an 11-character video id;
`formulario-inscripcion` takes nothing. Only whole lines are blocks (`:::name` and `::name`): an inline `:name`, which
the directive syntax also reads, is ordinary text (a time such as 10:30), printed as written. An image's address must
be an uploaded one, `imagen:<uuid>` (step C4); until then a page has none.

Content is data, never code (pauseai-es [ADR-0004](../../../../docs/adr/0004-technology-and-conventions.md)): the API
refuses a body with raw HTML or an unknown block, and the site renders only these. A new block is a change to both,
reviewed as code.

The editor screen in the backoffice's web app: an existing Markdown editor component with a side-by-side preview
rendered by the same code as the site (a shared package), the list of revisions with who saved each, and the actions
of §5.

## 5. Publishing

| Action   | Who                                 | What it does                                                                 |
| -------- | ----------------------------------- | ---------------------------------------------------------------------------- |
| Save     | `redaccion`, `publicacion`, `admin` | A new revision; the draft moves to it; the site doesn't change               |
| Preview  | `redaccion`, `publicacion`, `admin` | The draft, as the site would show it, in the editor                          |
| Publish  | `publicacion`, `admin`              | The draft (or a chosen earlier revision) is what the site shows, from now on |
| Schedule | `publicacion`, `admin`              | The draft goes live at `publish_at`; cancelling it clears both               |
| Withdraw | `publicacion`, `admin`              | The site stops showing it: 404, or a redirect if the page moved              |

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
  `private.image(id, variant)` from C4 and `private.search(query)` from C5. A new grant to a runtime role (C-Q4,
  decided: the existing role): ADR-0002 and the catalog test's allowlists are updated with it.
- **Routes:** `GET /site/content?path=…`, `GET /site/index?kind=article` and `GET /site/redirects` (C3b, [staff
  API](staff-api.md)); `GET /site/images/<id>/<variant>` (C4) and `GET /site/search?q=…` (C5). Cached by the site;
  refreshed when told. The site serves
  the images under its own address, so its pages load nothing from another (C-Q5).
- **Refreshing:** the API posts the site's refresh route, inside the cluster, with the shared secret and the cache
  tags to drop (`content:<path>`, `index:<kind>`, `redirects`: `@backoffice/domain/site`), once the change is
  committed and without waiting for it; the site drops them from its cache (Next.js's cache tags) and serves the new
  pages on the next request. Its cache also runs out on its own, so a refresh that never arrived is put right.
- **Search:** Postgres full-text search with the `spanish` configuration over published revisions, ranked, with
  highlighted snippets.

## 7. Moving the current pages in

A one-off script reads the pages the inventory keeps or rewrites, from the current site's repository:

1. Each page becomes an item with one revision, published, its path the old URL; front matter becomes title,
   description and date.
2. The Svelte in the pages becomes blocks (the info boxes, the join embed); anything else stops the script, to be
   handled by hand.
3. Images are uploaded and their references rewritten.
4. A link to a dropped page becomes plain text, and the report lists it, for the team to rewrite or leave: 34 links in
   10 pages ([inventory](../../../../docs/site/inventory.md#links-from-kept-pages-to-dropped-ones)). No redirects:
   dropped content is gone (pauseai-es PLAN D10).

Run against a local database first, then once in production, by an admin, with its report kept.

## 8. Order of work

| Step | Ships                                                                                           |
| ---- | ----------------------------------------------------------------------------------------------- |
| C1   | The roles, tables, RLS, grants, triggers, matrix and mutations; staff API to save, list (built) |
| C2   | The editor screen with preview; publish, withdraw, the revisions list (built)                   |
| C3   | The site's read route and port, the refresh call, redirects (built)                             |
| C4   | Images: upload, resizing, the persistent volume (the deployment repository's part first)        |
| C5   | Scheduling and its job; search                                                                  |
| C6   | The import script, run locally, then in production with the site's switch                       |

## 9. Decided (Dani, 2026-12-07)

- **C-Q1. Who publishes:** by role: `redaccion` writes, `publicacion` publishes (§2).
- **C-Q2. Bylines:** optional, with the person's agreement, as personal data.
- **C-Q3. Images of people:** nothing recorded; their agreement is the team's to get, as for any photo.
- **C-Q4. The read role:** the existing `public` role, through new definer functions.
- **C-Q5. Images:** on a persistent volume in the cluster (a single-node cluster), the API its only reader and writer;
  the site serves them under its own address.

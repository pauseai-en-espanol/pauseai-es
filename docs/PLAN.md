# Plan: pauseai-es

This plan covers moving PauseAI España's apps into this repository and rebuilding the website. Decisions are recorded
in [adr/](adr/); once an app has moved in, its own plan stays in its folder.

## How we work

- Claude implements in small commits, each with what was run and what it showed.
- Dani reviews and decides:
  - **Line by line:** migrations, RLS, grants, workflows and deployment changes.
  - **By demo:** the UI and the site's design.
- Each phase ends with green CI and, when something deploys, a checked deploy, recorded in [Tracking](#tracking).
- Git history stays flat: rebases, not merges.
- Steps in the private deployment repository are written here by what they do, never by name or path (CLAUDE.md).

## Alongside, not blocked by this plan

1. **Signups after Airtable.** Since 2026-12-01 Global's join form writes only to Global's CRM, and the shared
   Airtable view the backoffice reads stops working on 2026-12-05.
   - Now: enter by hand the signups Global's alert emails bring. The Airtable sync is removed (Dani, 2026-12-27; the
     backoffice's PLAN, R107).
   - Then: ask Global for its CRM's API for Spain, with a decision record of its own for its conditions: opt-outs
     honoured, a daily refresh.
   - Backoffice work: in its repository until phase 2, here after.
2. **The current website** gets security updates only until the new site replaces it (Q1).
3. ~~**The backoffice's main was red** after its dependency update of 2026-12-05~~: fixed and released the same day.

## Phases

### Phase 1: Skeleton

**Ships:**

- **Docs:** README.md, CLAUDE.md, this plan and ADR-0001 to ADR-0004 (2026-12-05).
- **Tooling** ([ADR-0004](adr/0004-technology-and-conventions.md)): pnpm, Turborepo, Changesets, the slango configs
  (oxlint, Prettier, lint-staged), markdownlint, husky, Knip; `renovate.json5` with the 3-day release delay; `.nvmrc`
  and `packageManager` at the versions the apps use.
- **Workflows:** CI and release as [ADR-0002](adr/0002-release-and-deploy.md) says, with nothing to release yet.
- **Release scripts** in Node, with tests: the release units (`scripts/release-units.mjs`, empty until an app moves
  in), the plan, the check that every changed deployable is released, and Renovate's changesets. Tried on a scratch
  copy with a fake umbrella chart and a fake single chart: plan, check, `changeset version`, yq writing the tag.

All of it is built and `pnpm verify` passes locally (2026-12-05); actionlint passes on the workflows.

**Outside the repository (Dani):**

- ~~Create `pauseai-en-espanol/pauseai-es` on GitHub, public~~ (2026-12-05), and protect `main`.
- ~~Let it use the organisation's self-hosted runner~~: it could already (CI's first run, 2026-12-06). Setting
  `SELF_HOSTED_RUNS_ON` pins it to the backoffice's labels.
- Add it to the deployment repository's Argo CD project.
- ~~Add it to the dependency tooling's inventory~~ (2026-12-05): its entry gains the check, the release note and the
  pipeline as this phase's tooling lands, and each app's deployment as the app moves in.

**Done when:** CI runs green on `main` with an empty workspace. **Done 2026-12-06:** CI and the release passed on
`main`'s first push.

### Phase 2: The backoffice moves in

1. Merge or close the backoffice's open pull requests, release what is pending, and stop changing it there.
2. Import it with its history ([ADR-0001 §2](adr/0001-monorepo-layout.md#2-where-each-repository-lands)), merge its
   root files into the repository's, and generalise the release scripts (ADR-0002 §3).
3. `pnpm verify` and CI green: database tests, end-to-end tests, Helm lint, the network-policy check, mutation tests.
4. One release from here: the same image names, the next versions.
5. In the deployment repository, the backoffice's Application reads `apps/backoffice/helm-charts/backoffice` from
   here. Check the deploy: sign-in, the Bandeja, the jobs' next runs.
6. Archive the old repository with a pointer here, and move its dependency-tooling entry to this repository.

**Deployed from here 2026-12-07** (steps 4 and 5): the first release built the four images, migrations 0.12.5, API
0.14.8, web 0.19.7 and forms 0.1.36, and the deployment repository pointed the Application at
`apps/backoffice/helm-charts/backoffice`; Argo CD ran the release commit Synced and Healthy, every deployment on the
new images (`scripts/watch-release.sh`, from its new place). **Step 6, 2026-12-07:** the old repository is
archived, the deployment repository no longer allows it, and the dependency tooling's entry is this repository's.

**Imported 2026-12-06** (steps 1 to 3), from the backoffice's `main` at its release commit: 292 commits, then the
rehearsal's root merge, whose only conflict was the two changesets the release had consumed since. Everything the
rehearsal checked passed again, locally. Its three open pull requests are Renovate's, which the dependency tooling's
updates replace: left to the archive. The first release from here (step 4) builds the four images under their names,
at the next versions, before the Application moves (step 5, Dani).

**Rehearsed 2026-12-05** on the local branch `import/backoffice`, from the backoffice's `main` of that day (289
commits), without touching the old repository:

- `scripts/import/import-repo.sh` moved it whole, history linear, `git log --follow` and `git blame` intact; one
  commit then merged its root into the repository's (ADR-0001 §2, which this rehearsal amended: D8).
- The lockfile kept every resolution the backoffice had; the root's own tools were added.
- Passed: lint, formatting, type check, unit tests (559), database tests (4,157 and 113), the schema dump check,
  E2E (65), Helm lint and the network-policy check, the four images built from the new layout (web, forms and API
  started and answered), the release plan, and a mutation list (the same result as in the old checkout).
- CI: the backoffice's database and E2E jobs, its Helm lint and its migrations check run when a change touches the
  backoffice or something every app shares (`scripts/changed-apps.sh`); actionlint passes.

**For the real import**, once step 1 is done: run the script again on `main`, then cherry-pick the rehearsal's last
commit (the root merge); a conflict means the backoffice changed a root file since, to merge again. A local `.env`
moves to `apps/backoffice/.env`.

**Follow-ups:** Knip skips the backoffice until its entry points are declared, and what it finds then is fixed (its
first run: about 280 findings, most from the missing entries). In the mutation list `community-stays`, 10 of 49
mutations survive, in the old checkout as well: to look at in the backoffice.

**Done when:** the backoffice deploys from here and its old repository is archived.

### Phase 3: The shared brand

- `packages/brand` from `apps/merchandise/brand/` (tokens, fonts, logos, guidelines), moved with its history: the
  merchandise moved in first (phase 5), so the brand has one copy from the start. The merchandise's pipeline, its site
  and its CLAUDE.md then read it from there.
- The backoffice's UI preset moves to `packages/ui` when the site first uses it, and takes its tokens from
  `packages/brand`.

**Done when:** the backoffice builds from the shared preset, looking the same or with its changes shown in a demo.

### Phase 4: The new site

1. **What survives.** The current site has 91 Markdown pages and 19 page routes; most of the pages are Global's,
   translated. Claude drafts a list and Dani decides (**decided 2026-12-07:** [site/inventory.md](site/inventory.md),
   D10): 17 pages kept, the rest dropped, answering 404; none of the interactive pages.
2. **Design.** The identity modernised from `packages/brand` (**chosen 2026-12-27,** Dani: the "Explorar las dudas"
   prototype's look, with the brand's typefaces and logo; on the preview for feedback). The risks' illustrations that
   move with the scroll are a block of the page's text, for any article to have its own (**built 2026-12-29**;
   [the content spec](../apps/backoffice/docs/spec/content.md), §4b).
   The home page is edited in the backoffice (**agreed 2026-12-27,** Dani; **built 2026-12-28,** from a mock-up), with
   the content's drafts, revisions and publishing, as blocks that can be edited, reordered and hidden, never their
   colours or layout, with the upcoming events (Luma) and the news (Substack, YouTube) read on their own
   ([the content spec](../apps/backoffice/docs/spec/content.md), §3c); other pages may use the same blocks later.
   **Everything a visitor reads or presses is written in the backoffice** (**agreed 2026-12-27,** Dani, on finding a
   menu in the site's code and nothing in Web), in this order:
   1. the pages, their sections, the menu, the footer and the notices over the header
      ([the content spec](../apps/backoffice/docs/spec/content.md), §3b), and the site showing its last good copy when
      the backoffice doesn't answer (**built 2026-12-27**);
   2. an MCP server for the content alone, which reads pages and saves drafts, never publishes and never reaches a
      person's data; and with it the 17 pages kept, loaded as drafts (step 6);
   3. image upload (the content spec's C4);
   4. the home page's blocks, the events and the news (**built 2026-12-28**, before step 3);
   5. the doubts, what people say against a pause and its answers, to look through (**built 2026-12-28**; the content
      spec's §3d).
3. **Content spec** in the backoffice's `docs/spec/`: tables, role, states, revisions, images, the site's read route
   and refreshes ([ADR-0003](adr/0003-site-content.md)). Reviewed before building (**drafted 2026-12-05,** its
   questions decided 2026-12-07: [the backoffice's content spec](../apps/backoffice/docs/spec/content.md), D11).
4. **In the backoffice:** migrations, API routes, the editor screen, image upload, scheduled publishing, in the
   spec's steps C1 to C6 (its PLAN, M7). **C1 and C2 released 2026-12-08** (the editor
   screen and publishing); **C3**, what the site reads, 2026-12-11, off until a site has the secret they share.
5. **`apps/site`** in Next.js (**started 2026-12-13**, in the current site's look meanwhile, Dani: the content pages,
   redirects, the refresh call, a no-index preview; its image and chart, on `main` 2026-12-26, for a
   preview at `nuevo.pauseai.es` next to the current site, which stays as it is until the switch; Dani: "first publish
   on a new domain just to test it out"):
   - templates for pages and posts;
   - join (Global's form embedded, Q2), contact (email only, no Airtable), and the menu's donation link to Global's
     page (Q6);
   - events, RSS (social cards: done 2026-12-27, drawn from each page's title; search and sitemap: built 2027-01-01);
   - its chart and image, and an ADR for how it is hosted.
6. **Import once.** A script moves the pages kept into the backoffice; the Svelte in them (info boxes, the join
   embed) becomes named blocks.
   The seven pages translated from Global's (`/proposal`, `/xrisk`, `/urgency`, `/learn`, `/feasibility`,
   `/counterarguments`, `/polls-and-surveys`) say where they come from, as Global's CC BY 4.0 requires: the site no
   longer says it's based on Global's (Dani, 2026-12-13), so its footer doesn't.
7. **Staging** on a host of its own, compared page by page against the inventory's kept pages.
8. **Switch.** The website's Application takes the site's chart from here; dropped pages answer 404 (D10);
   `/presentaciones` keeps its route; the chart's `analytics` is set, under the live site's own name in Plausible, so
   its figures go on (Q5). The old website's repository is archived, and its last image stays available for a
   rollback.

**Follow-ups:** `@backoffice/domain`, whose content parsing the site renders from, moves to the root `packages/`
(ADR-0001) when the backoffice is quiet; until then the site depends on it where it is.

**Done when:** pauseai.es is served from here, and every kept page answers at its address.

### Phase 5: The presentations and the merchandise move in

The same steps as phase 2, when convenient: both work as they are meanwhile. Both moved in before phase 3 (Dani,
2026-12-18), so the brand moves into `packages/brand` from here, with its history (phase 3).

**The merchandise, imported 2026-12-18** from its `main` at its release commit (1.6.6): 99 commits, its 3 merge
commits flattened (their changes are in the commits they merged), then one commit folding its root into the
repository's:

- Into the root: its lockfile entries (none of the workspace's resolutions changed: its vite pin went from 8.4.1 to the
  workspace's 8.4.2), CI's Helm lint and its **Generated designs** job (Python, GitHub-hosted, when a change touches
  it), Renovate's rule for the pipeline's Python packages, its release unit (`single`, with the image's inputs), and
  its Prettier ignores. Dropped: its workflows, actions, Changesets' config, release scripts, Prettier config, husky,
  `.nvmrc` and `LICENSE-CODE` (the root's MIT licence is the same).
- Its packages' own `turbo.json` files tell Turborepo what the site's build and the parity test read outside them (in
  the root's, any change would count every package as changed).
- Its image builds from the repository's root with `turbo prune`, as the backoffice's do; `Dockerfile.dockerignore`,
  next to its Dockerfile, keeps the context to what the image needs.
- Its packages declare their own TypeScript, and `typecheck` became the repository's `build:check`. Knip found 14
  exports used only in their own file: no longer exported. markdownlint fixed its Markdown's tables and bare links;
  its own `.prettierignore` stays, for lint-staged, which runs Prettier from the app's folder.
- Out of the tree: the registry's host, the runner's labels and the deployment repository's paths, from its docs.
- A changeset releases its three packages, so the first release from here builds its image under its name.

Deployed from here 2026-12-19: the deployment repository's Application reads `apps/merchandise/charts/static` here,
and the live site has the fix below. The old repository is archived, its description pointing here, with its two open
pull requests (Renovate's).
Released from here the same day (1.6.7), and a fix since: a drawing's fills no longer merge into its outlines with the
text in one colour or on pale tees ("Regulated like a sandwich" printed as a silhouette).

**The presentations, imported 2026-12-18** from their `main` at its release commit (landing 1.0.21): 122 commits, the
merge commit flattened, and one commit message reworded to drop the cluster's name; then one commit folding its root
into the repository's:

- Into the root: its lockfile entries (no resolution of the workspace changed; Slidev's markdown-it chain resolves 14
  by itself now, so its override and Renovate's rule for it are gone), CI's Helm lint, its release unit (`single`,
  versioned as `@pauseai-es/landing`, with the image's inputs), its Prettier ignores, Knip's view of Slidev's
  conventions, and markdownlint's skipping the decks (Slidev source, not documents). Dropped: its workflows, actions,
  Changesets' config, release scripts, Turborepo and Prettier configs, husky, `.nvmrc`, and the `dev` chart, which no
  Application deploys.
- `pnpm build` in a presentation builds every language it has (`build-deck`, a command of the shared Slidev addon:
  `slides.md` into `dist/`, each `slides-<lang>.md` into `dist/<lang>/`), so turbo builds them all, and the Dockerfile
  no longer knows about English. Its image builds from the repository's root with `turbo prune`, its build stage on
  the builder's own platform (its output is static files), so the release no longer builds the presentations under
  emulation.
- Out of the tree: the registry's host, the runner's labels and the deployment repository's paths.
- A changeset releases the landing, so the first release from here builds the image under its name.

Then every presentation in five languages (Dani, 2026-12-18): Spanish, English, Catalan, Galician and Basque, the
landing too, one page per language. Translated by Claude, a presentation's lead owning its shared files (components,
`presentation.json`, its CLAUDE.md); each language built and its markup compared with the Spanish, slide by slide.

**Follow-ups for the presentations:**

- A native speaker reads the Catalan, Galician and Basque before they're presented; the translators' reports list
  their doubtful terms (Basque most of all).
- The closing slides' QR codes, "view online" links and prefilled posts lead to the Spanish presentation in the new
  languages (only English has its own): a QR image and link per language, and posts in each language.
- etica-ia's slides are images with the Spanish text in them: its other languages translate only titles and notes
  until the images are re-rendered from its `.pptx`.
- A few English quotes are translated from the Spanish, not checked against their original words (the translators
  listed them in their commits and reports).

Deployed from here 2026-12-19: the deployment repository's Application reads `apps/presentaciones/charts/static`
here, and every presentation answers in its five languages, the landing too (70 pages checked). The old repository is
archived, its description pointing here, with its open pull request (Renovate's) and the unmerged branch
`por-que-pausa-general-alvaro-torres`; the presentation `preguntas-ia-universidad-laboral-2026-11` was never committed
and stays in Dani's checkout (neither moves in: Dani, 2026-12-18).

The deployment repository's apps project no longer allows the two old repositories, and the dependency tooling's
inventory lists both apps under pauseai-es (2026-12-19).

**Done when:** both deploy from here and their old repositories are archived. **Done 2026-12-19.**

**Then, to weigh:** one ApplicationSet generating every app's Application (a generator over the apps, keeping the
Application names) instead of one each. Not before: today the apps' charts and sources differ (an umbrella chart with
its secrets, the static-site chart, the website's two instances), and removing or renaming an ApplicationSet can
prune what its Applications deployed. If the apps have converged by then, it's one careful step in the deployment
repository, where the list of apps would live (Dani, 2026-12-06).

## Decisions

| ID      | Decision                                                                                                                                                                                                                                                                                                                                     | Who, when        |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| **D1**  | A new repository, `pauseai-es`, rather than restructuring the backoffice's ([ADR-0001](adr/0001-monorepo-layout.md))                                                                                                                                                                                                                         | Dani, 2026-12-05 |
| **D2**  | In: the backoffice, the new site, the presentations, the merchandise. Out: `outreach` (private, contact lists) and `aiontheballot` (a platform for others too)                                                                                                                                                                               | Dani, 2026-12-05 |
| **D3**  | One folder per app under `apps/`; the root `packages/` for what two or more apps use ([ADR-0001](adr/0001-monorepo-layout.md))                                                                                                                                                                                                               | Dani, 2026-12-05 |
| **D4**  | Every repository is imported with its history; CI fetches only what it needs ([ADR-0001](adr/0001-monorepo-layout.md), [ADR-0002](adr/0002-release-and-deploy.md))                                                                                                                                                                           | Dani, 2026-12-05 |
| **D5**  | The site's content is edited in the backoffice, not in Payload or another CMS ([ADR-0003](adr/0003-site-content.md))                                                                                                                                                                                                                         | Dani, 2026-12-05 |
| **D6**  | The website is rebuilt in Next.js, in Spanish only, without the automatic translation pipeline inherited from Global's                                                                                                                                                                                                                       | Dani, 2026-12-05 |
| **D7**  | One toolchain for every app, the slango configs' with Knip; the site on the backoffice's frontend stack ([ADR-0004](adr/0004-technology-and-conventions.md))                                                                                                                                                                                 | Dani, 2026-12-05 |
| **D8**  | The backoffice keeps its own folders (`apps/backoffice/apps/web`), so the move changes only what reaches the root ([ADR-0001 §2](adr/0001-monorepo-layout.md#2-where-each-repository-lands))                                                                                                                                                 | Dani, 2026-12-06 |
| **D9**  | The code is MIT; the merchandise's designs stay CC BY-SA 4.0; the presentations' content is CC BY 4.0 ([ADR-0001 §5](adr/0001-monorepo-layout.md#5-licences))                                                                                                                                                                                | Dani, 2026-12-06 |
| **D10** | The new site keeps 17 of the current site's 91 pages: PauseAI España's own, the proposal, six explainers and the legal pages, rewritten. Gone content is gone: dropped pages answer 404, nothing forwards to Global's ([inventory](site/inventory.md))                                                                                       | Dani, 2026-12-07 |
| **D11** | Content: `redaccion` writes, `publicacion` publishes; optional bylines; nothing recorded about images of people; reads through the `public` role; images on a persistent volume the API owns ([content spec §9](../apps/backoffice/docs/spec/content.md#9-decided-dani-2026-12-07))                                                          | Dani, 2026-12-07 |
| **D12** | Every address of the site's is in Spanish; the English ones of the current site's kept pages, and the others it redirects to them, redirect to the new ones ([inventory](site/inventory.md#kept-17))                                                                                                                                         | Dani, 2026-12-28 |
| **D13** | The site is also in Catalan (Valencian too), Galician and Basque, page by page: written in Spanish and translated by people or with an AI, each translation saying which, and said to be behind when its Spanish changes ([ADR-0005](adr/0005-languages-of-the-site.md)). It changes D6's «in Spanish only»; nothing is translated by itself | Dani, 2026-12-31 |

## Open questions

- **Q1. Global's changes to the current website.** 160 commits were waiting to be merged on 2026-12-05.
  Recommendation: don't merge them, and keep the current site on security updates until the switch.
- **Q2. Where the new site's signups go.** Global's form embedded, as today, or the site's own form, writing to the
  backoffice. The second makes PauseAI España responsible for that data, with its own privacy notice, and Global would
  no longer get those signups unless they're passed on. To agree with Global first.
- **Q3. A licence for the repository.** Decided 2026-12-06: D9.
- **Q4. Who edits content.** A new staff role, or a capability of the existing ones (the content spec).
- **Q5. Analytics on the new site.** Decided 2026-12-27 (Dani): the self-hosted, cookie-less Plausible the current site
  uses, counting the same: pages, links to other sites, downloads and forms. The privacy page says so without naming it.
  Off on the preview, whose visits nobody needs (Dani); on at the switch (phase 4, step 8).
- **Q6. PauseAI España's own donations.** The site links to Global's donation page until PauseAI España can take
  donations itself, wanted as soon as possible (Dani, 2026-12-07).

## Tracking

| Phase                            | Status      | Notes                                          |
| -------------------------------- | ----------- | ---------------------------------------------- |
| 1. Skeleton                      | Done        | CI and the release green on `main`, 2026-12-06 |
| 2. The backoffice moves in       | Done        |                                                |
| 3. The shared brand              | Not started |                                                |
| 4. The new site                  | Started     |                                                |
| 5. Presentations and merchandise | Done        | Deployed from here, old repositories archived  |

**Last reviewed:** 2026-12-19

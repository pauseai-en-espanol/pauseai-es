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
   - Now: turn the backoffice's sync off, and enter by hand the signups Global's alert emails bring.
   - Then: ask Global for its CRM's API for Spain. It replaces the Airtable reader behind the same interface (the
     backoffice's ADR-0005 §6), with an update for its conditions: opt-outs honoured, a daily refresh.
   - Backoffice work: in its repository until phase 2, here after.
2. **The current website** gets security updates only until the new site replaces it (Q1).
3. **The backoffice's main is red since its dependency update of 2026-12-05,** so neither that update nor the
   Airtable change before it was released: the update moved Postgres to 18.7 without dumping the schema again, and
   CI's check that the dump is current failed. The fix (the dump's two version lines, and a changeset for the
   migrations) is committed in the backoffice's checkout, not pushed. Pushing it releases both.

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
new images (`scripts/watch-release.sh`, from its new place). Left: step 6.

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

- `packages/brand` from the merchandise's `brand/` (tokens, fonts, logos, guidelines), copied: its history stays in
  the merchandise's repository until phase 5.
- The backoffice's UI preset moves to `packages/ui` when the site first uses it, and takes its tokens from
  `packages/brand`.

**Done when:** the backoffice builds from the shared preset, looking the same or with its changes shown in a demo.

### Phase 4: The new site

1. **What survives.** The current site has 91 Markdown pages and 19 page routes; most of the pages are Global's,
   translated. Claude drafts a list and Dani decides (**drafted 2026-12-05:** [site/inventory.md](site/inventory.md),
   with four questions at its end):
   - the pages to keep: the Spanish originals and what the team uses;
   - the dynamic features to keep: events, national groups, teams, quotes, p(doom), the email builder, the
     letter-writing tool…;
   - a URL map, with a redirect for every page dropped.
2. **Design.** The identity modernised from `packages/brand`. Mock-ups of the home, an article and the join page are
   shown in a demo before the rest is built.
3. **Content spec** in the backoffice's `docs/spec/`: tables, role, states, revisions, images, the site's read route
   and refreshes ([ADR-0003](adr/0003-site-content.md)). Reviewed before building (**drafted 2026-12-05:**
   [site/content-spec.md](site/content-spec.md), with five questions of its own).
4. **In the backoffice:** migrations, API routes, the editor screen, image upload, scheduled publishing.
5. **`apps/site`** in Next.js:
   - templates for pages and posts;
   - join (Global's form embedded, Q2) and contact (email only, no Airtable);
   - events, search, RSS, sitemap, social cards;
   - its chart and image, and an ADR for how it is hosted.
6. **Import once.** A script moves the pages kept into the backoffice; the Svelte in them (info boxes, the join
   embed) becomes named blocks.
7. **Staging** on a host of its own, compared page by page against the URL map.
8. **Switch.** The website's Application takes the site's chart from here, with the redirects; `/presentaciones`
   keeps its route. The old website's repository is archived, and its last image stays available for a rollback.

**Done when:** pauseai.es is served from here, and every URL in the map answers or redirects.

### Phase 5: The presentations and the merchandise move in

The same steps as phase 2, when convenient: both work as they are meanwhile.

- The merchandise then uses `packages/brand` and drops its `brand/`.
- The presentations' workflows read their runner labels from `SELF_HOSTED_RUNS_ON` (ADR-0002 §4).

**Done when:** both deploy from here and their old repositories are archived.

**Then, to weigh:** one ApplicationSet generating every app's Application (a generator over the apps, keeping the
Application names) instead of one each. Not before: today the apps' charts and sources differ (an umbrella chart with
its secrets, the static-site chart, the website's two instances), and removing or renaming an ApplicationSet can
prune what its Applications deployed. If the apps have converged by then, it's one careful step in the deployment
repository, where the list of apps would live (Dani, 2026-12-06).

## Decisions

| ID     | Decision                                                                                                                                                                                     | Who, when        |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| **D1** | A new repository, `pauseai-es`, rather than restructuring the backoffice's ([ADR-0001](adr/0001-monorepo-layout.md))                                                                         | Dani, 2026-12-05 |
| **D2** | In: the backoffice, the new site, the presentations, the merchandise. Out: `outreach` (private, contact lists) and `aiontheballot` (a platform for others too)                               | Dani, 2026-12-05 |
| **D3** | One folder per app under `apps/`; the root `packages/` for what two or more apps use ([ADR-0001](adr/0001-monorepo-layout.md))                                                               | Dani, 2026-12-05 |
| **D4** | Every repository is imported with its history; CI fetches only what it needs ([ADR-0001](adr/0001-monorepo-layout.md), [ADR-0002](adr/0002-release-and-deploy.md))                           | Dani, 2026-12-05 |
| **D5** | The site's content is edited in the backoffice, not in Payload or another CMS ([ADR-0003](adr/0003-site-content.md))                                                                         | Dani, 2026-12-05 |
| **D6** | The website is rebuilt in Next.js, in Spanish only, without the automatic translation pipeline inherited from Global's                                                                       | Dani, 2026-12-05 |
| **D7** | One toolchain for every app, the slango configs' with Knip; the site on the backoffice's frontend stack ([ADR-0004](adr/0004-technology-and-conventions.md))                                 | Dani, 2026-12-05 |
| **D8** | The backoffice keeps its own folders (`apps/backoffice/apps/web`), so the move changes only what reaches the root ([ADR-0001 §2](adr/0001-monorepo-layout.md#2-where-each-repository-lands)) | Dani, 2026-12-06 |
| **D9** | The code is MIT; the merchandise's designs stay CC BY-SA 4.0; the presentations' content is CC BY 4.0 ([ADR-0001 §5](adr/0001-monorepo-layout.md#5-licences))                                | Dani, 2026-12-06 |

## Open questions

- **Q1. Global's changes to the current website.** 160 commits were waiting to be merged on 2026-12-05.
  Recommendation: don't merge them, and keep the current site on security updates until the switch.
- **Q2. Where the new site's signups go.** Global's form embedded, as today, or the site's own form, writing to the
  backoffice. The second makes PauseAI España responsible for that data, with its own privacy notice, and Global would
  no longer get those signups unless they're passed on. To agree with Global first.
- **Q3. A licence for the repository.** Decided 2026-12-06: D9.
- **Q4. Who edits content.** A new staff role, or a capability of the existing ones (the content spec).
- **Q5. Analytics on the new site.** None, or a cookie-less, self-hosted one; either way no third-party trackers
  ([ADR-0004 §3](adr/0004-technology-and-conventions.md#3-the-site)). Before the site goes to staging.

## Tracking

| Phase                            | Status                             | Notes                                          |
| -------------------------------- | ---------------------------------- | ---------------------------------------------- |
| 1. Skeleton                      | Done                               | CI and the release green on `main`, 2026-12-06 |
| 2. The backoffice moves in       | Deployed from here; archiving left |                                                |
| 3. The shared brand              | Not started                        |                                                |
| 4. The new site                  | Started                            |                                                |
| 5. Presentations and merchandise | Not started                        |                                                |

**Last reviewed:** 2026-12-05

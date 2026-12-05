# ADR-0001: One repository for PauseAI España's apps, one folder per app

- **Status:** Accepted (Dani, 2026-12-05: D1 to D4)
- **Date:** 2026-12-05
- **Deciders:** Dani; drafted by Claude
- **Relates to:** [PLAN](../PLAN.md) D1 to D4; [ADR-0002](0002-release-and-deploy.md),
  [ADR-0003](0003-site-content.md)

## Context

- **Four public apps in four repositories:**
  - the website (`pauseai-website-es`), a SvelteKit fork of PauseAI Global's;
  - the backoffice, a Turborepo with Next.js, Fastify and Postgres;
  - the presentations, a Turborepo of Slidev decks;
  - the merchandise: SVG designs, a Python pipeline and a web generator.
- **The last three are built the same way:** pnpm, Changesets, the slango configs, oxlint, Prettier, a Docker image
  and a Helm chart each, released by the same kind of workflow. Keeping them current means three dependency updates
  and three lockfiles every time.
- **The website is being rebuilt** (D6). It inherits Global's machinery: an automatic translation pipeline, pages
  written for other countries, and Global's changes to merge (160 commits waiting on 2026-12-05). Its content will be
  edited in the backoffice ([ADR-0003](0003-site-content.md)), so the site and the backoffice will change together.
- **What the apps share, or will:** the brand (`merchandise/brand`: tokens, fonts, logos, guidelines), the UI
  preset (the backoffice's Panda preset), and, for the site and the backoffice, the content API.
- **Two repositories stay out (D2):** `outreach` is private and holds contact lists, while everything here is
  public; `aiontheballot` is a platform for other organisations too (its name lives in config), not one of PauseAI
  España's own apps.
- **Git history, measured 2026-12-05:** backoffice 4.8 MB (285 commits), presentaciones 129 MB (121), merchandise
  55 MB (97).

## Options considered

1. **Where the repository starts.**
   - (a) Rename the backoffice's repository and restructure it. It keeps its settings, issues and history, but its
     root (docs, configs, CLAUDE.md) is the backoffice's, and would move anyway.
   - (b) **A new repository, `pauseai-es`**, into which each app moves with its history.
2. **Layout.**
   - (a) A folder per app at the root (`backoffice/`, `site/`…), next to `packages/` and `docs/`.
   - (b) Flat `apps/` and `packages/` across every app (`apps/backoffice-web`, `packages/backoffice-db`…).
     Conventional, but each import rearranges an app's folders, and an app no longer reads as one place.
   - (c) **One folder per app under `apps/`**, each holding its deployables and its own `packages/`; the root
     `packages/` for what two or more apps use.
3. **History.**
   - (a) Import each app's current tree only, and keep the old repositories archived for their history.
   - (b) **Import every commit**, its paths rewritten into the app's folder, and let CI fetch only what it needs.

Dani chose 1b ("creating a new one instead of restructuring backoffice is simpler"), 2c (a folder "for backoffice,
site, presentaciones and merchandise") and 3b.

## Decision

### 1. Layout

```text
pauseai-es/
  apps/
    backoffice/      web/, api/, forms/, packages/{db,domain,i18n,observability,ui}, db/, e2e/, helm-charts/, docs/
    site/            the new website (PLAN, phase 4)
    presentaciones/  presentations/*, packages/*, charts/
    merchandise/     designs/, packages/*, scripts/, charts/
  packages/          libraries two or more apps use: brand first (PLAN, phase 3)
  docs/              the plan and the repo-wide decision records
  scripts/           the release scripts (ADR-0002)
```

- **An app** is everything one product needs: its deployables, its chart, its docs and decision records, its
  scripts, and `packages/` for the libraries only it uses. Its CLAUDE.md applies on top of the root's.
- **A library moves to the root `packages/`** when a second app needs it, not before, and keeps its package name.
  The backoffice's UI preset is the first expected to (PLAN, phase 3).
- **The root** holds the workspace and what every app shares: `package.json`, `pnpm-workspace.yaml`, `turbo.json`,
  the lockfile, Changesets, the CI and release workflows, the lint and format configs, Renovate, and the release
  scripts.

### 2. Where each repository lands

Each import rewrites the paths in the history (`git filter-repo`), so `git log --follow` and `git blame` find a file
in its new place. The root files that become the repository's (workspace, lockfile, CI, lint and format configs,
Renovate, Changesets' config) are merged into the root by hand, in the import's own commit.

| From                                                                 | To                                 |
| -------------------------------------------------------------------- | ---------------------------------- |
| backoffice `apps/{web,api,forms}`                                    | `apps/backoffice/{web,api,forms}`  |
| backoffice `packages/*`                                              | `apps/backoffice/packages/*`       |
| backoffice `db/`, `e2e/`, `helm-charts/`, `docs/`                    | `apps/backoffice/`, same names     |
| backoffice CLAUDE.md, CONTRIBUTING.md, README.md, `compose.yaml`     | `apps/backoffice/`                 |
| backoffice `scripts/` of its own (sealing, checks, mutation testing) | `apps/backoffice/scripts/`         |
| backoffice `scripts/` for releasing                                  | `scripts/`, generalised (ADR-0002) |
| presentaciones, all but its root files                               | `apps/presentaciones/`             |
| merchandise, all but its root files                                  | `apps/merchandise/`                |

The backoffice loses its own `apps/` level: `apps/backoffice/apps/web` would say it twice.

### 3. Workspace

`pnpm-workspace.yaml` lists `apps/*`, `apps/backoffice/*`, `apps/*/packages/*`,
`apps/presentaciones/presentations/*` and `packages/*`; a folder without a `package.json` (docs, charts) is not a
package. Package names stay as they are on import (`@backoffice/*`, `@pauseai-es/*`), so their changelogs, image
names and imports don't change with the move.

### 4. Docs and decisions

The plan and the decision records in `docs/` are repo-wide. Each app keeps its own in `apps/<app>/docs/`, its
decision records numbered on their own; a link, not a number alone, says which one is meant.

### 5. Licences

Each app keeps its licence files as they are. The repository has no root licence until one is chosen (PLAN Q3).

## Consequences

- **Easier:** one dependency update, one lockfile and one CI for every app; the site and the backoffice change in
  one commit; the brand has one source.
- **Harder:**
  - A clone carries every app's history, about 190 MB, most of it the presentations': CI uses partial clones
    (ADR-0002).
  - CI must build and test only what a change touches, or a typo in a deck runs the backoffice's database tests
    (ADR-0002).
  - The backoffice's rules (public, nothing about the infrastructure, no personal data) now bind every app.
  - Whoever can change the merchandise or the site can change the backoffice: when others contribute, branch
    protection and CODEOWNERS guard the backoffice's migrations and authentication.
- **Revisit:** if an app ever needs another visibility, it moves out again, history included.

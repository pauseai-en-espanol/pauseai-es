# CLAUDE.md

PauseAI España's apps in one repository, being assembled.

- Plan, decisions taken and open questions: `docs/PLAN.md`
- Repo-wide decisions: `docs/adr/` (0001 layout, 0002 release and deploy, 0003 the site's content, 0004 technology
  and conventions)
- Each app has its own CLAUDE.md, docs and decision records in its folder; when working there, they apply on top of
  this file.

## Non-negotiables (every app)

- **This repository is public: nothing about the infrastructure.** No hosts but the public sites', no cluster or
  kubectl context names, provider, in-cluster service names, gateway names, runner names, or the deployment
  repository's identity or layout, in code, docs, comments, tests or commit messages. They live in the private
  deployment repository; CI reads what it needs from repository variables. Examples are fictional (`example.org`,
  `.test`, documentation IP ranges).
- **No personal data in the repository, ever:** no member, contact, export, CSV, form answer or Airtable record.
  Fixtures and seeds are obviously fictional ("Persona de ejemplo", `@ejemplo.test`).
- **Git:** commits are allowed; keep history flat (rebase, never merge commits). Never push without being asked:
  pushing `main` releases.
- **Accessibility:** WCAG 2.2 AA.
- **Markdown:** lines up to 120 characters, tables exempt (`.markdownlint-cli2.yaml`).

## Layout ([ADR-0001](docs/adr/0001-monorepo-layout.md))

- `apps/<app>/`: everything one app needs (deployables, chart, docs and decision records, scripts) and a `packages/`
  for libraries only it uses.
- `packages/`: libraries two or more apps use (`site-ui`: the site's look, which the backoffice's menu editor shares).
  A library moves here when a second app needs it, not before.
- The root: the workspace and the tooling every app shares, and the release scripts
  ([ADR-0002](docs/adr/0002-release-and-deploy.md)).

## Commands

Node 26 (`.nvmrc`) and pnpm 12 (`packageManager`). Each app's own commands are in its folder.

| Command                                       | What it does                                                               |
| --------------------------------------------- | -------------------------------------------------------------------------- |
| `pnpm install` · `pnpm dev` · `pnpm build`    | Install, run locally, build                                                |
| `pnpm lint` · `pnpm format`                   | oxlint, markdownlint and Knip · Prettier                                   |
| `pnpm build:check` · `pnpm test`              | Type check · unit tests (each package's, and the release scripts')         |
| `pnpm verify [base]`                          | Everything a push must pass, cheapest first (`scripts/verify.sh`)          |
| `pnpm release:note` · `pnpm release:empty`    | A changeset for the change, or an empty one for docs and CI                |
| `node scripts/release-plan.mjs`               | The deployables whose version is ahead of their chart's tag                |
| `node scripts/check-deployables-released.mjs` | Every deployable a change touched is in the changesets (the pre-push hook) |

The release units, the charts whose image tags the release writes, are in `scripts/release-units.mjs`: each app adds
its own when it moves in.

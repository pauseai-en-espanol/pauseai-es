# ADR-0002: Release and deploy each app on its own, from one repository

- **Status:** Proposed (Claude, 2026-12-05; taken as decided unless Dani objects)
- **Date:** 2026-12-05
- **Deciders:** Dani; drafted by Claude
- **Relates to:** [PLAN](../PLAN.md) phases 1, 2 and 5; [ADR-0001](0001-monorepo-layout.md); the backoffice's
  ADR-0001 §4 (images and CI)

## Context

- **How the three apps that move release today, the same way:** after CI passes on `main`, Changesets bumps the
  versions and commits them. A release plan compares each deployable's package version with the image tag in its
  chart. What is due is built on the `pauseai-en-espanol` organisation's self-hosted runner and pushed to the
  registry's `pauseai-es` project as `<version>.<short sha>`. The new tags are written into the chart and committed,
  and Argo CD deploys each app from its chart on `main`.
- **Where they differ:**
  - The backoffice's chart is an umbrella with a subchart per deployable; the presentations and the merchandise use
    a single static-site chart.
  - The backoffice reads its runner's labels from the repository variable `SELF_HOSTED_RUNS_ON`; the presentations'
    workflow writes them out.
  - CI needs more for some apps: the backoffice's database tests need Postgres, its end-to-end tests a browser, its
    charts Helm; the merchandise's designs job runs a Python pipeline that must reproduce every generated file.
- **The current website** tags its image with the commit and has no Changesets. It isn't imported but replaced
  (PLAN, phase 4).

## Options considered

1. **What deploys as a unit.**
   - (a) One chart and one Argo CD Application for the whole repository: a change to one app rolls out every app.
   - (b) **Each app keeps its own chart and Application**, as today.
2. **Release workflows.**
   - (a) One per app, each filtered by its paths: the same workflow three or four times over.
   - (b) **One workflow that walks every app's chart.**
3. **What CI runs.**
   - (a) Everything on every change: the backoffice's database and end-to-end tests for a typo in a deck.
   - (b) **What a change touches:** Turborepo's `--affected` for build, type check and tests, and each app's own
     jobs only when its paths change.

Claude recommends 1b, 2b and 3b.

## Decision

### 1. Charts and Applications

- Each app keeps its chart in its folder: `apps/backoffice/helm-charts/backoffice`,
  `apps/presentaciones/charts/static`, `apps/merchandise/charts/static`, and the site's own (PLAN, phase 4).
- Each keeps its Argo CD Application, with the same name, namespace, secrets and values. Moving an app changes only
  the Application's source, this repository and the chart's new path, in the private deployment repository.
- The new site takes over the current website's Application when it switches (PLAN, phase 4), so the namespace and
  the route stay.

### 2. Images and versions

- Image names stay as they are, in the registry's `pauseai-es` project; tags stay `<version>.<short sha>`, never
  `:latest`. The first release from here carries on each app's version.
- One Changesets configuration for the repository. Every deployable is a versioned private package, and
  `scripts/check-deployables-released.mjs` makes a change name every deployable it touches, as the backoffice's
  script does.

### 3. Release

One workflow, after CI passes on `main`:

1. **Version:** apply the changesets and commit the result, as today.
2. **Deploy:** `scripts/release-plan.mjs` walks the release units in `scripts/release-units.mjs`, each a chart and
   the deployables whose tags it holds, and compares each package's version with its tag. What is due is built and
   pushed, one image at a time; the tags are written into their charts, in one commit, and each release is tagged in
   git as `<package>@<version>`, as Changesets names releases. A failed or skipped run is picked up by the next.

### 4. CI

- **Runners:** pull requests on GitHub-hosted runners; `main` and releases on the organisation's self-hosted runner,
  whose labels every job reads from `SELF_HOSTED_RUNS_ON`. No labels in workflow files.
- **Every change:** lint, format and Markdown checks across the repository (cheap); build, type check and tests
  through `turbo run … --affected`.
- **An app's own jobs, when its paths change:** the backoffice's database tests, end-to-end tests, Helm lint and
  network-policy check; the merchandise's designs pipeline.
- **As today:** actions pinned by SHA; no `pull_request_target`; outside contributors' workflows wait for approval;
  the registry's host masked in the logs.
- **Checkouts:** the jobs that need history (Changesets, `--affected`) clone with `filter: blob:none`, every commit
  but each file's contents only when read; the rest clone shallow.

### 5. Moving an app in

1. Its repository stops taking changes, after its open pull requests are merged or closed and what is pending is
   released.
2. It is imported ([ADR-0001 §2](0001-monorepo-layout.md#2-where-each-repository-lands)), and CI and one release
   from here are green.
3. The Application's source switches to this repository; the deploy is checked.
4. The old repository is archived, with a pointer here. Until the deploy is checked, pointing the Application back
   is the rollback.

## Consequences

- **Easier:** one release workflow and one runner configuration to keep; an app's rollout never waits on another's.
- **Harder:** the release plan and CI's path filters learn each app as it arrives.
- **Risk accepted:** each app's first release from here must produce the image names its values expect; the import's
  checklist (PLAN) checks it before the Application switches.
- **Revisit:** a staging environment for the site adds an Application and a values file, not a workflow.

# ADR-0004: Technology and conventions

- **Status:** Accepted (Dani, 2026-12-05: D7, "cool")
- **Date:** 2026-12-05
- **Deciders:** Dani; drafted by Claude
- **Relates to:** [PLAN](../PLAN.md) D7 and Q5; [ADR-0001](0001-monorepo-layout.md),
  [ADR-0003](0003-site-content.md); the backoffice's ADR-0003 (application stack); slango's tooling radar

## Context

- **One way of working across repositories** is already the rule: the backoffice, the presentations and the
  merchandise share the slango configs, and the backoffice's ADR-0003 set its stack to match the projects before it.
- **slango's tooling radar** (last reviewed 2026-09-07) lists what joins that stack and when:
  - Knip: any time;
  - Lefthook, for husky and lint-staged: the next time the hook presets are touched;
  - Oxfmt, for Prettier: when it ships a stable release. Checked 2026-12-05: still a 0.x beta
    ([Oxfmt Beta](https://oxc.rs/blog/2026-02-24-oxfmt-beta)).
- **The new site is public,** unlike everything in the backoffice but its census form: speed, search engines,
  accessibility and visitors' privacy matter, and its content comes from the backoffice ([ADR-0003](0003-site-content.md)).

## Options considered

1. **The toolchain.** (a) Choose afresh for the new repository. (b) **The one the apps share**, with the radar's
   changes as they come due.
2. **The site's stack.** (a) Something new for a public site (Astro, a static generator). (b) **The backoffice's
   frontend stack**, with rules for a public site.
3. **The radar's open items.**
   - Knip: (a) later; (b) **in phase 1**.
   - Hooks: (a) Lefthook from the start; (b) **husky and lint-staged until every app has moved in**, so each comes in
     with its hooks unchanged, then Lefthook for the whole repository in one step.
   - Oxfmt: **not until it's stable**, as the radar says.

Claude recommended 1b, 2b, 3b, husky first and no Oxfmt; Dani agreed.

## Decision

### 1. Toolchain, every app

- Node 26, pnpm 12, Turborepo 2, TypeScript 7, strict, ES modules only.
- oxlint with type-aware rules, Prettier and markdownlint, through the slango configs (`@slango.configs/*`).
- Vitest 5 for unit tests, next to the code as `*.spec.ts`; Playwright for end-to-end tests, against production
  builds.
- Changesets 3; Renovate with the 3-day release delay; husky and lint-staged; Knip from phase 1.
- Dependencies at exact versions; GitHub Actions pinned by SHA.

### 2. The backoffice

As its ADR-0003 says: Next.js 16 and React 19, Panda CSS with Ark UI, Fastify, Kysely, dbmate, Postgres 18, Better
Auth, Zod, use-intl, GlitchTip through the Sentry SDKs. Nothing changes with the move.

### 3. The site

- **Next.js 16** (App Router) and React 19. Server components by default; client components only where interaction
  needs them.
- **Panda CSS and Ark UI** through the shared preset (`packages/ui`), its tokens from `packages/brand`.
- **Spanish only,** the text in message files read through use-intl, as the backoffice's. No translation pipeline.
  ([ADR-0005](0005-languages-of-the-site.md), 2026-12-31: the site in Catalan, Galician and Basque too; the backoffice
  stays in Spanish.)
  _(Changed by [ADR-0005](0005-languages-of-the-site.md): the site's pages are translated to Catalan, Galician and
  Basque, each by whoever takes it on; still none by itself.)_
- **No database:** content comes from the backoffice's API; pages are static and refreshed when something is
  published ([ADR-0003](0003-site-content.md)).
- **Content is data, never code:** Markdown and a fixed set of named blocks, rendered on the server. Nothing read
  from the database runs as code: no MDX compiled from it, no raw HTML passed through.
- **Zod** checks every form and every API response the site reads.
- **sharp**, which Next.js brings and the backoffice's API uses, crops the covers for the social cards (2026-12-30).
- **Accessibility:** WCAG 2.2 AA, checked with axe in the Playwright tests, as the backoffice's are.
- **Speed:** Google's "good" Core Web Vitals as the budget: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Images resized
  when uploaded and served as AVIF or WebP.
- **Search engines:** Next.js's metadata, a sitemap, schema.org data as JSON-LD and social cards. Addresses
  are in Spanish, and the English ones the current site had redirect to them (PLAN D12); dropped pages answer 404 (D10).
- **Privacy:** no third-party trackers or cookies the site doesn't need. Errors go to GlitchTip with the
  backoffice's privacy options (its `observability` package). Visits are counted by PauseAI España's own Plausible,
  without cookies; its code is served by the site, and the page sends to it (PLAN Q5).

### 4. Conventions

- Identifiers, code comments and docs in English; interface text in Spanish.
- Each app's own conventions (its CLAUDE.md, CONTRIBUTING.md) apply on top of these.

## Consequences

- **Easier:** one toolchain and one set of configs to keep current, from slango; a person or an agent moving between
  apps finds the same tools.
- **Harder:** the site follows the backoffice's Next.js upgrades, and the other way round.
- **Revisit:** Lefthook once the last app has moved in (PLAN, phase 5); Oxfmt when it is stable; the radar's next
  review.

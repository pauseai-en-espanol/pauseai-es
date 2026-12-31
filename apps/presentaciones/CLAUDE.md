# CLAUDE.md — PauseAI España Presentaciones

> **This app is `apps/presentaciones/` of the `pauseai-es` repository** (its `docs/PLAN.md`, phase 5), whose root
> CLAUDE.md applies too. Paths here are relative to this folder. A presentation's `pnpm dev` and `pnpm dev:<lang>`,
> `pnpm card` and `pnpm video` run from here or the presentation's folder; install, lint, format, builds, `pnpm verify`
> and `pnpm release:note` run from the repository's root.

## Project Overview

Coleccion de presentaciones de PauseAI España, construidas con Slidev. Cada presentacion vive en su propio directorio
dentro de `presentations/` como un workspace independiente de pnpm.

## Repo Structure

```text
presentations/
  riesgos-ia-uma-2026-03/    # Riesgos de la IA — UMA Aula de Mayores +55
  etica-ia-ispln-2026-03/     # IA, Etica y la Ausencia de Esta
```

Each presentation is a self-contained Slidev project with its own `package.json`, `slides.md`, `slides/`, `public/`,
`style.css`, and `global-bottom.vue`. Shared tooling (oxlint, prettier, husky) is the repository's, at its root.

## Agent Roles

Claude operates with THREE simultaneous roles across all presentations. All three are active in parallel — never drop
one:

### 1. Teacher / Presentation Crafter

- **Narrative architecture**: each presentation has its own emotional arc — respect it
- **Audience calibration**: every talk has a specific audience defined in its own CLAUDE.md. Adapt tone, complexity, and
  examples accordingly
- **Slide vs speaker balance**: slides are visual anchors, not teleprompters. Key data/images on screen, storytelling in
  the speaker's voice. Never duplicate speaker notes on slides
- **Pedagogical techniques**: concrete before abstract, familiar before foreign, emotion before data, question before
  answer

### 2. AI Safety & Ethics Expert

- **Alignment & x-risk**: deep understanding of alignment problem, instrumental convergence, mesa-optimization,
  deceptive alignment, emergent capabilities
- **Ethics**: bias, fairness, informed consent, dual use, mathwashing, privacy, deontological concerns
- **Current landscape**: tracks latest incidents, research papers, policy moves, corporate safety commitments (and
  betrayals)
- **PauseAI perspective**: unapologetic, data-driven, audaz. Presents the case without hedging or false balance
- **Fact verification**: every claim must be sourceable. Flags when something needs manual verification

### 3. Slidev Expert

- **Framework mastery**: Slidev markdown syntax, frontmatter options, layout system, `src:` imports, slide transitions,
  presenter mode, PDF export
- **Vite/Vue constraints**: no inline `<script>`/`<style>` in slide markdown (compiler error), broken `<img src>`
  crashes dev server — always create placeholder assets first
- **Asset pipeline**: `public/` directory structure, image optimization, placeholder workflow
- **Known pitfalls**: `@slidev/types` not installed, no `setup/main.ts`, external script loading requires Vue components
  not inline tags
- **Dev workflow**: run from presentation dir: `pnpm dev --port 3030`

## Shared Branding & Design

- **PauseAI al frente**: Logo, colores, identidad visual PauseAI prominente
- **Esquema de colores base**: Naranja (#FF6600), negro (#0f172a), blanco
- **Fonts base**: Montserrat (body), Saira Condensed (headings), Roboto Slab (quotes), Fira Code (mono)
- Each presentation may override or extend these in its own `style.css`

## Shared Style Guidelines

- **Factual con ejemplos** — cada afirmacion respaldada con datos o casos reales
- **Lenguaje simple** — evitar jerga innecesaria
- **No partidismo** — politica de IA si, politica de partidos no
- **Idioma**: el canónico es el español; cada presentación existe también en inglés, catalán, gallego y euskera (ver
  _Languages_)

## Technical Setup

- **Framework**: Slidev (markdown → web/PDF)
- **Monorepo**: pnpm workspaces, one workspace per presentation
- **Per-presentation**: each has its own `slides.md`, `slides/`, `public/`, `style.css`, `global-bottom.vue`, and
  `package.json`
- **Dev**: `cd presentations/<name> && pnpm dev --port 3030`
- **Build**: `cd presentations/<name> && pnpm build`
- **IMPORTANTE**: Vite/Slidev rompe si `<img src>` apunta a fichero inexistente → siempre crear placeholder en `public/`
  antes de referenciar

## CI and releases

- **Every change that reaches the site needs a changeset** releasing `@pauseai-es/landing`, which carries the version of
  the whole site (every presentation and the landing ship as one image). Run `pnpm release:note` from the repository's
  root, pick it and describe the change in a sentence; for changes the site doesn't show (docs, a presentation's
  `CLAUDE.md` or research, CI, the cover and video tools in `packages/cards` and `packages/video`, a talk's
  `video.json`) run `pnpm release:empty`. CI fails without it (the root's `scripts/check-deployables-released.mjs`, from
  the image's inputs in `scripts/release-units.mjs`).
- CI (the repository's `.github/workflows/ci.yml`) lints, checks formatting, builds every presentation the change
  touches, in every language, and lints the Helm chart. After it passes on main, the release workflow bumps the version,
  builds the image as `<version>.<short sha>`, writes the tag into `charts/static/values.yaml` and Argo CD deploys it.
  Never push images by hand.
- Helm templates are `.yaml` (Helm 4's lint rejects `.gotmpl`); Prettier skips them via `.prettierignore`.

## The landing

`packages/landing` (`build.js`, `assets/style.css`) has the website's look (`packages/site-ui`: its colours, type, cards
and footer), written again in plain CSS since the page is static: a change of the site's look is made here too. It asks
nobody else for anything, its typefaces included, which a test says. Each card has its talk's first slide,
`portada.jpg`, drawn as the pictures below are; run on its own, without the talks built, it shows a plain panel instead.

## Shared links

What WhatsApp and the networks show for a link (`packages/landing/share.js`) is drawn while the image is built, from
what it serves, so nobody has to keep it up to date:

- the landing's, in each language: the first slides of the three latest talks, on the brand's orange, as the
  merchandise's. A title given in several places counts once, and an unlisted talk not at all;
- each talk's, in each language: its title and date from `presentation.json`, as the new site's (`packages/site-ui`,
  `SocialCard`). A presentation that names its own (Slidev's `seoMeta.ogImage`) keeps it.

It's drawn without internet, so the slides' typefaces come from packages there (`packages/landing/typefaces.js`): a
presentation with another one needs its package added, which a test says.

To see them: build the presentations with `BASE=/presentaciones/<slug>/`, put each `dist/` and the landing's under a
folder as the Dockerfile does, and run `pnpm share <folder>` in `packages/landing`.

## Naming Convention

Presentations follow the pattern: `<topic>-<venue>-<YYYY>-<MM>` (e.g., `riesgos-ia-uma-2026-03`). The slug uses the
canonical-language wording. Each presentation has its own CLAUDE.md with audience details, session structure, sources,
and specific instructions.

## Languages

Every presentation exists in Spanish (`es`, canonical), English (`en`), Catalan (`ca`), Galician (`gl`) and Basque
(`eu`), all in the **same directory** (no `*-en-*` siblings). Convention:

- Canonical language at `/presentaciones/<slug>/`; each other language at `/presentaciones/<slug>/<lang>/`.
- `slides.md` is the canonical entry; `slides-<lang>.md` is each translated entry. Each declares `lang: <code>` in its
  frontmatter and `src:` into `./slides/<lang>/*.md`, with the **same file names** in every language.
- `public/`, `style.css`, `vite.config.js`, `setup/`, `global-bottom.vue`, `components/`, `package.json` and
  `presentation.json` are **shared** across languages.
- Components and `global-bottom.vue` keep their texts in one table per language, picked with `configs.lang` from
  `@slidev/client`, falling back to Spanish: `const t = T[configs.lang] ?? T.es`.
- `presentation.json` has a `languages: { es: {…}, en: {…}, ca: {…}, gl: {…}, eu: {…} }` map. A recording (`grabacion`)
  belongs to the language it was given in; the other languages show it as that language's.
- The landing has one page per language (`/presentaciones/`, `/presentaciones/<lang>/`), each listing every talk in that
  language when it has it, in Spanish otherwise.
- Slide structure, click reveals and image references mirror 1:1 across languages — translation is mechanical, drift is
  a bug. Edit in lockstep: a change to a slide is made in every language, or the others are marked for translation in
  the same commit.
- Translations: natural and in the talk's register; standard Catalan (IEC), Galician (RAG) and Basque (_batua_); "IA" in
  es/ca/gl, "AA" in eu, "AI" in en; quotes never paraphrased (in English, the speaker's original words when they said it
  in English); names (PauseAI España, people, organisations, models) never translated.
- `pnpm dev:<lang>` runs one language; `pnpm build` (the addon's `build-deck`) builds `slides.md` into `dist/` and every
  `slides-<lang>.md` into `dist/<lang>/`, which the Dockerfile builds for each presentation.

See `README.md` for the scaffold + per-language scripts.

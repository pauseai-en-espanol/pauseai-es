# CLAUDE.md: the site

The new pauseai.es (PLAN, phase 4): Next.js 16, its pages and articles read from the backoffice and rendered on the
server ([ADR-0003](../../docs/adr/0003-site-content.md), [ADR-0004](../../docs/adr/0004-technology-and-conventions.md)).
It runs next to the current site, on a preview, until the switch; the current site stays as it is meanwhile.

## Rules

- **Content is data, never code.** A body is rendered from the backoffice's own parsing (`@backoffice/domain/content`)
  as React elements (`src/content/Body.tsx`): no HTML passed through, only the named blocks become anything but text.
- **Nothing third-party loads unasked.** Fonts are self-hosted; a video is a link. Global's join form is the one
  embed (PLAN Q2), named in the Content Security Policy (`next.config.js`).
- **Every answer from the backoffice is checked** with Zod (`src/backoffice/client.ts`) and cached under its tag names
  (`@backoffice/domain/site`); its refresh call (`src/app/api/refresh`) expires them.
- **Spanish only:** every word in `messages/es.json`.
- **The look is the current site's** (Dani, 2026-12-13), as tokens in `src/theme/preset.ts`, until the new design;
  every colour pairing meets WCAG 2.2 AA (`src/theme/contrast.spec.ts`).
- `@backoffice/domain` is the backoffice's: it moves to the root `packages/` once the backoffice is quiet
  (ADR-0001: a library moves when a second app needs it).

## Commands

`pnpm dev` (port 3005) · `pnpm build` · `pnpm start` · `pnpm test` · `pnpm lint` · `pnpm build:check`, from here.

| Setting          | What                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------ |
| `BACKOFFICE_URL` | The backoffice API's site port, inside the cluster                                         |
| `SITE_TOKEN`     | The secret the site and the backoffice share: sent with each read, checked on each refresh |
| `SITE_NOINDEX`   | `true` on a preview: search engines are told to stay out                                   |

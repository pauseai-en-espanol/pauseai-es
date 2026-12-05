# ADR-0003: The site's content is edited in the backoffice

- **Status:** Accepted (Dani, 2026-12-05: D5, "agreed", after asking whether the backoffice could move onto Payload
  "or we would need two systems")
- **Date:** 2026-12-05
- **Deciders:** Dani; drafted by Claude
- **Relates to:** [PLAN](../PLAN.md) D5, D6 and phase 4; [ADR-0001](0001-monorepo-layout.md); the backoffice's
  ADR-0002 (authorization and data protection) and ADR-0003 (application stack)

## Context

- **What the site needs (D6):** pages, posts and images that the team writes, schedules and publishes without a
  deploy, controlled from the backoffice.
- **What the backoffice already has:** sign-in with mandatory two-factor and optional passkeys (Better Auth), staff
  roles, row-level security on every table with each request run as its user, an audit log, scheduled jobs, a UI
  kit (its Panda preset), and an API that is the only code touching Postgres. Measured 2026-12-05: about 74,000 lines
  of TypeScript, 57 migrations, 106 row-level security policies, 34 security-definer functions, 111 test files.
- **Payload** ([payloadcms/payload](https://github.com/payloadcms/payload), checked 2026-12-05: 3.94, MIT) installs
  into a Next.js app and gives an admin panel with rich text, drafts, versions, scheduled publishing, live preview
  and image resizing. It reaches the database through one connection and checks permissions in its own code, with
  its own user accounts.

## Options considered

1. **Payload in the site, with its own database.** The editor comes ready, but there are two admin panels, two
   permission models and two sign-ins. The sign-ins could be joined by a custom Payload strategy that trusts the
   backoffice's session, at a cost, and the panels would still differ.
2. **The backoffice moved onto Payload.** One system, but a rewrite of a working app, and the database-enforced
   model of the backoffice's ADR-0002 replaced by application code.
3. **Content in the backoffice:** its tables, an editor screen and image storage, built there.

Dani chose 3.

## Decision

1. **Content lives in the backoffice's database,** in tables under the same rules as every other: row-level security
   through `private.staff_can`, grants, the audit trigger, stamps, and an entry in the RLS matrix (the backoffice's
   CONTRIBUTING.md).
2. **To begin with: pages, posts and images,** each draft, scheduled or published, with a revision kept on each save.
   The details go in a content spec in the backoffice's `docs/spec/`, reviewed before building (PLAN, phase 4).
3. **Editing** is a screen in the backoffice's web app, built on an existing editor component: Markdown with a
   preview to begin with, the format the current content is written in, plus a few named blocks for what Markdown
   can't say (an info box, an embedded form).
4. **Images** are uploaded through the API to object storage, with resized versions the site serves.
5. **The site reads published content only,** through a part of the API reserved for it, as the census form has its
   own, which can never return a draft or personal data. Publishing, and a scheduled item falling due, tell the site
   which pages to refresh.
6. **The site has no database** and no access to the backoffice's.

## Consequences

- **Easier:** one place, one sign-in, one set of rules and one audit log for people and content; the team learns one
  tool.
- **Harder:** we build what a CMS brings: the editor screen, revisions, scheduling, preview and image handling. The
  editor starts plainer than Payload's.
- **New infrastructure:** object storage for images, set up in the private deployment repository.
- **Open:** whether editing is a new staff role or a capability of existing ones (PLAN Q4).
- **Revisit:** if editors need layouts Markdown and named blocks can't express, look at a richer editor component,
  not at a second system.

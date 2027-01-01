# CLAUDE.md: the site

The new pauseai.es (PLAN, phase 4): Next.js 16, its pages read from the backoffice and rendered on the
server ([ADR-0003](../../docs/adr/0003-site-content.md), [ADR-0004](../../docs/adr/0004-technology-and-conventions.md)).
It runs next to the current site, on a preview, until the switch; the current site stays as it is meanwhile.

## Rules

- **Content is data, never code.** A body is rendered from the backoffice's own parsing (`@backoffice/domain/content`)
  as React elements (`src/content/Body.tsx`): no HTML passed through, only the named blocks become anything but text.
- **Nothing third-party loads unasked.** Fonts are self-hosted; a video is a link. Global's join form is the one
  embed (PLAN Q2), named in the Content Security Policy (`src/content-security-policy.ts`, set by `src/proxy.ts`).
- **Visits are counted by PauseAI España's own Plausible** (PLAN Q5), without cookies: `src/ui/VisitCounter.tsx`, whose
  code is bundled here, so a page only sends to it. No other analytics; anything more it's told about a visitor needs
  the privacy page to say so first.
- **What a visitor reads or presses is the backoffice's** (its content spec, §3b), and the code keeps the design and
  the kinds of block: the pages, the menu, the footer, its icons and the notice over the header. Never write an
  address of a page of the site in the code. The home page is blocks too (`src/app/[lang]/page.tsx`, its spec's §3c),
  and what they show of the newsletter, the videos and the events comes from the backoffice, its pictures included
  (`src/app/api/feed-image`): a visitor's browser asks nothing of where they are published.
- **Every answer from the backoffice is checked** with Zod (`src/backoffice/client.ts`) and cached under its tag names
  (`@backoffice/domain/site`); its refresh call (`src/app/api/refresh`) expires them. While the backoffice doesn't
  answer, the last good answer of each read is shown, and asked for again every 30 seconds. `/readyz`, the readiness
  probe, reads everything once, so a new process takes no visitors before it can show it all.
- **A picture is asked for each time,** so that one taken down is gone at once, and copied in memory
  (`src/backoffice/kept-pictures.ts`), up to 64 MB, for while the backoffice doesn't answer. `/readyz` makes the copies
  and each refresh call makes them those of what is shown then.
- **Its languages** ([ADR-0005](../../docs/adr/0005-languages-of-the-site.md)): Spanish and, once the backoffice says so,
  Catalan, Galician and Basque. Every word of the site's own is in `messages/<language>.json`, all four with the same keys
  (`src/i18n.spec.ts`), taken with `wordsIn(language)`. Each language is a root of its own (`src/app/[lang]`), so its
  pages say which they are in; the Spanish ones, whose addresses don't start with theirs, are taken to it by
  `src/proxy.ts`. A component gets a `reading` (`src/content/reading.ts`): the language it's being read in, its words, and
  where a link leads. Link with `SiteLink`, never with `Link`, so that it finds the translation or says it's in Spanish;
  and mark with `lang` whatever isn't in the page's language. What comes from the backoffice besides a page (an entry of
  the menu, a block of the home page, a theme) is said with `reading.say(thing, sayer)`, whose sayers are in
  `@backoffice/domain/short-texts`: in the language once all its words are, and until then in Spanish with its `language`.
- **The look** (Dani, 2026-12-27, from the "Explorar las dudas" prototype): ink on warm paper, white sheets with a thin
  rule, dark bands for titles, small monospace labels, orange for what is pressed; the brand's two typefaces. What
  pages share is in `src/ui/styles.ts`.
- **The colours, the logo, the icons, the header, the footer and a page's drawing (its title's band, its text, a
  section's cards; its questions and their explorer; the home page's blocks, their carousel and the outlets' line) are
  `@pauseai-es/site-ui`'s** (`packages/site-ui`), since the backoffice's editors draw them too: a change there changes
  both. Its styles are its own file, with its own prefix (`sitio`), which each app imports. Every colour pairing meets
  WCAG 2.2 AA (`contrast.spec.ts`, there).
- **Icons** are Font Awesome's free sets (icons CC BY 4.0), drawn on the server from their path data: no script or style
  of the package reaches the visitor. The footer's are any of them, by name (`drawingOf`).
- **Social cards** (`src/social`): every page states its own through `shared()`, and `/api/social/<path>` draws it from
  the page's title and its cover, chosen in the backoffice, or its pages' covers for a section without one
  (`coversOf`). The drawing is `SocialCard`'s, in `packages/site-ui`, which the editor shows too: inline styles alone, as
  its library (Satori) needs, which reads no WebP either, so `sharp` crops the covers for it. The title
  is never cut while it fits (`fit`), and only signs the typefaces have are drawn (`drawable`): for any other the
  library would ask a font service. Raise `DESIGN` in `metadata.ts` when the drawing changes: networks remember a card
  by its address.
- **The search** (`src/search`; content spec §6) is done here, over the pages' texts as they were read: `find.ts` says
  what is found and in what order, `dictionary.ts` which words are of a family, asked to the backoffice once each, and
  `search.ts` puts them together by sections. `/readyz` and each refresh call make it ready. The panel asks
  `/api/search`, in the body, so that no log has what somebody looks for; the results' page is at a word of each
  language (`SEARCH_PATHS`), taken to `src/app/[lang]/buscar` by `src/proxy.ts`. Never log a query, nor tell it to the
  analytics (`unsearched.ts`).
- **The sitemap** is `src/app/sitemap.xml`: what isn't a page is in `NO_PAGE`, in `src/proxy.ts`. A page whose `findable`
  is false is in neither, and tells search engines so.
- `@backoffice/domain` is the backoffice's: it moves to the root `packages/` once the backoffice is quiet
  (ADR-0001: a library moves when a second app needs it).

## Deploying

The image (`Dockerfile`, a Next.js standalone server) and the chart (`helm-chart/`) are released like the backoffice's
(ADR-0002): the release builds the image when the site's version moves, and writes its tag in the chart's values. The
root filesystem is read-only, so rendered pages are kept in memory only (`next.config.js`). The chart needs:

- `backofficeUrl` and `siteTokenSecret`: the backoffice API's site port and the shared secret, sealed for the site's
  namespace (the backoffice's runbook, M7, has the API's side);
- `route`: the hosts, the first of them the address in a shared link's card; `noindex: true` on a preview;
- `analytics`: the Plausible's public address and this site's name in it, a preview's apart from the live site's;
  without them no visit is counted;
- `networkPolicy`: the gateways, and the backoffice API's namespace, pod labels and site port. The API's own policy
  names this site's namespace and labels in turn (`networkPolicy.site`), for both directions. `backoffice.jobLabels`, the
  pods of the job that reads the feeds, for what it brings to show at once.

## Commands

`pnpm dev` (port 3005) · `pnpm build` · `pnpm start` · `pnpm test` · `pnpm lint` · `pnpm build:check`, from here.

| Setting            | What                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| `BACKOFFICE_URL`   | The backoffice API's site port, inside the cluster                                                      |
| `SITE_TOKEN`       | The secret the site and the backoffice share: sent with each read, checked on each refresh              |
| `SITE_NOINDEX`     | `true` on a preview: search engines are told to stay out                                                |
| `SITE_ORIGIN`      | This instance's address, which its social cards and its sitemap are at; the live site's if unset        |
| `ANALYTICS_URL`    | The self-hosted Plausible's address, which visitors' browsers send each visit to; none counted if unset |
| `ANALYTICS_DOMAIN` | This site's name in Plausible's settings                                                                |

# PauseAI Merchandise

Open-source designs for [PauseAI en Español](https://pauseai.es) —
physical merchandise (T-shirts, stickers, totes, posters) that helps spread
the message: **pause the development of frontier AI until its safety can be
ensured**.

Designs may also be contributed upstream to [PauseAI Global](https://pauseai.info).

## How this repo works

- **Designs are SVG source code.** They're authored and iterated on as text —
  often with Claude Code — and reviewed in pull requests like any other code.
  No proprietary design tool is required.
- **One folder per design** in `designs/`. Language variants live as siblings
  (`design.es.svg`, `design.en.svg`, `design.symbol.svg`).
- **Brand tokens** (colors, fonts, logos) live in `brand/` and are the single
  source of truth referenced by every design.
- **Product specs** (T-shirt print area, sticker dimensions, etc.) live in
  `products/` as YAML, so a single design can target multiple products.
- **Mockups and renders** are built from the SVG sources by
  `scripts/build-all.sh` and are never edited by hand. Both are committed so
  reviewers can see every design on GitHub: composite SVGs in `mockups/`,
  JPEGs in `renders/`.

## Web generator

`packages/web` is a website where anyone can make their own run of shirts
from these designs, in two pages:

1. **The catalogue.** Every design; pick one.
2. **The tee.** It's ready to download as it is: a ZIP with outlined SVGs
   for print shops, 300 dpi PNGs for print-on-demand services, tee mockups
   and a print sheet with sizes, inks and credits. Before that, if you
   like:
   - pick its colour. Orange, white and black print exactly as the
     chapter's own shirts; for any other colour the design adapts
     automatically, without new colours;
   - on the tees with a portrait, pick the quote, its short version and how
     the portrait is drawn;
   - under *Customise*, translate or adapt each line (long lines shrink to
     fit), and change the logo (PauseAI en Español or PauseAI Global), the
     website the QR on the back opens, and the text's colour and language.

The address bar is always the link to what's on screen: the catalogue, a
design, or a tee with its changes. The site starts in the browser's language
(Spanish or English) and each design starts clean: nothing is carried over
from the last tee, or from a link someone shared.

```sh
pnpm install             # from the repository's root
pnpm dev                 # from this folder: http://localhost:5173
pnpm check               # from the root: lint, type check, tests
```

The rendering engine lives in `packages/core` and is tested against the
Python pipeline's committed output. See [`CLAUDE.md`](./CLAUDE.md#web-generator)
for how designs reach the site.

### Docker build

```sh
# Static nginx image; the site is served from the root of its own subdomain.
# VITE_SITE_URL is the public address, used in the social preview tags.
# The build context is the repository's root: run it from there.
docker build --platform linux/amd64 \
  --build-arg VITE_SITE_URL=https://merchandise.pauseai.es \
  -f apps/merchandise/Dockerfile -t pauseai-es/merchandise:local .

# Try it locally
docker run --rm -p 8080:80 pauseai-es/merchandise:local
# → http://localhost:8080
```

Deployed with the Helm chart in `charts/static` (nginx config, optional
analytics snippet and redirects from the deployment's values), like the
presentations.

## Quickstart

1. Read [`CLAUDE.md`](./CLAUDE.md) — the brief Claude (and humans) follow
   when creating a new design.
2. Copy `designs/_template/` to `designs/<your-design-slug>/`.
3. Fill in the design's `README.md` (intent, languages, target products).
4. Iterate on the SVG. Open it in any browser to preview.
5. Open a PR.

## Layout

```text
brand/      canonical brand inputs (tokens, logos, fonts, guidelines)
designs/    source designs, one folder per concept
products/   product specs (print area, POD vendor notes)
mockups/    photos of blank products, used for previews
scripts/    Python build/export pipeline
packages/   web generator: core (rendering engine) and web (the site)
charts/     Helm chart for deploying the web generator
```

## License

- **Designs** (everything in `brand/`, `designs/`, `mockups/`, `products/`):
  [CC BY-SA 4.0](./LICENSE-DESIGNS) — share, remix, attribute, share-alike.
- **Code** (scripts, build tooling): [MIT](./LICENSE-CODE).

## Links

- [PauseAI en Español](https://pauseai.es)
- [PauseAI Global](https://pauseai.info)
- [How to contribute](./CONTRIBUTING.md)

import type { KnipConfig } from 'knip';

// Unused files, exports and dependencies across the workspace (docs/adr/0004-technology-and-conventions.md). Each app
// and package adds its own entry under `workspaces` when it moves in.
const config: KnipConfig = {
  // Not yet configured for the backoffice: its entry points (jobs, scripts, seeds, the Playwright config's
  // environment) aren't declared, so most of what Knip reports there is noise. Configuring them and fixing what is
  // real is in docs/PLAN.md (phase 2, follow-ups).
  ignoreWorkspaces: ['apps/backoffice', 'apps/backoffice/**'],
  // Called by CI's backoffice jobs: Helm is installed on the runner, dbmate is the backoffice package's own.
  ignoreBinaries: ['dbmate', 'helm'],
  // A Claude Code skill's templates: copied into a new presentation, never imported.
  ignore: ['apps/presentaciones/.claude/**'],
  workspaces: {
    'apps/merchandise/packages/web': {
      // Packs the site's .ico (scripts/icons.ts), by hand and seldom, with the ImageMagick of whoever runs it.
      ignoreBinaries: ['magick'],
    },
    'apps/presentaciones/presentations/*': {
      // Slidev loads setup/*.ts by convention (shortcuts, routes) and provides what they import (its types, its
      // router, its virtual modules); the slides (Markdown, which Knip doesn't read) name the theme.
      entry: ['setup/*.ts'],
      ignoreDependencies: ['@slidev/theme-default', '@slidev/types', 'vue-router'],
      ignoreUnresolved: ['#slidev/configs'],
    },
    'apps/presentaciones/packages/slidev-addon-pauseai': {
      // build-deck runs the Slidev of the presentation that calls it (its `pnpm build`).
      ignoreBinaries: ['slidev'],
    },
    'apps/presentaciones/packages/video': {
      // The editor runs in the browser (editor/index.html, served by lib/editor.js), and imports lib/ by its served
      // path, which Knip can't follow.
      entry: ['editor/app.js', 'lib/alinear.js', 'lib/cortes.js'],
      ignoreExportsUsedInFile: true,
    },
    'apps/site': {
      // next/font reads their files by path (src/app/fonts.ts), which Knip doesn't follow.
      ignoreDependencies: ['@fontsource/roboto-slab', '@fontsource/saira-condensed'],
    },
    'packages/site-ui': {
      // Its exports are its modules, one by one, as built in dist/ (package.json, "./*").
      entry: ['src/*.{ts,tsx}'],
    },
    '.': {
      // Run by the workflows, the git hooks and `pnpm verify`, not imported.
      entry: ['scripts/*.mjs'],
      project: ['scripts/**/*.mjs', '*.{js,ts}'],
    },
  },
};

export default config;

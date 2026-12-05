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
  workspaces: {
    '.': {
      // Run by the workflows, the git hooks and `pnpm verify`, not imported.
      entry: ['scripts/*.mjs'],
      project: ['scripts/**/*.mjs', '*.{js,ts}'],
    },
  },
};

export default config;

import type { KnipConfig } from 'knip';

// Unused files, exports and dependencies across the workspace (docs/adr/0004-technology-and-conventions.md). Each app
// and package adds its own entry under `workspaces` when it moves in.
const config: KnipConfig = {
  workspaces: {
    '.': {
      // Run by the workflows, the git hooks and `pnpm verify`, not imported.
      entry: ['scripts/*.mjs'],
      project: ['scripts/**/*.mjs', '*.{js,ts}'],
    },
  },
};

export default config;

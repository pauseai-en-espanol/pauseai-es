#!/usr/bin/env node
// Every deployable whose code changed must be in the release plan, or the release won't rebuild its image (an API
// needing a migration could ship with its image at its old tag, because no changeset named it).
//
// A deployable changed if a commit since the merge-base with the base touched it: its inputs when its release unit
// lists them, or else it or one of its workspace dependencies, as turbo sees it (scripts/release-units.mjs). It is
// released if the changesets added since the base bump it (changeset status; a "none" entry is no release, which is how
// a devDependency's bump reaches an app).
//
// Usage: node scripts/check-deployables-released.mjs <base-ref>              fail if a changed deployable isn't released
//        node scripts/check-deployables-released.mjs --affected <base-ref>   print the changed deployables
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { allDeployables, changedDeployables, resolveBase } from './lib/release.mjs';
import { releaseUnits } from './release-units.mjs';

const args = process.argv.slice(2);
const affectedOnly = args[0] === '--affected';
const base = affectedOnly ? args[1] : args[0];
if (!base) {
  console.error('usage: check-deployables-released.mjs [--affected] <base-ref>');
  process.exit(2);
}

const root = process.cwd();
const deployables = allDeployables(root, releaseUnits);
if (deployables.length === 0) {
  if (!affectedOnly) {
    console.log('No deployables yet (scripts/release-units.mjs): nothing to check');
  }
  process.exit(0);
}

let sha;
try {
  sha = resolveBase(root, base);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
const changed = changedDeployables(root, sha, deployables).map((deployable) => deployable.name);

if (affectedOnly) {
  for (const name of changed) {
    console.log(name);
  }
  process.exit(0);
}

const dir = mkdtempSync(join(tmpdir(), 'changeset-status-'));
const plan = join(dir, 'plan.json');
let released = [];
try {
  execFileSync('pnpm', ['exec', 'changeset', 'status', `--since=${sha}`, `--output=${plan}`], {
    cwd: root,
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  released = JSON.parse(readFileSync(plan, 'utf8'))
    .releases.filter((release) => release.type !== 'none')
    .map((release) => release.name);
} catch (error) {
  // Typically packages changed with no changeset at all: say so, and check against an empty plan.
  process.stderr.write(String(error?.stderr ?? error));
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const missing = changed.filter((name) => !released.includes(name));
if (missing.length > 0) {
  console.error(
    "These deployables changed but no changeset releases them, so their images wouldn't be rebuilt:",
  );
  for (const name of missing) {
    console.error(`  ${name}`);
  }
  console.error("Run 'pnpm release:note' and include them.");
  process.exit(1);
}
console.log('Every changed deployable is in the release plan');

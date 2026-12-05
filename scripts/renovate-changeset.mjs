#!/usr/bin/env node
// Renovate PRs don't write changesets. Adds a patch changeset for every workspace package the PR touches and every
// deployable it changes (a root or devDependency bump changes deployables whose own folders it doesn't touch), or an
// empty one when there are none.
//
// Usage: node scripts/renovate-changeset.mjs <base-ref>
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { allDeployables, changedDeployables, packageDirOf, resolveBase } from './lib/release.mjs';
import { releaseUnits } from './release-units.mjs';

const base = process.argv[2];
if (!base) {
  console.error('usage: renovate-changeset.mjs <base-ref>');
  process.exit(2);
}
const root = process.cwd();
const run = (command, args, options = {}) =>
  execFileSync(command, args, { cwd: root, encoding: 'utf8', ...options });
const passes = (command, args) => {
  try {
    run(command, args, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};

if (
  passes('pnpm', ['release:check']) &&
  passes('node', ['scripts/check-deployables-released.mjs', base])
) {
  console.log(
    'No changeset needed: one exists and releases every changed deployable, or the PR changes no package',
  );
  process.exit(0);
}

const sha = resolveBase(root, base);
const mergeBase = run('git', ['merge-base', sha, 'HEAD']).trim();
const files = run('git', ['diff', '--name-only', mergeBase, 'HEAD']).split('\n').filter(Boolean);
const names = new Set();
for (const file of files) {
  const dir = packageDirOf(root, file);
  if (dir) {
    names.add(JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8')).name);
  }
}
for (const deployable of changedDeployables(root, sha, allDeployables(root, releaseUnits))) {
  names.add(deployable.name);
}

if (names.size === 0) {
  run('pnpm', ['changeset', 'add', '--empty'], { stdio: 'inherit' });
  process.exit(0);
}
const file = join(
  '.changeset',
  `renovate-${run('git', ['rev-parse', '--short', 'HEAD']).trim()}.md`,
);
// Single quotes, as Prettier writes them: CI checks main's format, and this file reaches main unchecked by the PR's
// own run (it is amended in after the checks).
const content = [
  '---',
  ...[...names].sort().map((name) => `'${name}': patch`),
  '---',
  '',
  'Dependencies bump',
  '',
];
writeFileSync(join(root, file), content.join('\n'));
console.log(content.join('\n'));

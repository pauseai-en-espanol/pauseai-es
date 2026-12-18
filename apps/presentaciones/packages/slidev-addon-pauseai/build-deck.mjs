#!/usr/bin/env node
// Builds a presentation in every language it has (the app's CLAUDE.md, "Languages"): slides.md, the canonical entry, into
// dist/, and each slides-<lang>.md into dist/<lang>/. Run from the presentation's folder, as its `pnpm build`.
//
// BASE is the address the presentation is served under, `/presentaciones/<slug>/` in the image (the Dockerfile); `/`
// when unset, for a local build.
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const base = process.env.BASE ?? '/';
const entries = readdirSync('.')
  .filter((file) => /^slides(?:-[a-z]{2})?\.md$/.test(file))
  // The canonical build empties dist/, so it goes first.
  .toSorted((a, b) => (a === 'slides.md' ? -1 : b === 'slides.md' ? 1 : a.localeCompare(b)));

for (const entry of entries) {
  const lang = /^slides-([a-z]{2})\.md$/.exec(entry)?.[1];
  const args = [
    'build',
    entry,
    '--out',
    lang ? `dist/${lang}` : 'dist',
    '--base',
    lang ? `${base}${lang}/` : base,
  ];
  console.log(`=== slidev ${args.join(' ')}`);
  const { status } = spawnSync('slidev', args, { stdio: 'inherit' });
  if (status !== 0) process.exit(status ?? 1);
}

import preset from '@slango.configs/oxlint/javascript-node.js';
import { defineConfig } from 'oxlint';

// The root's own files: the release scripts and the configs. Each app and package lints itself (turbo lint).
export default defineConfig({
  extends: [preset],
  ignorePatterns: ['apps/**', 'packages/**', '.claude/**'],
});

import { defineConfig } from '@pandacss/dev';

import { siteTokens } from './src/preset.js';

/**
 * This package's own styles, built once into dist/styles.css. Their names and variables start with `sitio`, and the
 * variables hang from the elements with that class (look.ts), so they sit in an app with styles of its own.
 */
export default defineConfig({
  preflight: false,
  include: ['./src/**/*.{ts,tsx}'],
  exclude: [],
  jsxFramework: 'react',
  outdir: 'styled-system',
  forceImportExtension: true,
  prefix: 'sitio',
  cssVarRoot: '.sitio',
  optimize: { removeUnusedTokens: true, removeUnusedKeyframes: true },
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda', siteTokens],
});

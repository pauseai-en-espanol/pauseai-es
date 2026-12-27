import { defineConfig } from '@pandacss/dev';
import { siteTokens } from '@pauseai-es/site-ui/preset';

import { sitePreset } from './src/theme/preset';

export default defineConfig({
  preflight: true,
  include: ['./src/**/*.{ts,tsx}'],
  exclude: [],
  jsxFramework: 'react',
  outdir: 'styled-system',
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda', siteTokens, sitePreset],
});

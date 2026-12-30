import { backofficePreset } from '@backoffice/ui/preset';
import { defineConfig } from '@pandacss/dev';

export default defineConfig({
  preflight: true,
  include: ['./src/**/*.{ts,tsx}'],
  exclude: [],
  jsxFramework: 'react',
  outdir: 'styled-system',
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda', backofficePreset],
  theme: {
    extend: {
      keyframes: {
        // A page on its way (Opening.tsx): fast at first and never whole, since nobody knows how long it takes.
        appear: { to: { opacity: '1' } },
        opening: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(0.95)' } },
      },
    },
  },
});

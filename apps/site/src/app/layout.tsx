import type { Metadata, Viewport } from 'next';
import type { PropsWithChildren } from 'react';

import { css } from '@styled-system/css';

import { t } from '@/i18n';
import { Footer } from '@/ui/Footer';
import { Header } from '@/ui/Header';

import { body, heading } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: { default: t('site.name'), template: `%s · ${t('site.name')}` },
  description: t('site.description'),
  // The live site's address, for canonical links and social cards. A preview isn't indexed (proxy.ts, robots.txt).
  metadataBase: new URL('https://pauseai.es'),
  referrer: 'strict-origin-when-cross-origin',
};

// Zoom stays enabled: WCAG 2.2 AA requires text to be resizable.
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

const main = css({ maxW: 'page', mx: 'auto', px: '4', pt: '8' });

// Spanish only (ADR-0004): every page is in Spanish, so screen readers read it so.
const RootLayout = ({ children }: Readonly<PropsWithChildren>) => (
  <html lang="es" className={`${body.variable} ${heading.variable}`}>
    <body>
      <Header />
      <main id="contenido" className={main}>
        {children}
      </main>
      <Footer />
    </body>
  </html>
);

export default RootLayout;

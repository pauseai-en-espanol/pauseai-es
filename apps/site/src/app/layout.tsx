import type { Metadata, Viewport } from 'next';
import type { PropsWithChildren } from 'react';

import { siteColors } from '@pauseai-es/site-ui/colors';
import { css } from '@styled-system/css';

import { analytics } from '@/analytics';
import { siteNavigation, siteNotice } from '@/backoffice/client';
import { t } from '@/i18n';
import { LIVE, shared } from '@/social/metadata';
import { Footer } from '@/ui/Footer';
import { Header } from '@/ui/Header';
import { Notice } from '@/ui/Notice';
import { VisitCounter } from '@/ui/VisitCounter';

import { body, heading } from './fonts';
import './globals.css';
import '@pauseai-es/site-ui/styles.css';

// A page that says nothing of its own is shared as the home page.
export const generateMetadata = (): Metadata => ({
  ...shared({ path: '/', title: t('home.title') }),
  title: { default: t('site.name'), template: `%s · ${t('site.name')}` },
  // A canonical link is the home page's own to say, not every page's that is shared as it.
  alternates: undefined,
  // The live site's address, for canonical links. A preview isn't indexed (proxy.ts, robots.txt).
  metadataBase: new URL(LIVE),
  referrer: 'strict-origin-when-cross-origin',
});

// Zoom stays enabled: WCAG 2.2 AA requires text to be resizable.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // The browser's bar on a phone, and the edge of a link's card on Discord.
  themeColor: siteColors.brand,
};

// The footer ends the window on a short page. The 8px are the orange line's (theme/preset.ts).
const page = css({ display: 'flex', flexDirection: 'column', minH: 'calc(100dvh - 8px)' });
const main = css({
  flex: '1',
  w: 'full',
  maxW: 'wide',
  mx: 'auto',
  px: { base: '4', md: '9' },
  pt: { base: '7', md: '10' },
});

const skip = css({
  position: 'absolute',
  left: '-9999px',
  _focus: { left: '1rem', top: '1rem', bg: 'background', p: '2', zIndex: '10' },
});

/**
 * What surrounds every page, all of it the backoffice's (content spec §3b): the notice of the moment, the menu and the
 * footer. Spanish only (ADR-0004): every page is in Spanish, so screen readers read it so.
 */
const RootLayout = async ({ children }: Readonly<PropsWithChildren>) => {
  const [navigation, notice] = await Promise.all([siteNavigation(), siteNotice()]);
  const counted = analytics();
  return (
    <html lang="es" className={`${body.variable} ${heading.variable}`}>
      <body className={page}>
        <a href="#contenido" className={skip}>
          {t('header.skip')}
        </a>
        <Notice notice={notice} />
        <Header menu={navigation.menu} />
        <main id="contenido" className={main}>
          {children}
        </main>
        <Footer footer={navigation.footer} icons={navigation.icons} />
        {counted && <VisitCounter {...counted} />}
      </body>
    </html>
  );
};

export default RootLayout;

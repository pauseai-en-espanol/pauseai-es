import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { siteColors } from '@pauseai-es/site-ui/colors';
import { between, content } from '@pauseai-es/site-ui/look';
import { css, cx } from '@styled-system/css';

import { analytics } from '@/analytics';
import { siteHome, siteLanguages, siteNavigation, siteNotice } from '@/backoffice/client';
import { readingIn } from '@/content/reading';
import { shownLanguage } from '@/content/shown-language';
import { wordsIn } from '@/i18n';
import { homeIn } from '@/languages';
import { LIVE, shared } from '@/social/metadata';
import { Footer } from '@/ui/Footer';
import { Header } from '@/ui/Header';
import { Notice } from '@/ui/Notice';
import { VisitCounter } from '@/ui/VisitCounter';

import { body, heading } from '../fonts';
import '../globals.css';
import '@pauseai-es/site-ui/styles.css';

interface Props {
  children: ReactNode;
  /** The button of the page's languages (@languages). */
  languages: ReactNode;
  params: Promise<{ lang: string }>;
}

// A page that says nothing of its own is shared as the home page.
export const generateMetadata = async ({ params }: Pick<Props, 'params'>): Promise<Metadata> => {
  const language = await shownLanguage((await params).lang);
  const name = wordsIn(language)('site.name');
  return {
    ...shared({ path: homeIn(language), title: (await siteHome()).title, language }),
    title: { default: name, template: `%s · ${name}` },
    // A canonical link is the home page's own to say, not every page's that is shared as it.
    alternates: undefined,
    // The live site's address, for canonical links. A preview isn't indexed (proxy.ts, robots.txt).
    metadataBase: new URL(LIVE),
    referrer: 'strict-origin-when-cross-origin',
  };
};

// Zoom stays enabled: WCAG 2.2 AA requires text to be resizable.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // The browser's bar on a phone, and the edge of a link's card on Discord.
  themeColor: siteColors.brand,
};

// The footer ends the window on a short page. The 8px are the orange line's (theme/preset.ts).
const page = css({ display: 'flex', flexDirection: 'column', minH: 'calc(100dvh - 8px)' });
const middle = cx(between, css({ flex: '1' }));

/** For whoever goes by the keyboard, to skip the menu (WCAG 2.4.1): out of sight until it has the focus. */
const skip = css({
  position: 'fixed',
  left: '-9999px',
  top: '3',
  zIndex: '10',
  px: '5',
  py: '3',
  borderRadius: 'lg',
  boxShadow: 'lg',
  bg: 'text',
  color: 'surface',
  fontWeight: '700',
  textDecoration: 'none',
  _hover: { color: 'surface' },
  _focus: { left: '3', outlineColor: 'brand' },
});

/**
 * What surrounds every page, all of it the backoffice's (content spec §3b): the notice of the moment, the menu and the
 * footer. A language of the site's is a root of its own (proxy.ts), so its pages say which they are in.
 */
const RootLayout = async ({ children, languages, params }: Readonly<Props>) => {
  const { lang } = await params;
  const [language, offered, navigation, notice] = await Promise.all([
    shownLanguage(lang),
    siteLanguages(),
    siteNavigation(),
    siteNotice(),
  ]);
  const reading = await readingIn(language);
  const counted = analytics();
  return (
    <html lang={language} className={`${body.variable} ${heading.variable}`}>
      <body className={page}>
        <a href="#contenido" className={skip}>
          {reading.t('header.skip')}
        </a>
        <Notice notice={notice} reading={reading} />
        <Header
          menu={navigation.menu}
          reading={reading}
          languages={offered.length === 0 ? null : languages}
        />
        <div className={middle}>
          <main id="contenido" className={content}>
            {children}
          </main>
        </div>
        <Footer footer={navigation.footer} icons={navigation.icons} reading={reading} />
        {counted && <VisitCounter {...counted} />}
      </body>
    </html>
  );
};

export default RootLayout;

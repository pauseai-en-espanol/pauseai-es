import type { SiteImage } from '@backoffice/domain/images';
import type { BodyDraw } from '@pauseai-es/site-ui/Body';
import type { ImageSource } from '@pauseai-es/site-ui/images';
import type { ReactNode } from 'react';

import { sayImage, sayTheme } from '@backoffice/domain/short-texts';
import { SiteBody } from '@pauseai-es/site-ui/Body';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { SiteDoubts } from '@pauseai-es/site-ui/Doubts';
import { textLink } from '@pauseai-es/site-ui/look';

import type { PublishedDoubt } from '@/backoffice/client';

import { InSpanish, SiteLink } from '@/ui/SiteLink';

import type { Read } from './in-language';

import { JoinForm } from './JoinForm';
import { IN_SPANISH, type Reading } from './reading';
import { inOrder, type ReadPage } from './section';

/** A link in what the backoffice writes: one of the site's own pages, followed by its router, or another site. */
export const contentLink =
  (reading: Reading) =>
  (href: string, className: string, children: ReactNode): ReactNode => (
    <SiteLink href={href} className={className} reading={reading}>
      {children}
    </SiteLink>
  );

/** One of the site's pictures, in the widths this app gives it in. */
const sourceOf = <T extends SiteImage>(image: T): T & ImageSource => ({
  ...image,
  src: (width) => `/api/image/${image.id}/${width}`,
});

/** A theme's name as it's read, and which language that is in: a doubt's own may be another. */
const themeIn = (reading: Reading, inSpanish: string) => {
  const { theme, language } = reading.say({ theme: inSpanish }, sayTheme);
  return reading.language === 'es'
    ? { theme }
    : { theme, themeLanguage: language ?? reading.language };
};

/** What a text needs of the site: its links, its pictures, its form, its section's pages and the doubts. */
export const bodyDraw = ({
  reading = IN_SPANISH,
  images = [],
  subpages = [],
  doubts = [],
}: {
  reading?: Reading;
  images?: readonly SiteImage[];
  subpages?: readonly ReadPage[];
  doubts?: readonly Read<PublishedDoubt>[];
} = {}): BodyDraw => ({
  link: contentLink(reading),
  image: (id) => {
    const image = images.find((one) => one.id === id);
    return image && sourceOf(reading.say(image, sayImage));
  },
  joinForm: () => (
    <JoinForm
      title={reading.t('content.joinTitle')}
      fallback={reading.t('content.joinFallback')}
      fallbackLink={reading.t('content.joinFallbackLink')}
    />
  ),
  // A link, not an embed (ADR-0004, privacy).
  video: (href, className) => (
    <a href={href} className={className}>
      {reading.t('content.video')}
    </a>
  ),
  quoteSource: (source) => reading.t('content.quoteSource', { source }),
  doubts: () =>
    doubts.length === 0 ? null : (
      <SiteDoubts
        doubts={doubts.map(({ hasMore, language, original, ...doubt }) => ({
          ...doubt,
          ...themeIn(reading, doubt.theme),
          ...(language !== reading.language && {
            language,
            mark: <InSpanish reading={reading} />,
          }),
          drawn: <SiteBody body={doubt.answer} level={3} draw={bodyDraw({ reading })} />,
          link: (
            <SiteLink href={original} className={textLink} reading={reading}>
              {reading.t(hasMore ? 'doubts.more' : 'doubts.page')}
            </SiteLink>
          ),
        }))}
        words={{
          search: reading.t('doubts.search'),
          random: reading.t('doubts.random'),
          themes: reading.t('doubts.themes'),
          all: reading.t('doubts.all'),
          one: reading.t('doubts.one'),
          many: reading.t.raw('doubts.many') as string,
          none: reading.t('doubts.none'),
          claim: reading.t.raw('doubts.claim') as string,
        }}
      />
    ),
  subpages: (order) =>
    subpages.length === 0 ? null : (
      <SiteCards
        pages={inOrder(subpages, order).map(({ language, ...page }) => ({
          ...page,
          ...(language !== reading.language && { language }),
          cover: page.cover && sourceOf(page.cover),
        }))}
        link={(page, className) => (
          <SiteLink href={page.original} className={className} reading={reading}>
            {page.title}
          </SiteLink>
        )}
      />
    ),
});

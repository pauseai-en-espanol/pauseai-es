import type { ShownDoubt } from '@backoffice/domain/doubts';
import type { SiteImage } from '@backoffice/domain/images';
import type { BodyDraw } from '@pauseai-es/site-ui/Body';
import type { ReactNode } from 'react';

import { inSectionOrder } from '@backoffice/domain/content';
import { SiteBody } from '@pauseai-es/site-ui/Body';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { SiteDoubts } from '@pauseai-es/site-ui/Doubts';
import { isOwn } from '@pauseai-es/site-ui/links';
import { textLink } from '@pauseai-es/site-ui/look';
import Link from 'next/link';

import type { IndexEntry } from '@/backoffice/client';

import { t } from '@/i18n';

import { JoinForm } from './JoinForm';

/** A link in what the backoffice writes: the site's own pages, followed by its router, and any other site. */
export const contentLink = (href: string, className: string, children: ReactNode): ReactNode =>
  isOwn(href) ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className}>
      {children}
    </a>
  );

/** What a text needs of the site: its links, its pictures, its form, its section's pages and the doubts. */
export const bodyDraw = ({
  images = [],
  subpages = [],
  doubts = [],
}: {
  images?: readonly SiteImage[];
  subpages?: readonly IndexEntry[];
  doubts?: readonly ShownDoubt[];
} = {}): BodyDraw => ({
  link: contentLink,
  image: (id) => {
    const image = images.find((one) => one.id === id);
    return image && { ...image, src: (width) => `/api/image/${id}/${width}` };
  },
  joinForm: () => (
    <JoinForm
      title={t('content.joinTitle')}
      fallback={t('content.joinFallback')}
      fallbackLink={t('content.joinFallbackLink')}
    />
  ),
  // A link, not an embed (ADR-0004, privacy).
  video: (href, className) => (
    <a href={href} className={className}>
      {t('content.video')}
    </a>
  ),
  quoteSource: (source) => t('content.quoteSource', { source }),
  doubts: (themes) =>
    doubts.length === 0 ? null : (
      <SiteDoubts
        themes={themes}
        doubts={doubts.map(({ hasMore, ...doubt }) => ({
          ...doubt,
          drawn: <SiteBody body={doubt.answer} level={3} draw={bodyDraw()} />,
          link: (
            <Link href={doubt.path} className={textLink}>
              {t(hasMore ? 'doubts.more' : 'doubts.page')}
            </Link>
          ),
        }))}
        words={{
          search: t('doubts.search'),
          random: t('doubts.random'),
          themes: t('doubts.themes'),
          all: t('doubts.all'),
          one: t('doubts.one'),
          many: t.raw('doubts.many') as string,
          none: t('doubts.none'),
          claim: t.raw('doubts.claim') as string,
        }}
      />
    ),
  subpages: (order) =>
    subpages.length === 0 ? null : (
      <SiteCards
        pages={inSectionOrder(subpages, order)}
        link={(page, className) => (
          <Link href={page.path} className={className}>
            {page.title}
          </Link>
        )}
      />
    ),
});

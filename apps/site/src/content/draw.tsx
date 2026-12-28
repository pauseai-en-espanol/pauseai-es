import type { BodyDraw } from '@pauseai-es/site-ui/Body';
import type { ReactNode } from 'react';

import { inSectionOrder } from '@backoffice/domain/content';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { isOwn } from '@pauseai-es/site-ui/links';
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

/** What a text needs of the site: its links, its form and its section's pages. */
export const bodyDraw = (subpages: readonly IndexEntry[] = []): BodyDraw => ({
  link: contentLink,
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

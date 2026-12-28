import { inSectionOrder } from '@backoffice/domain/content';
import { SiteBody } from '@pauseai-es/site-ui/Body';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { isOwn } from '@pauseai-es/site-ui/links';
import Link from 'next/link';

import type { IndexEntry } from '@/backoffice/client';

import { t } from '@/i18n';

import { JoinForm } from './JoinForm';

/** A page's body (content spec §4), as the backoffice's editor shows it too (@pauseai-es/site-ui). */
export const Body = ({
  body,
  subpages = [],
}: {
  body: string;
  /** The published pages right under this one, for the block that shows them. */
  subpages?: readonly IndexEntry[];
}) => (
  <SiteBody
    body={body}
    draw={{
      // The site's own pages, followed by its router.
      link: (href, className, children) =>
        isOwn(href) ? (
          <Link href={href} className={className}>
            {children}
          </Link>
        ) : (
          <a href={href} className={className}>
            {children}
          </a>
        ),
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
    }}
  />
);

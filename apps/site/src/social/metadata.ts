import type { Metadata } from 'next';

import { t } from '@/i18n';

import { CARD } from './size';

/** The live site's address, for canonical links: a preview's pages name the live ones. */
export const LIVE = 'https://pauseai.es';

/**
 * The address this instance answers at, read at run time: a shared link's card must come from the instance shared, and
 * the live site doesn't have a preview's.
 */
const origin = (): string => process.env.SITE_ORIGIN ?? LIVE;

/**
 * The card's drawing, to raise when it changes: networks remember a card by its address, some of them for good.
 */
const DESIGN = 1;

interface Shared {
  /** The page's address, `/` for the home page. */
  path: string;
  title: string;
  description?: string | null;
  /** When what the page shows was published: a new card has a new address, so no network shows the old one. */
  version?: string;
  article?: boolean;
}

/** What a page tells the networks and messaging apps its link is shared on. */
export const shared = ({ path, title, description, version, article }: Shared): Metadata => {
  const about = description ?? t('site.description');
  const image = {
    url: `${origin()}/api/social${path === '/' ? '' : path}?v=${DESIGN}${version ? `-${Date.parse(version)}` : ''}`,
    ...CARD,
    type: 'image/png',
    alt: title,
  };
  return {
    description: about,
    alternates: { canonical: path },
    openGraph: {
      type: article ? 'article' : 'website',
      siteName: t('site.name'),
      locale: 'es_ES',
      url: `${origin()}${path}`,
      title,
      description: about,
      images: [image],
      ...(article && version ? { publishedTime: version } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      site: '@pauseai_es',
      title,
      description: about,
      images: [image],
    },
  };
};

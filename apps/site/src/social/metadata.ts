import type { ShownCover } from '@backoffice/domain/images';
import type { SiteLanguage } from '@backoffice/domain/languages';
import type { Metadata } from 'next';

import { SOCIAL_CARD } from '@pauseai-es/site-ui/social';
import { createHash } from 'node:crypto';

import { wordsIn } from '@/i18n';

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
const DESIGN = 2;

/** A drawing weighs less as a PNG; a photo, so much more that WhatsApp would leave it out. */
export const cardType = (covers: readonly unknown[]): 'image/jpeg' | 'image/png' =>
  covers.length === 0 ? 'image/png' : 'image/jpeg';

/** Each language as the networks name it. */
const LOCALES: Record<SiteLanguage, string> = {
  es: 'es_ES',
  ca: 'ca_ES',
  gl: 'gl_ES',
  eu: 'eu_ES',
};

interface Shared {
  /** The page's address, `/` for the home page. */
  path: string;
  /** The one it's in: Spanish if nothing is said. */
  language?: SiteLanguage;
  /** Where it is in each language it's in, for search engines to offer each person theirs. */
  versions?: Partial<Record<SiteLanguage, string>>;
  title: string;
  description?: string | null;
  /** When what the page shows was published. */
  version?: string;
  article?: boolean;
  /** The pictures its card has. */
  covers?: readonly ShownCover[];
}

const digest = (text: string): string =>
  createHash('sha256').update(text).digest('hex').slice(0, 8);

/**
 * A new card has a new address, so no network shows the old one: by when it was published, or by what it says; and by
 * its pictures, since a section's are its pages', and whose they are may be said at any time.
 */
const edition = ({ title, version, covers = [] }: Shared): string =>
  [
    version === undefined ? digest(title) : String(Date.parse(version)),
    ...(covers.length === 0
      ? []
      : [digest(JSON.stringify(covers.map(({ id, x, y, credit }) => [id, x, y, credit?.text])))]),
  ].join('-');

/** What a page tells the networks and messaging apps its link is shared on. */
export const shared = (page: Shared): Metadata => {
  const { path, title, description, version, article, covers = [], language = 'es' } = page;
  const { versions = {} } = page;
  const t = wordsIn(language);
  const about = description ?? t('site.description');
  const image = {
    url: `${origin()}/api/social${path === '/' ? '' : path}?v=${DESIGN}-${edition(page)}`,
    ...SOCIAL_CARD,
    type: cardType(covers),
    alt: title,
  };
  return {
    description: about,
    alternates: {
      canonical: path,
      // Whoever reads none of them is offered the Spanish one.
      ...(Object.keys(versions).length > 1 && {
        languages: { ...versions, 'x-default': versions.es },
      }),
    },
    openGraph: {
      type: article ? 'article' : 'website',
      siteName: t('site.name'),
      locale: LOCALES[language],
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

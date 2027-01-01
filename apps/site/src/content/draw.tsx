import type { SiteImage } from '@backoffice/domain/images';
import type { BodyDraw } from '@pauseai-es/site-ui/Body';
import type { ImageSource } from '@pauseai-es/site-ui/images';
import type { ReactNode } from 'react';

import { sayImage, sayTheme } from '@backoffice/domain/short-texts';
import { SiteBody } from '@pauseai-es/site-ui/Body';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { textLink } from '@pauseai-es/site-ui/look';
import { SiteQuestions } from '@pauseai-es/site-ui/Questions';

import { InSpanish, SiteLink } from '@/ui/SiteLink';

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
export const sourceOf = <T extends SiteImage>(image: T): T & ImageSource => ({
  ...image,
  src: (width) => `/api/image/${image.id}/${width}`,
});

/** A theme's name as it's read, and which language that is in: the page's own may be another. */
export const themeIn = (reading: Reading, inSpanish: string | null) => {
  const { theme, language } = reading.say({ theme: inSpanish }, sayTheme);
  return reading.language === 'es'
    ? { theme }
    : { theme, themeLanguage: language ?? reading.language };
};

/** A page where its section shows it, in the language it's in, which it says if it isn't the reader's. */
const inSection = (reading: Reading, { language, ...page }: ReadPage) => ({
  ...page,
  ...themeIn(reading, page.theme),
  ...(language !== reading.language && { language }),
});

/** A section's pages as questions, each opening where it is (content spec §3d). */
const questions = (pages: readonly ReadPage[], reading: Reading): ReactNode => (
  <SiteQuestions
    questions={pages.map((page) => {
      const { hasMore, original, answer, description } = page;
      return {
        ...inSection(reading, page),
        ...(page.language !== reading.language && { mark: <InSpanish reading={reading} /> }),
        drawn: (
          <SiteBody body={answer ?? description ?? ''} level={3} draw={bodyDraw({ reading })} />
        ),
        link: (
          <SiteLink href={original} className={textLink} reading={reading}>
            {reading.t(
              answer === null ? 'questions.read' : hasMore ? 'questions.more' : 'questions.page',
            )}
          </SiteLink>
        ),
      };
    })}
    words={{
      search: reading.t('questions.search'),
      random: reading.t('questions.random'),
      themes: reading.t('questions.themes'),
      all: reading.t('questions.all'),
      other: reading.t('questions.other'),
      one: reading.t('questions.one'),
      many: reading.t.raw('questions.many') as string,
      none: reading.t('questions.none'),
      claim: reading.t.raw('questions.claim') as string,
    }}
  />
);

/** What a text needs of the site: its links, its pictures, its form and its section's pages. */
export const bodyDraw = ({
  reading = IN_SPANISH,
  images = [],
  under = [],
}: {
  reading?: Reading;
  images?: readonly SiteImage[];
  under?: readonly ReadPage[];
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
  section: ({ view, order }) => {
    const pages = inOrder(under, order);
    if (pages.length === 0) {
      return null;
    }
    return view === 'questions' ? (
      questions(pages, reading)
    ) : (
      <SiteCards
        pages={pages.map((page) => ({
          ...inSection(reading, page),
          cover: page.cover && sourceOf(page.cover),
        }))}
        other={reading.t('questions.other')}
        link={(page, className) => (
          <SiteLink href={page.original} className={className} reading={reading}>
            {page.title}
          </SiteLink>
        )}
      />
    );
  },
});

import type { Metadata } from 'next';

import {
  byLetters,
  indexOf,
  isToLookThrough,
  plainText,
  sectionShownIn,
} from '@backoffice/domain/content';
import { sayTheme } from '@backoffice/domain/short-texts';
import { hasOpening } from '@pauseai-es/site-ui/layers';
import { textLink } from '@pauseai-es/site-ui/look';
import { SitePage } from '@pauseai-es/site-ui/Page';
import { SiteText } from '@pauseai-es/site-ui/Text';
import { css } from '@styled-system/css';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';

import {
  type PublishedPage,
  publishedPage,
  publishedPages,
  redirectFrom,
  SITE_PATH,
} from '@/backoffice/client';
import { Body } from '@/content/Body';
import { bodyDraw, contentLink } from '@/content/draw';
import { HowMade } from '@/content/HowMade';
import { asReadIn, versionsOf } from '@/content/in-language';
import { type Reading, readingIn } from '@/content/reading';
import { coversOf, pagesUnder, sectionOf } from '@/content/section';
import { pathOf } from '@/content/shown-language';
import { shared } from '@/social/metadata';
import { SiteLink } from '@/ui/SiteLink';

/**
 * A page from the backoffice, at its address (content spec §6). Rendered when first asked for and kept
 * until the backoffice says it changed, or an hour passes; an address that isn't the site's form is a 404 without
 * asking. An address the site had redirects, permanently, to where its page is now (content spec §3).
 */
export const revalidate = 3600;
export const generateStaticParams = (): { path: string[] }[] => [];

interface Props {
  params: Promise<{ lang: string; path: string[] }>;
}

const addressIn = async (params: Props['params']): Promise<string> => {
  const { lang, path } = await params;
  return pathOf(lang, path);
};

const behind = css({
  mt: '4',
  maxW: '42rem',
  pl: '4',
  borderLeftWidth: '4px',
  borderLeftStyle: 'solid',
  borderLeftColor: 'brand',
});

/** What the page is about, after how what it answers is usually said. */
const after = css({ display: 'block', mt: '2' });

/** The start of a short answer, for a search engine or a card: up to a word's end. */
const opening = (answer: string): string => {
  const text = plainText(answer);
  return text.length <= 160 ? text : `${text.slice(0, 159).replace(/\s+\S*$/u, '')}…`;
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const path = await addressIn(params);
  const page = SITE_PATH.test(path) ? await publishedPage(path) : undefined;
  if (!page) {
    return {};
  }
  const original = page.originalPath ?? path;
  const pages = await publishedPages();
  return {
    ...shared({
      path,
      language: page.language,
      versions: versionsOf(original, pages),
      title: page.title,
      description: page.description ?? (page.answer === null ? null : opening(page.answer)),
      version: page.publishedAt,
      covers: coversOf({ ...page, original }, asReadIn(pages, page.language)),
    }),
    title: page.title,
    // Kept out of the site's search and its sitemap too (content spec §3).
    ...(!page.findable && { robots: { index: false, follow: true } }),
  };
};

/** How a text was made; and of a translation whose original says something else by now, that it does. */
const Made = ({
  page: { authorship, isBehind, originalPath },
  reading,
}: {
  page: PublishedPage;
  reading: Reading;
}) => (
  <>
    <HowMade authorship={authorship} t={reading.t} />
    {isBehind && originalPath !== null ? (
      <p className={behind}>
        {reading.t('content.behind')}{' '}
        {/* To the Spanish one itself: SiteLink would lead back here. */}
        <Link href={originalPath} hrefLang="es" className={textLink}>
          {reading.t('content.behindLink')}
        </Link>
      </p>
    ) : null}
  </>
);

const ContentPage = async ({ params }: Props) => {
  const path = await addressIn(params);
  if (!SITE_PATH.test(path)) {
    notFound();
  }
  const page = await publishedPage(path);
  if (!page) {
    const to = await redirectFrom(path);
    if (to) {
      permanentRedirect(to);
    }
    notFound();
  }
  const { body, claim, answer, sources, language } = page;
  const description = page.descriptionShown ? page.description : null;
  const original = page.originalPath ?? path;
  const pages = asReadIn(await publishedPages(), language);
  const under = pagesUnder(original, pages);
  const shown = sectionShownIn(body);
  const reading = await readingIn(language, [
    body,
    answer ?? '',
    sources ?? '',
    ...(shown?.view === 'questions' ? under.map((one) => one.answer ?? '') : []),
  ]);
  const { t } = reading;
  const section = sectionOf(original, pages);
  const link = (to: { original: string }, words: string) => (
    <SiteLink href={to.original} className={textLink} reading={reading}>
      {words}
    </SiteLink>
  );
  const theme =
    page.theme === null
      ? null
      : reading.say<{ theme: string | null }>({ theme: page.theme }, sayTheme);
  const sectionInFull = section && (await publishedPage(section.original));
  const isQuestion = sectionShownIn(sectionInFull?.body ?? '')?.view === 'questions';
  const others =
    page.theme === null || !section
      ? []
      : pagesUnder(section.original, pages)
          .filter((one) => one.theme === page.theme && one.original !== original)
          .toSorted((a, b) => byLetters(a.title, b.title));
  return (
    <SitePage
      label={
        section || theme ? (
          <>
            {section ? link(section, section.title) : null}
            {section && theme ? ' · ' : null}
            {theme ? <span lang={theme.language}>{theme.theme}</span> : null}
          </>
        ) : null
      }
      wide={isToLookThrough(body)}
      index={{
        title: t('content.index'),
        sections: indexOf(body),
        link: contentLink(reading),
      }}
      title={page.title}
      lead={
        claim === null ? (
          description
        ) : (
          <>
            {t('questions.said', { claim })}
            {description === null ? null : <span className={after}>{description}</span>}
          </>
        )
      }
      made={<Made page={page} reading={reading} />}
      opening={
        hasOpening(body) ? (
          <Body body={body} part="opening" images={page.images} reading={reading} />
        ) : null
      }
    >
      <SiteText
        answer={answer}
        sources={sources}
        draw={bodyDraw({ reading })}
        others={others.map((other) => ({ path: other.path, link: link(other, other.title) }))}
        all={section && isQuestion ? link(section, t('questions.back')) : null}
        words={{
          sources: t('questions.sources'),
          others: t('questions.others', { theme: theme?.theme ?? '' }),
        }}
      >
        {body.trim() === '' ? null : (
          <Body body={body} part="rest" images={page.images} reading={reading} under={under} />
        )}
      </SiteText>
    </SitePage>
  );
};

export default ContentPage;

import type { Metadata } from 'next';

import { SEARCH_PATHS } from '@backoffice/domain/languages';
import { textLink, title } from '@pauseai-es/site-ui/look';
import { css, cx } from '@styled-system/css';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { type Reading, readingIn } from '@/content/reading';
import { shownLanguage } from '@/content/shown-language';
import { wordsIn } from '@/i18n';
import { lens } from '@/search/icons';
import { titleOf } from '@/search/quick';
import { Results } from '@/search/Results';
import { type Found, LONGEST_QUERY, searchSite, sectionsIn } from '@/search/search';
import { SearchBox } from '@/search/SearchBox';
import { SiteLink } from '@/ui/SiteLink';

/**
 * What the site has of what is looked for (content spec §6), which its address has: `?q=`, and `&en=` where only one
 * section's is wanted. At an address of its own in each language (proxy.ts). Search engines are kept out of it: what it
 * shows is in the pages.
 */
interface Props {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const styles = {
  page: css({ maxW: '60rem', mx: 'auto' }),
  title: css({ mb: '5', fontSize: 'clamp(2.4rem, 7vw, 4.2rem)', lineHeight: '1.04' }),
  box: css({
    p: { base: '4', md: '5' },
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: '2xl',
  }),
  where: css({ display: 'flex', flexWrap: 'wrap', gap: '2', mt: '4', listStyle: 'none' }),
  one: css({
    display: 'flex',
    alignItems: 'center',
    minH: '44px',
    px: '4',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: 'full',
    color: 'text',
    fontSize: '0.9rem',
    fontWeight: '700',
    textDecoration: 'none',
    _hover: { color: 'text', borderColor: 'text' },
    // The ink edge tells it apart without the orange.
    '&[aria-current]': { bg: 'brand', borderColor: 'text' },
  }),
  count: css({ mt: '3', color: 'muted', fontSize: '0.9rem' }),
  none: css({ mt: '8', fontSize: '1.1rem' }),
  sections: css({ mt: '2', pl: '6', '& li': { py: '1' } }),
};

const textOf = (value: string | string[] | undefined): string =>
  (typeof value === 'string' ? value : (value?.[0] ?? '')).trim().slice(0, LONGEST_QUERY);

export const generateMetadata = async ({ params, searchParams }: Props): Promise<Metadata> => {
  const language = await shownLanguage((await params).lang);
  const query = textOf((await searchParams).q);
  const t = wordsIn(language);
  return {
    title: query === '' ? t('search.title') : t('search.titleFor', { query }),
    alternates: { canonical: SEARCH_PATHS[language] },
    robots: { index: false, follow: true },
  };
};

/** How much is shown of what each page says. */
const SIZE = 190;

/** To see one section's alone, or all. */
const Where = ({
  found: { groups, total },
  only,
  query,
  reading: { language, t },
}: {
  found: Found;
  only: string | undefined;
  query: string;
  reading: Reading;
}) => {
  const to = (key?: string) =>
    `${SEARCH_PATHS[language]}?q=${encodeURIComponent(query)}${key === undefined ? '' : `&en=${key}`}`;
  const ones = [
    { key: undefined, title: t('search.everything'), count: total, language: undefined },
    ...groups.map((group) => ({
      key: group.key,
      count: group.hits.length,
      language: undefined,
      ...titleOf(group, language, t),
    })),
  ];
  return (
    <nav aria-label={t('search.where')}>
      <ul className={styles.where}>
        {ones.map((one) => (
          <li key={one.key ?? ''}>
            <Link
              href={to(one.key)}
              replace
              scroll={false}
              prefetch={false}
              className={styles.one}
              lang={one.language}
              aria-current={one.key === only ? 'true' : undefined}
            >
              {one.title} · {one.count}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

/** For whoever found nothing: the sections there are. */
const Instead = async ({ reading }: { reading: Reading }) => {
  const sections = await sectionsIn(reading.language);
  return sections.length === 0 ? null : (
    <div className={styles.none}>
      <p>{reading.t('search.instead')}</p>
      <ul className={styles.sections}>
        {sections.map(({ original, title: name }) => (
          <li key={original}>
            <SiteLink href={original} className={textLink} reading={reading}>
              {name}
            </SiteLink>
          </li>
        ))}
      </ul>
    </div>
  );
};

const SearchPage = async ({ params, searchParams }: Props) => {
  const { lang } = await params;
  const language = await shownLanguage(lang);
  // One the site isn't offered in has no search.
  if (language !== lang) {
    notFound();
  }
  const { q, en } = await searchParams;
  const query = textOf(q);
  const found = await searchSite(query, language, SIZE);
  const reading = await readingIn(
    language,
    found?.groups.flatMap((group) =>
      group.kind === 'links' ? [] : group.hits.map(({ of }) => of.answer ?? ''),
    ),
  );
  const { t } = reading;
  const groups = found?.groups ?? [];
  const only = groups.find(({ key }) => key === textOf(en))?.key;
  const total = found?.total ?? 0;
  return (
    <div className={styles.page}>
      <h1 className={cx(title, styles.title)}>{t('search.title')}</h1>
      <div className={styles.box} role="search">
        <SearchBox
          action={SEARCH_PATHS[language]}
          query={query}
          words={t('search.field')}
          lens={lens}
          longest={LONGEST_QUERY}
        />
        {found && groups.length > 1 ? (
          <Where found={found} only={only} query={query} reading={reading} />
        ) : null}
        {/* Always there, for what it says to be read out as it changes. */}
        <p role="status" className={found && styles.count}>
          {found === undefined
            ? ''
            : total === 0
              ? t('search.none', { query })
              : total === 1
                ? t('search.one')
                : t('search.many', { count: total })}
        </p>
      </div>
      {found && total === 0 ? <Instead reading={reading} /> : null}
      {found &&
        groups
          .filter(({ key }) => only === undefined || key === only)
          .map((group) => (
            <Results key={group.key} group={group} mark={found.mark} reading={reading} />
          ))}
    </div>
  );
};

export default SearchPage;

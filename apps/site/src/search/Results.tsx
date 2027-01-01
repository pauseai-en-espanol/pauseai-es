import type { ReactNode } from 'react';

import { SiteBody } from '@pauseai-es/site-ui/Body';
import { cardLabel, textLink, title } from '@pauseai-es/site-ui/look';
import { Picture } from '@pauseai-es/site-ui/Picture';
import { css, cx } from '@styled-system/css';
import Link from 'next/link';

import type { Reading } from '@/content/reading';
import type { ReadPage } from '@/content/section';

import { bodyDraw, sourceOf, themeIn } from '@/content/draw';
import { InSpanish, SiteLink } from '@/ui/SiteLink';
import { hidden } from '@/ui/styles';

import type { Hit } from './find';
import type { Found, Group, OutsideLink } from './search';

import { arrow } from './icons';
import { Pieces } from './Pieces';
import { titleOf } from './quick';

const styles = {
  group: css({ mt: '9' }),
  head: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: '4',
    rowGap: '1',
    pb: '2',
    borderBottom: '3px solid',
    borderBottomColor: 'brand',
    fontSize: '0.95rem',
  }),
  name: css({ fontSize: '1.9rem', lineHeight: '1.15' }),
  count: css({ ml: '2', color: 'muted', fontFamily: 'body', fontWeight: '400', fontSize: '1rem' }),
  list: css({ listStyle: 'none' }),
  row: css({
    position: 'relative',
    px: '1',
    py: '4',
    borderBottom: '1px solid',
    borderBottomColor: 'border',
  }),
  title: css({ fontSize: '1.5rem', lineHeight: '1.15' }),
  /** The whole of it is the link's, whose name stays the title. */
  link: css({
    color: 'text',
    textDecoration: 'none',
    _after: { content: '""', position: 'absolute', inset: '0' },
    _hover: {
      color: 'text',
      textDecoration: 'underline',
      textDecorationColor: 'brand',
      textDecorationThickness: '3px',
      textUnderlineOffset: '0.16em',
    },
  }),
  outside: css({ display: 'inline-block', ml: '1.5', color: 'link', rotate: '-45deg' }),
  text: css({ mt: '1.5', maxW: '46rem' }),
  within: css({
    mt: '1.5',
    color: 'muted',
    fontSize: '0.9rem',
    // Over the title's link, which is all around it.
    '& a': { position: 'relative', zIndex: '1' },
  }),
  cards: css({ listStyle: 'none', display: 'grid', gap: '4', mt: '4' }),
  card: css({
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: { base: '1fr', sm: 'minmax(7rem, 15rem) 1fr' },
    overflow: 'hidden',
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: '2xl',
    _hover: { borderColor: 'text' },
  }),
  cardAlone: css({ gridTemplateColumns: '1fr' }),
  cover: css({
    w: 'full',
    h: { base: '9rem', sm: 'full' },
    minH: { sm: '9.5rem' },
    objectFit: 'cover',
  }),
  words: css({ p: '5' }),
  question: css({
    borderBottom: '1px solid',
    borderBottomColor: 'border',
    '& details[open] :is([data-down], [data-brief])': { display: 'none' },
  }),
  summary: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    gap: '3',
    alignItems: 'center',
    px: '1',
    py: '4',
    cursor: 'pointer',
    listStyle: 'none',
    '&::-webkit-details-marker': { display: 'none' },
    _hover: { '& [data-mark]': { bg: 'subtle', borderColor: 'text' } },
  }),
  brief: css({ display: 'block', mt: '1', color: 'muted', fontSize: '0.95rem' }),
  /** A plus, a minus once it's open. */
  mark: css({
    display: 'grid',
    placeItems: 'center',
    w: '44px',
    h: '44px',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: 'lg',
    '& path': { fill: 'none', stroke: 'text', strokeWidth: '2.5px', strokeLinecap: 'round' },
  }),
  answer: css({ maxW: '46rem', px: '1', pb: '5' }),
  more: css({ mt: '3' }),
};

interface Drawn {
  reading: Reading;
  mark: Found['mark'];
}

/** A page's own language, where it isn't the reader's. */
const langOf = (language: string | undefined, { reading }: Drawn) =>
  language === undefined || language === reading.language ? undefined : language;

/** What a page says around what is looked for, or else what it says of itself. */
const Brief = ({ hit: { of, text } }: { hit: Hit<ReadPage> }) =>
  text ? <Pieces pieces={text} /> : (of.claim ?? of.description);

/** The part of the page that is from, to go straight to it. */
const Within = ({ hit: { of, section }, reading }: Drawn & { hit: Hit<ReadPage> }) =>
  section === null || section.title === '' ? null : (
    <p className={styles.within} lang={reading.language}>
      {reading.t.rich('search.within', {
        section: section.title,
        link: (words) => (
          <Link
            href={`${of.path}#${section.anchor}`}
            className={textLink}
            lang={langOf(of.language, { reading, mark: () => [] })}
          >
            {words}
          </Link>
        ),
      })}
    </p>
  );

const PageHit = ({
  hit,
  isCard = false,
  ...drawn
}: Drawn & { hit: Hit<ReadPage>; isCard?: boolean }) => {
  const { reading } = drawn;
  const { of: page } = hit;
  const words = (
    <>
      <h3 className={cx(title, styles.title)}>
        <SiteLink href={page.original} className={styles.link} reading={reading}>
          <Pieces pieces={hit.title} isTitle />
        </SiteLink>
      </h3>
      <p className={styles.text}>
        <Brief hit={hit} />
      </p>
      <Within hit={hit} {...drawn} />
    </>
  );
  if (!isCard) {
    return (
      <li className={styles.row} lang={langOf(page.language, drawn)}>
        {words}
      </li>
    );
  }
  return (
    <li
      className={cx(styles.card, !page.cover && styles.cardAlone)}
      lang={langOf(page.language, drawn)}
    >
      {page.cover ? (
        // Its page's title is the card's name: it says nothing else to whoever can't see it.
        <Picture
          image={sourceOf(page.cover)}
          alt=""
          sizes="(min-width: 40em) 15rem, 100vw"
          className={styles.cover}
          style={{ objectPosition: `${page.cover.x}% ${page.cover.y}%` }}
        />
      ) : null}
      <div className={styles.words}>{words}</div>
    </li>
  );
};

/** A page of a section of questions, which opens where it is, as it does there (content spec §3d). */
const QuestionHit = ({ hit, ...drawn }: Drawn & { hit: Hit<ReadPage> }) => {
  const { reading, mark } = drawn;
  const { of: page } = hit;
  const { answer, description, hasMore, language } = page;
  const { theme, themeLanguage } = { themeLanguage: undefined, ...themeIn(reading, page.theme) };
  return (
    <li className={styles.question} lang={langOf(language, drawn)}>
      <details>
        <summary className={styles.summary}>
          <span>
            {theme === null ? null : (
              <span className={cardLabel} lang={themeLanguage}>
                {theme}
              </span>
            )}
            <h3 className={cx(title, styles.title)}>
              <Pieces pieces={hit.title} isTitle />
              {language === reading.language ? null : <InSpanish reading={reading} />}
            </h3>
            <span className={styles.brief} data-brief>
              <Brief hit={hit} />
            </span>
          </span>
          <span className={styles.mark} data-mark aria-hidden>
            <svg viewBox="0 0 16 16" width="16" height="16">
              <path d="M3 8h10" />
              <path d="M8 3v10" data-down />
            </svg>
          </span>
        </summary>
        <div className={styles.answer}>
          <SiteBody
            body={answer ?? description ?? ''}
            level={3}
            draw={{
              ...bodyDraw({ reading }),
              text: (words) => <Pieces pieces={mark(words, language)} />,
            }}
          />
          <p className={styles.more}>
            <SiteLink href={page.original} className={textLink} reading={reading}>
              {reading.t(
                answer === null ? 'questions.read' : hasMore ? 'questions.more' : 'questions.page',
              )}
            </SiteLink>
          </p>
        </div>
      </details>
    </li>
  );
};

/** A link of the menu's or the footer's to another site. */
const LinkHit = ({
  hit: { of: link, title: pieces },
  reading,
}: Drawn & { hit: Hit<OutsideLink> }) => (
  <li className={styles.row} lang={link.language}>
    <h3 className={cx(title, styles.title)}>
      <a href={link.href} className={styles.link}>
        <Pieces pieces={pieces} isTitle />
        <span
          role="img"
          aria-label={reading.t('header.outside')}
          lang={reading.language}
          className={styles.outside}
        >
          {arrow}
        </span>
      </a>
    </h3>
    {link.text ? <p className={styles.text}>{link.text}</p> : null}
  </li>
);

const hitsOf = (group: Group, drawn: Drawn): ReactNode => {
  if (group.kind === 'links') {
    return group.hits.map((hit) => <LinkHit key={hit.of.href} hit={hit} {...drawn} />);
  }
  const isQuestions = group.kind === 'section' && group.view === 'questions';
  return group.hits.map((hit) =>
    isQuestions ? (
      <QuestionHit key={hit.of.original} hit={hit} {...drawn} />
    ) : (
      <PageHit key={hit.of.original} hit={hit} isCard={group.kind === 'section'} {...drawn} />
    ),
  );
};

/** What was found in a section, drawn as the section shows its pages; or among the rest of the site's. */
export const Results = ({ group, ...drawn }: Drawn & { group: Group }) => {
  const { reading } = drawn;
  const { title: name, language } = titleOf(group, reading.language, reading.t);
  const isCards = group.kind === 'section' && group.view === 'cards';
  return (
    <section className={styles.group}>
      <header className={styles.head}>
        <h2 className={cx(title, styles.name)}>
          <span lang={language}>{name}</span>
          <span className={styles.count}>
            <span aria-hidden>{group.hits.length}</span>
            <span className={hidden}>
              {' '}
              (
              {group.hits.length === 1
                ? reading.t('search.one')
                : reading.t('search.many', { count: group.hits.length })}
              )
            </span>
          </span>
        </h2>
        {group.kind === 'section' ? (
          <SiteLink href={group.section.original} className={textLink} reading={reading}>
            {reading.t('search.whole')}
          </SiteLink>
        ) : null}
      </header>
      <ul className={isCards ? styles.cards : styles.list}>{hitsOf(group, drawn)}</ul>
    </section>
  );
};

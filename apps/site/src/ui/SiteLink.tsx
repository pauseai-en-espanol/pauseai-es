import type { SiteLanguage } from '@backoffice/domain/languages';
import type { ReactNode } from 'react';

import { isOwn } from '@pauseai-es/site-ui/links';
import { css } from '@styled-system/css';
import Link from 'next/link';

import type { Reading } from '@/content/reading';

import { hidden } from './styles';

/** The mark of a link to a page in Spanish: a screen reader says it in words. */
const mark = css({
  display: 'inline-block',
  ml: '1.5',
  px: '1',
  border: '1px solid currentColor',
  borderRadius: 'sm',
  fontSize: '0.65rem',
  fontWeight: '700',
  lineHeight: '1.35',
  letterSpacing: '0.04em',
  verticalAlign: 'middle',
});

/** The mark itself, with its words in the reader's language. */
export const SpanishMark = ({ language, words }: { language: SiteLanguage; words: string }) => (
  <span lang={language} title={words} className={mark}>
    <span aria-hidden>ES</span>
    <span className={hidden}> ({words})</span>
  </span>
);

/** Said of what is in Spanish, to whoever reads the site in another language (ADR-0005). */
export const InSpanish = ({ reading: { language, t } }: { reading: Reading }) => (
  <SpanishMark language={language} words={t('languages.inSpanish')} />
);

/**
 * A link of the site's: to one of its pages, in the language it's being read in where the page is in it, through the
 * site's router; or to another site.
 */
export const SiteLink = ({
  href,
  className,
  children,
  reading,
}: {
  href: string;
  className: string;
  children: ReactNode;
  reading: Reading;
}) => {
  if (!isOwn(href)) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  const to = reading.lead(href);
  const isAway = to.language !== undefined && to.language !== reading.language;
  return (
    <Link href={to.href} className={className} {...(isAway && { hrefLang: to.language })}>
      {children}
      {isAway && to.language === 'es' ? <InSpanish reading={reading} /> : null}
    </Link>
  );
};

import type { Metadata } from 'next';

import { css } from '@styled-system/css';
import Link from 'next/link';

import { publishedPaths } from '@/backoffice/client';
import { t } from '@/i18n';
import { shared } from '@/social/metadata';
import { kicker, primaryButton, secondaryButton } from '@/ui/styles';

/**
 * The home page, its words the current site's until its blocks are the backoffice's (PLAN, phase 4). A link to a page
 * that isn't published isn't drawn, as in the menu. Rendered on each visit, not at build, which doesn't know the address
 * this instance answers at, its card's.
 */
export const dynamic = 'force-dynamic';

export const generateMetadata = (): Metadata => shared({ path: '/', title: t('home.title') });

const styles = {
  hero: css({ pb: { base: '8', md: '12' } }),
  title: css({ mt: '3', maxW: '56rem' }),
  lead: css({ mt: '5', maxW: '40rem', fontSize: '1.15rem' }),
  actions: css({ display: 'flex', flexWrap: 'wrap', gap: '3', mt: '6' }),
  cards: css({
    display: 'grid',
    gridTemplateColumns: { base: '1fr', lg: 'repeat(3, 1fr)' },
    gap: '4',
  }),
  card: css({
    display: 'flex',
    flexDirection: 'column',
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: '2xl',
    p: '6',
  }),
  cardTitle: css({ mt: '2' }),
  text: css({ mt: '3', color: 'muted' }),
  more: css({ mt: 'auto', pt: '5', fontWeight: '700' }),
};

const BLOCKS = [
  { key: 'risks', href: '/riesgos' },
  { key: 'pause', href: '/pausa' },
  { key: 'help', href: '/inscripcion' },
] as const;

const HomePage = async () => {
  const published = await publishedPaths();
  return (
    <>
      <section className={styles.hero}>
        <p className={kicker}>{t('home.kicker')}</p>
        <h1 className={styles.title}>{t('home.title')}</h1>
        <p className={styles.lead}>{t('home.lead')}</p>
        <div className={styles.actions}>
          {published.has('/inscripcion') ? (
            <Link href="/inscripcion" className={primaryButton}>
              {t('home.join')}
            </Link>
          ) : null}
          <a href="https://pauseai.info/donate" className={secondaryButton}>
            {t('home.donate')}
          </a>
        </div>
      </section>
      <div className={styles.cards}>
        {BLOCKS.map(({ key, href }) => (
          <section key={key} aria-labelledby={`inicio-${key}`} className={styles.card}>
            <p className={kicker}>{t(`home.${key}Kicker`)}</p>
            <h2 id={`inicio-${key}`} className={styles.cardTitle}>
              {t(`home.${key}Title`)}
            </h2>
            <p className={styles.text}>{t(`home.${key}`)}</p>
            {published.has(href) ? (
              <p className={styles.more}>
                <Link href={href}>{t(`home.${key}Link`)}</Link>
              </p>
            ) : null}
          </section>
        ))}
      </div>
    </>
  );
};

export default HomePage;

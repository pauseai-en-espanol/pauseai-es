import type { Metadata } from 'next';

import { css } from '@styled-system/css';
import Link from 'next/link';

import { publishedIndex } from '@/backoffice/client';
import { t } from '@/i18n';
import { shared } from '@/social/metadata';
import { kicker } from '@/ui/styles';

/**
 * The risks' index, as the current site has one (inventory: kept): every published page under /riesgos/. Rendered on
 * each visit, never at build, which has no backoffice to read; the read itself is cached (backoffice/client.ts).
 */
export const dynamic = 'force-dynamic';

export const generateMetadata = (): Metadata => ({
  ...shared({ path: '/riesgos', title: t('risks.shared'), description: t('risks.intro') }),
  title: t('risks.title'),
});

const styles = {
  title: css({ mt: '3' }),
  intro: css({ mt: '4', maxW: 'prose', fontSize: '1.15rem' }),
  empty: css({
    mt: '8',
    p: '6',
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: '2xl',
  }),
  list: css({
    listStyle: 'none',
    display: 'grid',
    gridTemplateColumns: { base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
    gap: '4',
    mt: '8',
  }),
  card: css({
    position: 'relative',
    h: 'full',
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: '2xl',
    p: '6',
    _hover: { borderColor: 'text' },
  }),
  cardTitle: css({ mt: '2', fontSize: '1.5rem' }),
  // The whole card is the link's, whose name stays the title.
  link: css({
    color: 'text',
    textDecoration: 'none',
    _after: { content: '""', position: 'absolute', inset: '0' },
  }),
  description: css({ mt: '3', color: 'muted' }),
};

const RisksPage = async () => {
  const risks = (await publishedIndex('page')).filter((page) => page.path.startsWith('/riesgos/'));
  return (
    <>
      <p className={kicker}>{t('risks.kicker')}</p>
      <h1 className={styles.title}>{t('risks.title')}</h1>
      <p className={styles.intro}>{t('risks.intro')}</p>
      {risks.length === 0 ? (
        <p className={styles.empty}>{t('risks.empty')}</p>
      ) : (
        <ul className={styles.list}>
          {risks.map((risk, index) => (
            <li key={risk.path} className={styles.card}>
              <p className={kicker}>{String(index + 1).padStart(2, '0')}</p>
              <h2 className={styles.cardTitle}>
                <Link href={risk.path} className={styles.link}>
                  {risk.title}
                </Link>
              </h2>
              {risk.description ? <p className={styles.description}>{risk.description}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

export default RisksPage;

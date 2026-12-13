import type { Metadata } from 'next';

import { css } from '@styled-system/css';
import Link from 'next/link';

import { publishedIndex } from '@/backoffice/client';
import { t } from '@/i18n';

/**
 * The risks' index, as the current site has one (inventory: kept): every published page under /riesgos/. Rendered on
 * each visit, never at build, which has no backoffice to read; the read itself is cached (backoffice/client.ts).
 */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: t('risks.title'),
  alternates: { canonical: '/riesgos' },
};

const styles = {
  list: css({ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6', mt: '8' }),
  title: css({ fontSize: '1.5rem' }),
  description: css({ mt: '1' }),
};

const RisksPage = async () => {
  const risks = (await publishedIndex('page')).filter((page) => page.path.startsWith('/riesgos/'));
  return (
    <>
      <h1>{t('risks.title')}</h1>
      <p>{t('risks.intro')}</p>
      {risks.length === 0 ? (
        <p>{t('risks.empty')}</p>
      ) : (
        <ul className={styles.list}>
          {risks.map((risk) => (
            <li key={risk.path}>
              <h2 className={styles.title}>
                <Link href={risk.path}>{risk.title}</Link>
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

import { css } from '@styled-system/css';
import Link from 'next/link';

import { t } from '@/i18n';

/**
 * The home page, its words the current site's (pauseai-website-es's Hero and Home) until the new design's mock-up
 * (PLAN, phase 4, step 2). Static: it reads nothing from the backoffice yet.
 */
const styles = {
  hero: css({
    py: '8',
    borderBottomWidth: '4px',
    borderBottomStyle: 'solid',
    borderBottomColor: 'brand',
  }),
  join: css({
    display: 'inline-block',
    mt: '6',
    bg: 'brand',
    color: 'text',
    fontFamily: 'heading',
    fontWeight: '700',
    textTransform: 'uppercase',
    textDecoration: 'none',
    px: '6',
    py: '3',
    borderRadius: 'sm',
    _hover: { color: 'text', textDecoration: 'underline' },
  }),
  blocks: css({ display: 'flex', flexDirection: 'column', gap: '10', mt: '10' }),
  text: css({ mt: '2' }),
};

const BLOCKS = [
  { key: 'risks', href: '/riesgos' },
  { key: 'pause', href: '/pausa' },
  { key: 'help', href: '/inscripcion' },
] as const;

const HomePage = () => (
  <>
    <section className={styles.hero}>
      <h1>{t('home.title')}</h1>
      <Link href="/inscripcion" className={styles.join}>
        {t('home.join')}
      </Link>
    </section>
    <div className={styles.blocks}>
      {BLOCKS.map(({ key, href }) => (
        <section key={key} aria-labelledby={`inicio-${key}`}>
          <h2 id={`inicio-${key}`}>{t(`home.${key}Title`)}</h2>
          <p className={styles.text}>{t(`home.${key}`)}</p>
          <p className={styles.text}>
            <Link href={href}>{t(`home.${key}Link`)}</Link>
          </p>
        </section>
      ))}
    </div>
  </>
);

export default HomePage;

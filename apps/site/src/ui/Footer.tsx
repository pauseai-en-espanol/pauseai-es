import { css } from '@styled-system/css';
import Link from 'next/link';

import { t } from '@/i18n';

import { SocialIcons } from './SocialIcons';
import { kickerOnInk, primaryButton } from './styles';

const styles = {
  footer: css({
    mt: '16',
    bg: 'text',
    color: 'surface',
    '& :focus-visible': { outlineColor: 'brand' },
  }),
  inner: css({ maxW: 'wide', mx: 'auto', px: { base: '4', md: '9' }, py: '12' }),
  top: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '6',
    pb: '8',
    borderBottom: '1px solid',
    borderColor: 'muted',
  }),
  columns: css({
    display: 'grid',
    gridTemplateColumns: { base: '1fr', sm: 'repeat(2, 1fr)' },
    gap: '8',
    pt: '8',
  }),
  list: css({ listStyle: 'none', mt: '3' }),
  link: css({
    display: 'inline-block',
    py: '1',
    color: 'surface',
    textDecoration: 'none',
    _hover: { color: 'brand', textDecoration: 'underline' },
  }),
};

/** The way in, the association's channels, and the pages kept (inventory: dropped pages aren't linked). */
export const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <div className={styles.top}>
        <Link href="/inscripcion" className={primaryButton}>
          {t('footer.join')}
        </Link>
        <nav aria-label={t('footer.social')}>
          <SocialIcons />
        </nav>
      </div>
      <div className={styles.columns}>
        <section aria-labelledby="pie-informacion">
          <h2 id="pie-informacion" className={kickerOnInk}>
            {t('footer.info')}
          </h2>
          <ul className={styles.list}>
            <li>
              <Link href="/nosotros" className={styles.link}>
                {t('nav.about')}
              </Link>
            </li>
            <li>
              <Link href="/riesgos" className={styles.link}>
                {t('nav.risks')}
              </Link>
            </li>
            <li>
              <Link href="/pausa" className={styles.link}>
                {t('nav.pause')}
              </Link>
            </li>
            <li>
              <Link href="/debate" className={styles.link}>
                {t('nav.debateEs')}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className={styles.link}>
                {t('footer.privacy')}
              </Link>
            </li>
            <li>
              <Link href="/legal" className={styles.link}>
                {t('footer.legal')}
              </Link>
            </li>
            <li>
              <Link href="/terms" className={styles.link}>
                {t('footer.terms')}
              </Link>
            </li>
          </ul>
        </section>
        <section aria-labelledby="pie-actua">
          <h2 id="pie-actua" className={kickerOnInk}>
            {t('footer.act')}
          </h2>
          <ul className={styles.list}>
            <li>
              <Link href="/inscripcion" className={styles.link}>
                {t('nav.join')}
              </Link>
            </li>
            <li>
              <a href="https://pauseai.info/donate" className={styles.link}>
                {t('nav.donate')}
              </a>
            </li>
            <li>
              <a href="https://merchandise.pauseai.es/" className={styles.link}>
                {t('nav.merch')}
              </a>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </footer>
);

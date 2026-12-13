import { css } from '@styled-system/css';
import Link from 'next/link';

import { t } from '@/i18n';

import { SOCIAL } from './nav';

const styles = {
  footer: css({
    mt: '16',
    borderTopWidth: '4px',
    borderTopStyle: 'solid',
    borderTopColor: 'brand',
  }),
  inner: css({
    maxW: 'header',
    mx: 'auto',
    px: '4',
    py: '8',
    display: 'flex',
    flexDirection: 'column',
    gap: '6',
  }),
  join: css({
    alignSelf: 'flex-start',
    bg: 'brand',
    color: 'text',
    fontFamily: 'heading',
    fontWeight: '700',
    textTransform: 'uppercase',
    textDecoration: 'none',
    px: '4',
    py: '2',
    borderRadius: 'sm',
    _hover: { color: 'text', textDecoration: 'underline' },
  }),
  columns: css({
    display: 'grid',
    gridTemplateColumns: { base: '1fr', sm: 'repeat(2, 1fr)' },
    gap: '6',
  }),
  heading: css({ fontSize: '1.2rem', mb: '2' }),
  list: css({
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '1',
    fontSize: '0.9rem',
  }),
  social: css({
    listStyle: 'none',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '3',
    fontSize: '0.9rem',
  }),
};

/** The current site's footer, with the pages kept (inventory: dropped pages aren't linked) and its channels. */
export const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <Link href="/inscripcion" className={styles.join}>
        {t('footer.join')}
      </Link>
      <nav aria-label={t('footer.social')}>
        <ul className={styles.social}>
          {SOCIAL.map((channel) => (
            <li key={channel.name}>
              <a href={channel.href}>{channel.name}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.columns}>
        <section aria-labelledby="pie-informacion">
          <h2 id="pie-informacion" className={styles.heading}>
            {t('footer.info')}
          </h2>
          <ul className={styles.list}>
            <li>
              <Link href="/nosotros">{t('nav.about')}</Link>
            </li>
            <li>
              <Link href="/riesgos">{t('nav.risks')}</Link>
            </li>
            <li>
              <Link href="/pausa">{t('nav.pause')}</Link>
            </li>
            <li>
              <Link href="/debate">{t('nav.debateEs')}</Link>
            </li>
            <li>
              <Link href="/privacy">{t('footer.privacy')}</Link>
            </li>
            <li>
              <Link href="/legal">{t('footer.legal')}</Link>
            </li>
            <li>
              <Link href="/terms">{t('footer.terms')}</Link>
            </li>
          </ul>
        </section>
        <section aria-labelledby="pie-actua">
          <h2 id="pie-actua" className={styles.heading}>
            {t('footer.act')}
          </h2>
          <ul className={styles.list}>
            <li>
              <Link href="/inscripcion">{t('nav.join')}</Link>
            </li>
            <li>
              <a href="https://pauseai.info/donate">{t('nav.donate')}</a>
            </li>
            <li>
              <a href="https://merchandise.pauseai.es/">{t('nav.merch')}</a>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </footer>
);

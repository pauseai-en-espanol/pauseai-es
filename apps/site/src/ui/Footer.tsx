import type { ShownNavigation } from '@backoffice/domain/navigation';

import { css } from '@styled-system/css';

import { t } from '@/i18n';

import { NavLink } from './NavLink';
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
    gridTemplateColumns: { base: '1fr', sm: 'repeat(auto-fit, minmax(12rem, 1fr))' },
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

/** The footer as the backoffice has it (content spec §3b): its button, the association's channels, and its columns. */
export const Footer = ({ footer, channels }: Pick<ShownNavigation, 'footer' | 'channels'>) => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <div className={styles.top}>
        {footer.button ? <NavLink link={footer.button} className={primaryButton} /> : null}
        {channels.length > 0 ? (
          <nav aria-label={t('footer.social')}>
            <SocialIcons channels={channels} />
          </nav>
        ) : null}
      </div>
      <div className={styles.columns}>
        {footer.columns.map((column, index) => (
          <section key={index} aria-labelledby={`pie-${index}`}>
            <h2 id={`pie-${index}`} className={kickerOnInk}>
              {column.label}
            </h2>
            <ul className={styles.list}>
              {column.links.map((link, place) => (
                <li key={place}>
                  <NavLink link={link} className={styles.link} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  </footer>
);

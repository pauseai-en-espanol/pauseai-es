import { css } from '@styled-system/css';
import Link from 'next/link';

import { t } from '@/i18n';

import { Logo } from './Logo';
import { NAV, type NavItem } from './nav';

const label = (item: NavItem) => t(`nav.${item.label}` as Parameters<typeof t>[0]);

const styles = {
  skip: css({
    position: 'absolute',
    left: '-9999px',
    _focus: { left: '1rem', top: '1rem', bg: 'background', p: '2', zIndex: '10' },
  }),
  bar: css({ borderBottom: '1px solid', borderColor: 'border' }),
  inner: css({
    maxW: 'header',
    mx: 'auto',
    px: '4',
    py: '3',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
  }),
  home: css({ display: 'inline-flex', color: 'text' }),
  list: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1',
    listStyle: 'none',
    fontFamily: 'heading',
    fontWeight: '700',
    textTransform: 'uppercase',
    fontSize: '1rem',
  }),
  link: css({
    display: 'block',
    px: '2',
    py: '1',
    color: 'text',
    textDecoration: 'none',
    _hover: { color: 'link' },
  }),
  action: css({ bg: 'brand', borderRadius: 'sm', color: 'text' }),
  group: css({ position: 'relative' }),
  summary: css({
    cursor: 'pointer',
    listStyle: 'none',
    '&::-webkit-details-marker': { display: 'none' },
  }),
  menu: css({
    position: 'absolute',
    right: '0',
    zIndex: '5',
    minW: '12rem',
    mt: '1',
    py: '1',
    listStyle: 'none',
    bg: 'background',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: 'sm',
    boxShadow: 'md',
    textTransform: 'none',
    fontFamily: 'body',
    fontWeight: '400',
  }),
};

const ItemLink = ({ item, className }: { item: NavItem; className: string }) =>
  item.external ? (
    <a href={item.href} className={className}>
      {label(item)}
    </a>
  ) : (
    <Link href={item.href ?? '/'} className={className}>
      {label(item)}
    </Link>
  );

/**
 * The current site's header: the logo, home, and the menu. A group opens on a click, as a disclosure (no script);
 * on a narrow screen the menu wraps under the logo.
 */
export const Header = () => (
  <header className={styles.bar}>
    <a href="#contenido" className={styles.skip}>
      {t('header.skip')}
    </a>
    <div className={styles.inner}>
      <Link href="/" className={styles.home} aria-label={t('header.home')}>
        <Logo width={180} title={t('header.logo')} />
      </Link>
      <nav aria-label={t('header.menu')}>
        <ul className={styles.list}>
          {NAV.map((item) => (
            <li key={item.label} className={item.children ? styles.group : undefined}>
              {item.children ? (
                <details>
                  <summary
                    className={`${styles.link} ${styles.summary} ${item.action ? styles.action : ''}`}
                  >
                    {label(item)}
                  </summary>
                  <ul className={styles.menu}>
                    {item.children.map((child) => (
                      <li key={child.label}>
                        <ItemLink item={child} className={styles.link} />
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <ItemLink item={item} className={styles.link} />
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </header>
);

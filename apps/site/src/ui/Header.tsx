import { faBars } from '@fortawesome/free-solid-svg-icons/faBars';
import { css } from '@styled-system/css';
import Link from 'next/link';

import { t } from '@/i18n';

import { Logo } from './Logo';
import { MenuGroup } from './MenuGroup';
import { NAV, type NavItem } from './nav';
import { kicker } from './styles';

const label = (item: NavItem) => t(`nav.${item.label}` as Parameters<typeof t>[0]);

const styles = {
  skip: css({
    position: 'absolute',
    left: '-9999px',
    _focus: { left: '1rem', top: '1rem', bg: 'background', p: '2', zIndex: '10' },
  }),
  bar: css({
    bg: 'background',
    borderBottom: '1px solid',
    borderColor: 'border',
    position: 'sticky',
    top: '0',
    zIndex: '5',
  }),
  inner: css({
    maxW: 'wide',
    mx: 'auto',
    px: { base: '4', md: '9' },
    py: '3',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
  }),
  // On the narrowest screens the logo gives way to the menu's button.
  home: css({ display: 'block', minW: '0', color: 'text', '& svg': { maxW: 'full', h: 'auto' } }),
  wide: css({ hideBelow: 'lg' }),
  narrow: css({ hideFrom: 'lg', flexShrink: '0' }),
  list: css({
    display: 'flex',
    gap: '1',
    listStyle: 'none',
    fontWeight: '700',
    fontSize: '0.9rem',
  }),
  link: css({
    display: 'flex',
    alignItems: 'center',
    minH: '44px',
    px: '3',
    borderRadius: 'lg',
    color: 'text',
    textDecoration: 'none',
    _hover: { bg: 'surface', color: 'text' },
  }),
  action: css({ bg: 'brand', _hover: { bg: 'brand' } }),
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
    minW: '13rem',
    mt: '1',
    p: '1',
    listStyle: 'none',
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: 'xl',
    boxShadow: 'md',
    '& a:hover': { bg: 'background' },
  }),
  toggle: css({
    gap: '2',
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    fontWeight: '700',
  }),
  panel: css({
    position: 'absolute',
    insetX: '0',
    top: '100%',
    maxH: 'calc(100dvh - 6rem)',
    overflowY: 'auto',
    px: '4',
    py: '4',
    listStyle: 'none',
    bg: 'surface',
    borderBottom: '1px solid',
    borderColor: 'border',
    boxShadow: 'lg',
    fontWeight: '700',
  }),
  panelGroup: css({ mt: '3', pt: '3', borderTop: '1px solid', borderColor: 'border' }),
  panelTitle: css({ px: '3' }),
  panelList: css({ listStyle: 'none' }),
};

const bars = faBars.icon;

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

/** The single links first, so none reads as part of the group above it. */
const NARROW = [...NAV.filter((item) => !item.children), ...NAV.filter((item) => item.children)];

/** The menu where it doesn't fit in a line: one button, and under it every link, each group under its name. */
const NarrowMenu = () => (
  <MenuGroup
    summary={
      <summary className={`${styles.link} ${styles.summary} ${styles.toggle}`}>
        <svg viewBox={`0 0 ${bars[0]} ${bars[1]}`} height="16" fill="currentColor" aria-hidden>
          <path d={String(bars[4])} />
        </svg>
        {t('header.open')}
      </summary>
    }
  >
    <ul className={styles.panel}>
      {NARROW.map((item) =>
        item.children ? (
          <li key={item.label} className={styles.panelGroup}>
            <p className={`${kicker} ${styles.panelTitle}`}>{label(item)}</p>
            <ul className={styles.panelList}>
              {item.children.map((child) => (
                <li key={child.label}>
                  <ItemLink item={child} className={styles.link} />
                </li>
              ))}
            </ul>
          </li>
        ) : (
          <li key={item.label}>
            <ItemLink item={item} className={styles.link} />
          </li>
        ),
      )}
    </ul>
  </MenuGroup>
);

/**
 * The logo, home, and the menu. A group opens on a click, as a disclosure (MenuGroup);
 * on a narrow screen the whole menu is one.
 */
export const Header = () => (
  <header className={styles.bar}>
    <a href="#contenido" className={styles.skip}>
      {t('header.skip')}
    </a>
    <div className={styles.inner}>
      <Link href="/" className={styles.home} aria-label={t('header.home')}>
        <Logo width={210} title={t('header.logo')} />
      </Link>
      <nav aria-label={t('header.menu')} className={styles.narrow}>
        <NarrowMenu />
      </nav>
      <nav aria-label={t('header.menu')} className={styles.wide}>
        <ul className={styles.list}>
          {NAV.map((item) => (
            <li key={item.label} className={item.children ? styles.group : undefined}>
              {item.children ? (
                <MenuGroup
                  summary={
                    <summary
                      className={`${styles.link} ${styles.summary} ${item.action ? styles.action : ''}`}
                    >
                      {label(item)}
                    </summary>
                  }
                >
                  <ul className={styles.menu}>
                    {item.children.map((child) => (
                      <li key={child.label}>
                        <ItemLink item={child} className={styles.link} />
                      </li>
                    ))}
                  </ul>
                </MenuGroup>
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

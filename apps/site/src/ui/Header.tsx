import type { ShownEntry, ShownNavigation } from '@backoffice/domain/navigation';

import { MENU_ROOM, menuWidth } from '@backoffice/domain/navigation';
import { faBars } from '@fortawesome/free-solid-svg-icons/faBars';
import { css } from '@styled-system/css';
import Link from 'next/link';

import { t } from '@/i18n';

import { Logo } from './Logo';
import { MenuGroup } from './MenuGroup';
import { NavLink } from './NavLink';
import { kicker } from './styles';

const styles = {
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

const never = css({ display: 'none' });
/**
 * From which width the menu is in one line: a laptop's, or the page's full width when it is longer; one longer still is
 * always the button, which holds any.
 */
const LINE = {
  laptop: { wide: css({ hideBelow: 'lg' }), narrow: css({ hideFrom: 'lg', flexShrink: '0' }) },
  full: { wide: css({ hideBelow: 'xl' }), narrow: css({ hideFrom: 'xl', flexShrink: '0' }) },
  none: { wide: never, narrow: css({ flexShrink: '0' }) },
};
const lineOf = (menu: readonly ShownEntry[]) => {
  const width = menuWidth(menu);
  return width <= MENU_ROOM.laptop ? LINE.laptop : width <= MENU_ROOM.full ? LINE.full : LINE.none;
};

const bars = faBars.icon;

type Menu = Pick<ShownNavigation, 'menu'>;

/** The menu where it doesn't fit in a line: one button, and under it every link, each group under its name. */
const NarrowMenu = ({ menu }: Menu) => {
  // The single links first, so none reads as part of the group above it.
  const singles = menu.filter((entry) => !('links' in entry));
  const groups = menu.filter((entry) => 'links' in entry);
  return (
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
        {[...singles, ...groups].map((entry, index) =>
          'links' in entry ? (
            <li key={index} className={styles.panelGroup}>
              <p className={`${kicker} ${styles.panelTitle}`}>{entry.label}</p>
              <ul className={styles.panelList}>
                {entry.links.map((link, place) => (
                  <li key={place}>
                    <NavLink link={link} className={styles.link} />
                  </li>
                ))}
              </ul>
            </li>
          ) : (
            <li key={index}>
              <NavLink link={entry} className={styles.link} />
            </li>
          ),
        )}
      </ul>
    </MenuGroup>
  );
};

/**
 * The logo, home, and the menu the backoffice has (content spec §3b). A group opens on a click, as a disclosure
 * (MenuGroup); on a narrow screen, or when it is too long for a line, the whole menu is one.
 */
export const Header = ({ menu }: Menu) => {
  const { wide, narrow } = lineOf(menu);
  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <Link href="/" className={styles.home} aria-label={t('header.home')}>
          <Logo width={210} title={t('header.logo')} />
        </Link>
        {menu.length === 0 ? null : (
          <>
            <nav aria-label={t('header.menu')} className={narrow}>
              <NarrowMenu menu={menu} />
            </nav>
            <nav aria-label={t('header.menu')} className={wide}>
              <ul className={styles.list}>
                {menu.map((entry, index) => {
                  const look = entry.highlighted ? `${styles.link} ${styles.action}` : styles.link;
                  return 'links' in entry ? (
                    <li key={index} className={styles.group}>
                      <MenuGroup
                        summary={
                          <summary className={`${look} ${styles.summary}`}>{entry.label}</summary>
                        }
                      >
                        <ul className={styles.menu}>
                          {entry.links.map((link, place) => (
                            <li key={place}>
                              <NavLink link={link} className={styles.link} />
                            </li>
                          ))}
                        </ul>
                      </MenuGroup>
                    </li>
                  ) : (
                    <li key={index}>
                      <NavLink link={entry} className={look} />
                    </li>
                  );
                })}
              </ul>
            </nav>
          </>
        )}
      </div>
    </header>
  );
};

import type { ShownEntry, ShownLink, ShownNavigation } from '@backoffice/domain/navigation';

import { MENU_ROOM, menuWidth } from '@backoffice/domain/navigation';
import {
  MenuBars,
  type MenuDraw,
  MenuLine,
  MenuSheet,
  SiteHeader,
} from '@pauseai-es/site-ui/Header';
import { Logo } from '@pauseai-es/site-ui/Logo';
import { menuButton } from '@pauseai-es/site-ui/look';
import { css } from '@styled-system/css';
import Link from 'next/link';

import { t } from '@/i18n';

import { MenuGroup } from './MenuGroup';
import { NavLink } from './NavLink';

const summary = css({
  cursor: 'pointer',
  listStyle: 'none',
  '&::-webkit-details-marker': { display: 'none' },
});
const home = css({ display: 'block', color: 'text' });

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

/** The menu's things as a visitor uses them: links, and groups that open on a click, as a disclosure (MenuGroup). */
const draw: MenuDraw = {
  link: (link: ShownLink, className, _at, words) => (
    <NavLink link={link} className={className}>
      {words}
    </NavLink>
  ),
  group: (_group, className, links, _at, words) => (
    <MenuGroup summary={<summary className={`${className} ${summary}`}>{words}</summary>}>
      {links}
    </MenuGroup>
  ),
  title: ({ label }, className) => <p className={className}>{label}</p>,
  outside: t('header.outside'),
};

/**
 * The logo, home, and the menu the backoffice has (content spec §3b), as the backoffice's editor shows it too
 * (@pauseai-es/site-ui). On a narrow screen, or when it is too long for a line, the whole menu is under one button.
 */
export const Header = ({ menu }: Pick<ShownNavigation, 'menu'>) => {
  const { wide, narrow } = lineOf(menu);
  return (
    <SiteHeader
      sticky
      home={
        <Link href="/" className={home} aria-label={t('header.home')}>
          <Logo width={210} title={t('header.logo')} />
        </Link>
      }
    >
      {menu.length === 0 ? null : (
        <>
          <nav aria-label={t('header.menu')} className={narrow}>
            <MenuGroup
              summary={
                <summary className={`${menuButton} ${summary}`}>
                  <MenuBars />
                  {t('header.open')}
                </summary>
              }
            >
              <MenuSheet over menu={menu} draw={draw} />
            </MenuGroup>
          </nav>
          <nav aria-label={t('header.menu')} className={wide}>
            <MenuLine menu={menu} draw={draw} />
          </nav>
        </>
      )}
    </SiteHeader>
  );
};

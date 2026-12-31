import type { ShownEntry, ShownNavigation } from '@backoffice/domain/navigation';
import type { ReactNode } from 'react';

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

import { IN_SPANISH, type Reading } from '@/content/reading';
import { homeIn } from '@/languages';

import { MenuGroup } from './MenuGroup';
import { SiteLink } from './SiteLink';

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
/** What the button of the site's languages takes of the menu's room, in pixels. */
const LANGUAGES = 76;
const lineOf = (menu: readonly ShownEntry[], hasLanguages: boolean) => {
  const width = menuWidth(menu) + (hasLanguages ? LANGUAGES : 0);
  return width <= MENU_ROOM.laptop ? LINE.laptop : width <= MENU_ROOM.full ? LINE.full : LINE.none;
};

/** The menu's things as a visitor uses them: links, and groups that open on a click, as a disclosure (MenuGroup). */
const drawIn = (reading: Reading): MenuDraw => ({
  link: ({ href }, className, _at, words) => (
    <SiteLink href={href} className={className} reading={reading}>
      {words}
    </SiteLink>
  ),
  group: (_group, className, links, _at, words) => (
    <MenuGroup summary={<summary className={`${className} ${summary}`}>{words}</summary>}>
      {links}
    </MenuGroup>
  ),
  title: ({ label }, className) => <p className={className}>{label}</p>,
  outside: IN_SPANISH.t('header.outside'),
});

const beside = css({ display: 'flex', alignItems: 'center', gap: '2', flexShrink: '0' });
/** The menu's own words are in Spanish, whatever the page's language (ADR-0005). */
const contents = css({ display: 'contents' });

/**
 * The logo, home, and the menu the backoffice has (content spec §3b), as the backoffice's editor shows it too
 * (@pauseai-es/site-ui). On a narrow screen, or when it is too long for a line, the whole menu is under one button.
 */
export const Header = ({
  menu,
  reading,
  languages = null,
}: Pick<ShownNavigation, 'menu'> & {
  reading: Reading;
  /** The button of the page's languages, where the site is offered in more than one. */
  languages?: ReactNode;
}) => {
  const { t } = reading;
  const draw = drawIn(reading);
  const { wide, narrow } = lineOf(menu, languages !== null);
  return (
    <SiteHeader
      sticky
      home={
        <Link href={homeIn(reading.language)} className={home} aria-label={t('header.home')}>
          <Logo width={210} title={t('header.logo')} />
        </Link>
      }
    >
      <div className={beside}>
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
                <div lang="es" className={contents}>
                  <MenuSheet over menu={menu} draw={draw} />
                </div>
              </MenuGroup>
            </nav>
            <nav aria-label={t('header.menu')} className={wide}>
              <div lang="es" className={contents}>
                <MenuLine menu={menu} draw={draw} />
              </div>
            </nav>
          </>
        )}
        {languages}
      </div>
    </SiteHeader>
  );
};

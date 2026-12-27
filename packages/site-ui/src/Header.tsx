import type { ShownEntry, ShownGroup, ShownLink } from '@backoffice/domain/navigation';
import type { ReactNode } from 'react';

import { faBars } from '@fortawesome/free-solid-svg-icons/faBars';

import { css, cx } from '../styled-system/css/index.js';
import { Icon } from './Icon.js';
import * as look from './look.js';

const styles = {
  sticky: css({ position: 'sticky', top: '0' }),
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
  innerNarrow: css({
    px: '4',
    py: '3',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
  }),
  // On the narrowest screens the logo gives way to the menu's button.
  home: css({ minW: '0', '& svg': { maxW: 'full', h: 'auto' } }),
  line: css({
    display: 'flex',
    alignItems: 'center',
    gap: '1',
    listStyle: 'none',
    fontSize: '0.9rem',
  }),
  entry: css({ position: 'relative' }),
  link: css({ ...look.entry, _hover: { bg: 'surface', color: 'text' } }),
  /** In a sheet: a group's links, or the whole menu's. */
  linkInSheet: css({ ...look.entry, _hover: { bg: 'background', color: 'text' } }),
  action: css({ ...look.entry, bg: 'brand', _hover: { color: 'text' } }),
  group: css({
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
  }),
  sheet: css({
    px: '4',
    py: '4',
    listStyle: 'none',
    bg: 'surface',
    borderBottom: '1px solid',
    borderColor: 'border',
  }),
  sheetOver: css({
    position: 'absolute',
    insetX: '0',
    top: '100%',
    maxH: 'calc(100dvh - 6rem)',
    overflowY: 'auto',
    boxShadow: 'lg',
  }),
  sheetGroup: css({ mt: '3', pt: '3', borderTop: '1px solid', borderTopColor: 'border' }),
  sheetList: css({ listStyle: 'none' }),
};

/**
 * How each thing of the menu is drawn, given what it says, the class it takes and its place in the document
 * (`menu.2.links.0`, as `navigationProblems` names it): links on the site, what is edited in the backoffice's editor.
 */
export interface MenuDraw {
  link: (link: ShownLink, className: string, at: string) => ReactNode;
  /** A group of the menu in one line: its button, and its links, which come drawn. */
  group: (group: ShownGroup, className: string, links: ReactNode, at: string) => ReactNode;
  /** A group's name over its links, where the menu is one list. */
  title: (group: ShownGroup, className: string, at: string) => ReactNode;
  /** What follows a list's last thing: `menu`, or the group's place. Nothing on the site. */
  after?: (at: string) => ReactNode;
}
interface MenuProps {
  menu: readonly ShownEntry[];
  draw: MenuDraw;
}

/** The site's header: the logo, home, and beside it the menu. */
export const SiteHeader = ({
  home,
  sticky = false,
  narrow = false,
  children,
  below,
}: {
  home: ReactNode;
  /** It stays in sight as the page goes by. */
  sticky?: boolean;
  /** With a phone's margins, whatever the window's width. */
  narrow?: boolean;
  children?: ReactNode;
  below?: ReactNode;
}) => (
  <header className={cx(look.header, sticky && styles.sticky)}>
    <div className={narrow ? styles.innerNarrow : styles.inner}>
      <div className={styles.home}>{home}</div>
      {children}
    </div>
    {below}
  </header>
);

const Links = ({
  links,
  at,
  className,
  draw,
}: {
  links: readonly ShownLink[];
  at: string;
  className: string;
  draw: MenuDraw;
}) => {
  const after = draw.after?.(at);
  return (
    <ul className={className}>
      {links.map((one, index) => (
        <li key={index}>
          {draw.link(
            one,
            one.highlighted ? styles.action : styles.linkInSheet,
            `${at}.links.${index}`,
          )}
        </li>
      ))}
      {after ? <li>{after}</li> : null}
    </ul>
  );
};

/** The menu in one line, each group a button that opens its links. */
export const MenuLine = ({ menu, draw }: MenuProps) => {
  const after = draw.after?.('menu');
  return (
    <ul className={styles.line}>
      {menu.map((entry, index) => {
        const at = `menu.${index}`;
        const className = entry.highlighted ? styles.action : styles.link;
        return (
          <li key={index} className={styles.entry}>
            {'links' in entry
              ? draw.group(
                  entry,
                  className,
                  <Links links={entry.links} at={at} className={styles.group} draw={draw} />,
                  at,
                )
              : draw.link(entry, className, at)}
          </li>
        );
      })}
      {after ? <li>{after}</li> : null}
    </ul>
  );
};

const [width, height, , , bars] = faBars.icon;

/** The three lines of the one button the menu is where it doesn't fit in a line (look.ts, `menuButton`). */
export const MenuBars = () => (
  <Icon drawing={{ width, height, paths: [String(bars)] }} height={16} />
);

/**
 * The whole menu as one list, what the one button opens: the single links first, so none reads as part of the group above
 * it, and each group's under its name. `over` the page, or in its place in it.
 */
export const MenuSheet = ({ menu, draw, over = false }: MenuProps & { over?: boolean }) => {
  const after = draw.after?.('menu');
  const placed = menu.map((entry, index) => ({ entry, at: `menu.${index}` }));
  return (
    <ul className={cx(styles.sheet, over && styles.sheetOver)}>
      {placed.map(({ entry, at }) =>
        'links' in entry ? null : (
          <li key={at}>
            {draw.link(entry, entry.highlighted ? styles.action : styles.linkInSheet, at)}
          </li>
        ),
      )}
      {placed.map(({ entry, at }) =>
        'links' in entry ? (
          <li key={at} className={styles.sheetGroup}>
            {draw.title(entry, entry.highlighted ? look.groupTitleAction : look.groupTitle, at)}
            <Links links={entry.links} at={at} className={styles.sheetList} draw={draw} />
          </li>
        ) : null,
      )}
      {after ? <li>{after}</li> : null}
    </ul>
  );
};

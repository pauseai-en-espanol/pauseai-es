import type { SiteLanguage } from '@backoffice/domain/languages';
import type { ShownEntry, ShownGroup, ShownLink } from '@backoffice/domain/navigation';
import type { ReactNode } from 'react';

import { isOutside, menuWidth } from '@backoffice/domain/navigation';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons/faArrowRight';
import { faBars } from '@fortawesome/free-solid-svg-icons/faBars';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons/faChevronDown';

import { css, cx } from '../styled-system/css/index.js';
import { drawing } from './drawing.js';
import { Icon } from './Icon.js';
import * as look from './look.js';

const ARROW = drawing(faArrowRight);
const BARS = drawing(faBars);
const CHEVRON = drawing(faChevronDown);

/** The most a group's list is wide, in pixels: its links' words are about 45 letters a line. */
const GROUP = 336;
/** A name and the arrow after it. */
const beside = { gap: '1.5' } as const;
/** A group's button while its links are in sight: the site's is a disclosure of the browser's, the backoffice's isn't. */
const OPEN = '&:is(details[open] > *, [aria-expanded=true])';
/** The arrow of a group whose links are in sight. */
const turned = { '& [data-chevron]': { rotate: '180deg', opacity: '1' } } as const;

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
  link: css({
    ...look.entry,
    ...beside,
    _hover: { bg: 'surface', color: 'text' },
    [OPEN]: { bg: 'surface', ...turned },
  }),
  action: css({
    ...look.entryAction,
    ...beside,
    [OPEN]: turned,
  }),
  /** Where the menu is one list. */
  linkInSheet: css({ ...look.entry, ...beside, _hover: { bg: 'background', color: 'text' } }),
  /** A group's, with what is there under its name. */
  linkInGroup: css({
    ...look.entry,
    py: '2',
    transition: 'box-shadow 0.15s',
    _hover: { bg: 'background', color: 'text', boxShadow: 'inset 3px 0 0 {colors.brand}' },
  }),
  actionInGroup: css({ ...look.entryAction, py: '2' }),
  group: css({
    position: 'absolute',
    zIndex: '5',
    w: 'max-content',
    minW: '13rem',
    maxW: `${GROUP / 16}rem`,
    mt: '2',
    p: '1.5',
    listStyle: 'none',
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderTop: '3px solid',
    borderTopColor: 'brand',
    borderRadius: 'xl',
    borderTopRadius: 'sm',
    boxShadow: '0 14px 34px -10px color-mix(in srgb, {colors.text} 28%, transparent)',
    _motionSafe: { animation: 'opens 0.18s ease-out' },
  }),
  /** Under its button; and from its end, for one with no room to its right. */
  fromStart: css({ left: '0' }),
  fromEnd: css({ right: '0' }),
  words: css({ display: 'block' }),
  name: css({ display: 'flex', alignItems: 'center', gap: '1.5' }),
  nameInGroup: css({ fontFamily: 'heading', fontSize: '1.28rem', lineHeight: '1.2' }),
  text: css({
    display: 'block',
    mt: '0.5',
    fontWeight: '400',
    fontSize: '0.84rem',
    lineHeight: '1.4',
  }),
  muted: css({ color: 'muted' }),
  chevron: css({
    display: 'flex',
    opacity: '0.75',
    _motionSafe: { transition: 'rotate 0.2s' },
  }),
  outside: css({ display: 'flex', flexShrink: '0', rotate: '-45deg' }),
  outsideInLink: css({ color: 'link' }),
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
 * How each thing of the menu is drawn, given what it says, the class it takes, its place in the document
 * (`menu.2.links.0`, as `navigationProblems` names it) and its words, which come drawn: links on the site, what is
 * edited in the backoffice's editor.
 */
export interface MenuDraw {
  link: (link: ShownLink, className: string, at: string, words: ReactNode) => ReactNode;
  /** A group of the menu in one line: its button, and its links, which come drawn. */
  group: (
    group: ShownGroup,
    className: string,
    links: ReactNode,
    at: string,
    words: ReactNode,
  ) => ReactNode;
  /** A group's name over its links, where the menu is one list. */
  title: (group: ShownGroup, className: string, at: string) => ReactNode;
  /** What follows a list's last thing: `menu`, or the group's place. Nothing on the site. */
  after?: (at: string) => ReactNode;
  /** What is said of a link to another site to whoever can't see its arrow. Unsaid where the link isn't one. */
  outside?: { words: string; language: SiteLanguage };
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

/** Beside the name of a link that leaves the site. */
const Outside = ({ link, said }: { link: ShownLink; said: MenuDraw['outside'] }) =>
  isOutside(link) ? (
    <span
      className={cx(styles.outside, !link.highlighted && styles.outsideInLink)}
      {...(said && { role: 'img', 'aria-label': said.words, lang: said.language })}
    >
      <Icon drawing={ARROW} height={11} />
    </span>
  ) : null;
/** A link's name; and in a group's own list, what is there under it. */
const linkWords = (link: ShownLink, { outside }: MenuDraw, isInGroup = false): ReactNode =>
  isInGroup ? (
    <span className={styles.words}>
      <span className={cx(styles.name, styles.nameInGroup)}>
        <span>{link.label}</span>
        <Outside link={link} said={outside} />
      </span>
      {link.text === undefined ? null : (
        <span className={cx(styles.text, !link.highlighted && styles.muted)}>{link.text}</span>
      )}
    </span>
  ) : (
    <>
      <span>{link.label}</span>
      <Outside link={link} said={outside} />
    </>
  );

const Links = ({
  links,
  at,
  className,
  draw,
  isSheet = false,
}: {
  links: readonly ShownLink[];
  at: string;
  className: string;
  draw: MenuDraw;
  /** Where the menu is one list, which would be too long with more than their names. */
  isSheet?: boolean;
}) => {
  const after = draw.after?.(at);
  const [link, action] = isSheet
    ? [styles.linkInSheet, styles.action]
    : [styles.linkInGroup, styles.actionInGroup];
  return (
    <ul className={className}>
      {links.map((one, index) => (
        <li key={index}>
          {draw.link(
            one,
            one.highlighted ? action : link,
            `${at}.links.${index}`,
            linkWords(one, draw, !isSheet),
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
          <li key={index} className={styles.entry} lang={entry.language}>
            {'links' in entry
              ? draw.group(
                  entry,
                  className,
                  <Links
                    links={entry.links}
                    at={at}
                    // The menu ends where the page does: what comes after it is the room its list has.
                    className={cx(
                      styles.group,
                      menuWidth(menu.slice(index)) < GROUP ? styles.fromEnd : styles.fromStart,
                    )}
                    draw={draw}
                  />,
                  at,
                  <>
                    <span>{entry.label}</span>
                    <span className={styles.chevron} data-chevron>
                      <Icon drawing={CHEVRON} height={11} />
                    </span>
                  </>,
                )
              : draw.link(entry, className, at, linkWords(entry, draw))}
          </li>
        );
      })}
      {after ? <li>{after}</li> : null}
    </ul>
  );
};

/** The three lines of the one button the menu is where it doesn't fit in a line (look.ts, `menuButton`). */
export const MenuBars = () => <Icon drawing={BARS} height={16} />;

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
          <li key={at} lang={entry.language}>
            {draw.link(
              entry,
              entry.highlighted ? styles.action : styles.linkInSheet,
              at,
              linkWords(entry, draw),
            )}
          </li>
        ),
      )}
      {placed.map(({ entry, at }) =>
        'links' in entry ? (
          <li key={at} className={styles.sheetGroup} lang={entry.language}>
            {draw.title(entry, entry.highlighted ? look.groupTitleAction : look.groupTitle, at)}
            <Links links={entry.links} at={at} className={styles.sheetList} draw={draw} isSheet />
          </li>
        ) : null,
      )}
      {after ? <li>{after}</li> : null}
    </ul>
  );
};

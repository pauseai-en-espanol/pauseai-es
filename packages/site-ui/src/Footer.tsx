import type { ShownColumn, ShownIcon, ShownLink } from '@backoffice/domain/navigation';
import type { ReactNode } from 'react';

import type { IconDrawing } from './icons.js';

import { css } from '../styled-system/css/index.js';
import { Icon } from './Icon.js';
import * as look from './look.js';

const styles = {
  inner: css({ maxW: 'wide', mx: 'auto', px: { base: '4', md: '9' }, py: '12' }),
  innerNarrow: css({ px: '4', py: '12' }),
  top: css({ pb: '8', borderBottom: '1px solid', borderColor: 'muted' }),
  icons: css({ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '2' }),
  icon: css({
    display: 'grid',
    placeItems: 'center',
    w: '44px',
    h: '44px',
    border: '1px solid',
    borderColor: 'muted',
    borderRadius: 'lg',
    color: 'surface',
    _hover: { bg: 'brand', borderColor: 'brand', color: 'text' },
  }),
  columns: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))',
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
  action: css({
    display: 'inline-flex',
    alignItems: 'center',
    minH: '48px',
    px: '5',
    py: '2',
    my: '1',
    border: '1px solid',
    borderColor: 'brandEdge',
    borderRadius: 'lg',
    bg: 'brand',
    color: 'text',
    fontWeight: '700',
    textDecoration: 'none',
    _hover: { color: 'text', borderColor: 'surface' },
  }),
};

/** How each thing of the footer is drawn, as the menu's are (`MenuDraw`): `icons.3`, `footer.columns.0.links.1`. */
export interface FooterDraw {
  link: (link: ShownLink, className: string, at: string) => ReactNode;
  /** An icon, its drawing in `picture`. */
  icon: (icon: ShownIcon, className: string, picture: ReactNode, at: string) => ReactNode;
  /** A column's name; `id` is what the column is named by. */
  title: (column: ShownColumn, className: string, id: string, at: string) => ReactNode;
  /** What follows `icons`, `footer.columns` or a column's links, by its place. Nothing on the site. */
  after?: (at: string) => ReactNode;
}

/** The site's footer: its icons, and its columns of links. */
export const SiteFooter = ({
  columns,
  icons,
  drawings,
  label,
  narrow = false,
  draw,
}: {
  columns: readonly ShownColumn[];
  icons: readonly ShownIcon[];
  /** Each icon's drawing, by its name (icons.ts). */
  drawings: Readonly<Record<string, IconDrawing | undefined>>;
  /** What the icons are, for a screen reader. */
  label: string;
  narrow?: boolean;
  draw: FooterDraw;
}) => {
  const afterIcons = draw.after?.('icons');
  const afterColumns = draw.after?.('footer.columns');
  return (
    <footer className={look.footer}>
      <div className={narrow ? styles.innerNarrow : styles.inner}>
        {icons.length > 0 || afterIcons ? (
          <nav aria-label={label} className={styles.top}>
            <ul className={styles.icons}>
              {icons.map((one, index) => {
                const drawing = drawings[one.icon];
                return (
                  <li key={index} lang={one.language}>
                    {draw.icon(
                      one,
                      styles.icon,
                      drawing ? <Icon drawing={drawing} /> : null,
                      `icons.${index}`,
                    )}
                  </li>
                );
              })}
              {afterIcons ? <li>{afterIcons}</li> : null}
            </ul>
          </nav>
        ) : null}
        <div className={styles.columns}>
          {columns.map((column, index) => {
            const at = `footer.columns.${index}`;
            const after = draw.after?.(at);
            return (
              <section key={index} aria-labelledby={`pie-${index}`} lang={column.language}>
                {draw.title(column, look.columnTitle, `pie-${index}`, at)}
                <ul className={styles.list}>
                  {column.links.map((one, place) => (
                    <li key={place}>
                      {draw.link(
                        one,
                        one.highlighted ? styles.action : styles.link,
                        `${at}.links.${place}`,
                      )}
                    </li>
                  ))}
                  {after ? <li>{after}</li> : null}
                </ul>
              </section>
            );
          })}
          {afterColumns ? <div>{afterColumns}</div> : null}
        </div>
      </div>
    </footer>
  );
};

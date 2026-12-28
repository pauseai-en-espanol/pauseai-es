'use client';

import '@fontsource/roboto-slab/latin-400.css';
import '@fontsource/roboto-slab/latin-700.css';
import '@pauseai-es/site-ui/styles.css';

import type { ShownNavigation } from '@backoffice/domain/navigation';
import type { IconDrawing } from '@pauseai-es/site-ui/icons';

import { type FooterDraw, SiteFooter } from '@pauseai-es/site-ui/Footer';
import {
  MenuBars,
  type MenuDraw,
  MenuLine,
  MenuSheet,
  SiteHeader,
} from '@pauseai-es/site-ui/Header';
import { Logo } from '@pauseai-es/site-ui/Logo';
import { between, content, contentNarrow, menuButton, paper } from '@pauseai-es/site-ui/look';
import { cx } from '@styled-system/css';
import { type ComponentProps, useState } from 'react';

import type { NavigationText } from './navigation-text';

import * as styles from './navigation-styles';

/** The drawings of the icons a page needs, by their names. */
export type Drawings = Readonly<Record<string, IconDrawing | undefined>>;

export const SiteSize = ({
  narrow,
  onChange,
  text,
}: {
  narrow: boolean;
  onChange: (narrow: boolean) => void;
  text: NavigationText;
}) => (
  <div role="group" aria-label={text.size} className={styles.segments}>
    <button type="button" aria-pressed={!narrow} onClick={() => onChange(false)}>
      {text.computer}
    </button>
    <button type="button" aria-pressed={narrow} onClick={() => onChange(true)}>
      {text.phone}
    </button>
  </div>
);

/**
 * The site's header and footer around a page, or an empty one (content spec §3b), by the site's own drawing (@pauseai-es/site-ui),
 * so it can't look other than the site: as links to try, or as things to edit, which is what `menu` and `footer` say.
 */
export const SiteFrame = ({
  shown,
  drawings,
  narrow,
  menu,
  footer,
  text,
  menuOpen = true,
  isAround = false,
  className,
  children,
  ...rest
}: {
  shown: ShownNavigation;
  drawings: Drawings;
  narrow: boolean;
  menu: MenuDraw;
  footer: FooterDraw;
  text: NavigationText['site'];
  /** Whether a phone's menu starts open. */
  menuOpen?: boolean;
  /** Only there to see the page in its place: nothing in them is pressed. */
  isAround?: boolean;
} & ComponentProps<'div'>) => {
  const [isMenuOpen, setMenuOpen] = useState(menuOpen);
  return (
    <div
      {...rest}
      role="group"
      aria-label={text.canvas}
      data-narrow={narrow || undefined}
      className={cx(paper, styles.frame, className)}
    >
      <div inert={isAround}>
        <SiteHeader
          narrow={narrow}
          home={<Logo width={210} title={text.home} />}
          below={
            narrow && isMenuOpen ? (
              <nav aria-label={text.menu}>
                <MenuSheet menu={shown.menu} draw={menu} />
              </nav>
            ) : null
          }
        >
          {narrow ? (
            <button
              type="button"
              className={menuButton}
              aria-expanded={isMenuOpen}
              onClick={() => setMenuOpen(!isMenuOpen)}
            >
              <MenuBars />
              {text.open}
            </button>
          ) : (
            <nav aria-label={text.menu}>
              <MenuLine menu={shown.menu} draw={menu} />
            </nav>
          )}
        </SiteHeader>
      </div>
      {children ? (
        <div className={between}>
          <div className={cx(narrow ? contentNarrow : content, styles.pageRoom)}>{children}</div>
        </div>
      ) : (
        <div className={styles.page} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      )}
      <div inert={isAround}>
        <SiteFooter
          narrow={narrow}
          columns={shown.footer.columns}
          icons={shown.icons}
          drawings={drawings}
          label={text.icons}
          draw={footer}
        />
      </div>
    </div>
  );
};

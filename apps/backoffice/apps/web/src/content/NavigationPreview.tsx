'use client';

import type { MenuDraw } from '@pauseai-es/site-ui/Header';

import {
  resolveNavigation,
  type ShownLink,
  type SiteNavigation,
} from '@backoffice/domain/navigation';
import { type FooterDraw } from '@pauseai-es/site-ui/Footer';
import { type ReactNode, useState } from 'react';

import type { NavigationText } from './navigation-text';

import { type PageOption, publishedPaths } from './navigation-draft';
import { type Drawings, SiteFrame, SiteSize } from './SiteFrame';
import { useSiteSize } from './use-site-size';

/** A link as a visitor finds it. One to the site's own pages leads nowhere from here, so it only says where it would. */
const link = ({ label, href }: ShownLink, className: string, _at: string, words?: ReactNode) =>
  href.startsWith('/') ? (
    <span className={className} title={href}>
      {words ?? label}
    </span>
  ) : (
    <a href={href} className={className} target="_blank" rel="noreferrer">
      {words ?? label}
    </a>
  );

const footer: FooterDraw = {
  link,
  icon: ({ label, url }, className, picture) => (
    <a
      href={url}
      className={className}
      aria-label={label}
      title={label}
      target="_blank"
      rel="noreferrer"
    >
      {picture}
    </a>
  ),
  title: ({ label }, className, id) => (
    <h3 id={id} className={className}>
      {label}
    </h3>
  ),
};

/**
 * The header and the footer as a visitor would find them (content spec §3b), by the site's own rule: links to pages that
 * aren't published are left out, and so is a group left with none.
 */
export const NavigationPreview = ({
  document,
  pages,
  drawings,
  narrow,
  text,
  isAround = false,
  children,
}: {
  document: SiteNavigation;
  pages: readonly PageOption[];
  drawings: Drawings;
  narrow: boolean;
  text: NavigationText;
  /** Only there to see the page in its place. */
  isAround?: boolean;
  /** A page between the header and the footer; bars in its place when what is looked at is them. */
  children?: ReactNode;
}) => {
  const [open, setOpen] = useState<string>();
  const menu: MenuDraw = {
    link,
    group: (_group, className, links, at, words) => (
      <>
        <button
          type="button"
          className={className}
          aria-expanded={open === at}
          onClick={() => setOpen(open === at ? undefined : at)}
        >
          {words}
        </button>
        {open === at ? links : null}
      </>
    ),
    title: ({ label }, className) => <p className={className}>{label}</p>,
  };
  return (
    <SiteFrame
      shown={resolveNavigation(document, publishedPaths(pages))}
      drawings={drawings}
      narrow={narrow}
      menu={menu}
      footer={footer}
      text={children ? { ...text.site, canvas: text.site.page } : text.site}
      menuOpen={!children}
      isAround={isAround}
    >
      {children}
    </SiteFrame>
  );
};

/** A saved version, to look at in either size. */
export const NavigationVersion = (
  props: Omit<Parameters<typeof NavigationPreview>[0], 'narrow'>,
) => {
  const { narrow, setNarrow } = useSiteSize();
  return (
    <>
      <p>
        <SiteSize narrow={narrow} onChange={setNarrow} text={props.text} />
      </p>
      <NavigationPreview {...props} narrow={narrow} />
    </>
  );
};

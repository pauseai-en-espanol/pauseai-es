'use client';

import type { ReactNode } from 'react';

import { usePathname } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';

import type { SiteNotice } from '@/backoffice/client';

import { addressOf } from '@/languages';

/** Where the browser remembers which notice was closed: its id, and nothing about who closed it. */
const CLOSED = 'aviso-cerrado';

const remembered = (): string | null => {
  try {
    return localStorage.getItem(CLOSED);
  } catch {
    return null;
  }
};
const never = () => () => undefined;

/**
 * Runs as the page is read, before it's drawn, so a notice closed on an earlier visit never flashes. Fixed text: the
 * notice's id is in the element before it, not in the script.
 */
const HIDE_IF_CLOSED = `(()=>{try{const a=document.currentScript.previousElementSibling;if(localStorage.getItem('${CLOSED}')===a.dataset.aviso)a.hidden=true}catch{}})()`;

/**
 * The backoffice's notice (content spec §3b), a line over the header: drawn with the page, so it reads without a
 * script and moves nothing as it appears; not on the page it leads to. Closing it is remembered by this browser alone.
 */
export const NoticeBar = ({
  notice,
  link,
  label,
  close,
  className,
  buttonClassName,
}: {
  notice: SiteNotice;
  /** The notice's line, as a link where it leads somewhere; drawn by the server. */
  link: ReactNode;
  label: string;
  close: ReactNode;
  className: string;
  buttonClassName: string;
}) => {
  const [closed, setClosed] = useState(false);
  // On the server, nobody has closed it; in the browser, what it remembers.
  const before = useSyncExternalStore(never, remembered, () => null) === notice.id;
  const path = addressOf(usePathname());
  if (closed || before || notice.href === path) {
    return null;
  }
  const dismiss = () => {
    try {
      localStorage.setItem(CLOSED, notice.id);
    } catch {
      // A browser that keeps nothing: it's closed until the next page.
    }
    setClosed(true);
    // The button goes with the notice: the focus moves to what comes next, without scrolling.
    document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true });
  };
  return (
    <>
      <aside
        aria-label={label}
        className={className}
        data-aviso={notice.id}
        // The script below may have hidden it before React took over.
        suppressHydrationWarning
      >
        {link}
        <button type="button" onClick={dismiss} className={buttonClassName}>
          {close}
        </button>
      </aside>
      <script dangerouslySetInnerHTML={{ __html: HIDE_IF_CLOSED }} />
    </>
  );
};

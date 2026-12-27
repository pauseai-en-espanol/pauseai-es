'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { PageOption } from './navigation-draft';
import type { ContentText } from './text';

import { tag } from './navigation-styles';
import * as styles from './styles';

type Way = 'up' | 'down';

/**
 * Where a section's page shows the pages under it (`subpaginas`, content spec §4): their titles in the order the site
 * has them, and in the editor, a button to move each one up and one to move it down.
 */
export const SectionPages = ({
  pages,
  onOrder,
  text,
}: {
  /** The pages under this one, in their order, the unpublished too. */
  pages: readonly PageOption[];
  /** Gives the pages in their new order; none where the page is only read. */
  onOrder?: ((pages: PageOption[]) => void) | undefined;
  text: ContentText['blocks']['section'];
}) => {
  const title = useId();
  const list = useRef<HTMLOListElement>(null);
  const [moved, setMoved] = useState<{ path: string; way: Way }>();
  const place = pages.findIndex(({ path }) => path === moved?.path);

  // The button stays under the finger or the focus wherever its page goes, for it to be pressed again.
  useEffect(() => {
    if (moved) {
      list.current
        ?.querySelector<HTMLElement>(`[data-move="${moved.way} ${moved.path}"]`)
        ?.focus({ preventScroll: true });
    }
  }, [moved, place]);

  const move = (index: number, way: Way) => {
    const [page, other] = [pages[index], pages[index + (way === 'up' ? -1 : 1)]];
    if (page === undefined || other === undefined) {
      return;
    }
    setMoved({ path: page.path, way });
    onOrder?.(pages.map((one) => (one === page ? other : one === other ? page : one)));
  };

  const button = (page: PageOption, index: number, way: Way) => (
    <button
      type="button"
      className={ui.editButton}
      data-move={`${way} ${page.path}`}
      aria-label={fill(text[way], { title: page.title })}
      aria-disabled={index === (way === 'up' ? 0 : pages.length - 1)}
      onClick={() => move(index, way)}
    >
      {way === 'up' ? '↑' : '↓'}
    </button>
  );

  return (
    <section aria-labelledby={title} className={styles.sectionPages}>
      <p id={title}>
        <strong>{text.title}</strong>
      </p>
      <p className={ui.hint}>{text.hint}</p>
      <ol ref={list}>
        {pages.map((page, index) => (
          <li key={page.path}>
            <span>
              {page.title}
              {page.published ? null : <span className={tag}>{text.hidden}</span>}
            </span>
            {onOrder ? (
              <span className={styles.sectionMoves}>
                {button(page, index, 'up')}
                {button(page, index, 'down')}
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <p role="status" className={ui.srOnly}>
        {moved && place !== -1
          ? fill(text.moved, {
              title: pages[place]?.title ?? '',
              place: String(place + 1),
              count: String(pages.length),
            })
          : null}
      </p>
    </section>
  );
};

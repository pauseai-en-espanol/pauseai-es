'use client';

import type { SiteImage } from '@backoffice/domain/images';
import type { Level } from '@pauseai-es/site-ui/Heading';

import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { useEffect, useRef, useState } from 'react';

import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { PageCard } from './navigation-draft';
import type { ContentText } from './text';

import { coverSource } from './library';
import { tag } from './navigation-styles';
import * as styles from './styles';

type Way = 'up' | 'down';

/**
 * Where a section's page shows the pages under it (`subpaginas`, content spec §4), while it's written: the site's cards
 * in their order, those it doesn't show yet too, each with a button to move it up and one to move it down.
 */
export const SectionPages = ({
  pages,
  level,
  images,
  onOrder,
  text,
}: {
  /** The pages under this one, in their order, the unpublished too. */
  pages: readonly PageCard[];
  level: Level;
  /** The library's, for their covers. */
  images: readonly SiteImage[];
  /** Gives the pages in their new order. */
  onOrder: (pages: PageCard[]) => void;
  text: ContentText['blocks']['section'];
}) => {
  const section = useRef<HTMLElement>(null);
  const [moved, setMoved] = useState<{ path: string; way: Way }>();
  const place = pages.findIndex(({ path }) => path === moved?.path);

  // The button stays under the finger or the focus wherever its page goes, for it to be pressed again.
  useEffect(() => {
    if (moved) {
      section.current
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
    onOrder(pages.map((one) => (one === page ? other : one === other ? page : one)));
  };

  const button = (page: PageCard, index: number, way: Way) => (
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
    <section ref={section} aria-label={text.title}>
      <SiteCards
        pages={pages.map((page) => ({ ...page, cover: coverSource(images, page.cover) }))}
        level={level}
        narrow
        link={(page, className) => (
          <span className={className} title={page.path}>
            {page.title}
          </span>
        )}
        after={(page, index) => (
          <p className={styles.sectionMoves}>
            {button(page, index, 'up')}
            {button(page, index, 'down')}
            {page.published ? null : <span className={tag}>{text.hidden}</span>}
          </p>
        )}
      />
      <p className={ui.hint}>{text.hint}</p>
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

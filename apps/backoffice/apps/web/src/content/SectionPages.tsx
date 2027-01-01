'use client';

import type { SiteImage } from '@backoffice/domain/images';
import type { Level } from '@pauseai-es/site-ui/Heading';

import {
  inSectionOrder,
  orderOf,
  sectionBlock,
  type SectionShown,
} from '@backoffice/domain/content';
import { byTheme } from '@backoffice/domain/section-pages';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { useEffect, useRef, useState } from 'react';

import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { PageAround } from './data';
import type { ContentText } from './text';

import { coverSource } from './library';
import { segments, tag } from './navigation-styles';
import { QuestionsPreview } from './QuestionsPreview';
import * as styles from './styles';

type Way = 'up' | 'down';

const VIEWS = ['cards', 'questions'] as const;

/**
 * Where a section's page shows the pages under it (`subpaginas`, content spec §4), while it's written: how it does, as
 * cards or as questions, and its pages in their order, those the site doesn't show yet too, each with a button to move it
 * up and one to move it down among those of its theme.
 */
export const SectionPages = ({
  shown,
  under,
  level,
  images,
  onBlock,
  text,
}: {
  /** What its block says. */
  shown: SectionShown;
  /** The pages under this one, the unpublished too. */
  under: readonly PageAround[];
  level: Level;
  /** The library's, for their covers. */
  images: readonly SiteImage[];
  /** Gives another block to take its place. */
  onBlock: (block: string) => void;
  text: ContentText['blocks'];
}) => {
  const words = text.section;
  const section = useRef<HTMLElement>(null);
  const [moved, setMoved] = useState<{ path: string; way: Way }>();
  const groups = byTheme(inSectionOrder(under, shown.order));
  const pages = groups.flatMap((group) => group.pages);
  const place = pages.findIndex(({ path }) => path === moved?.path);

  // The button stays under the finger or the focus wherever its page goes, for it to be pressed again.
  useEffect(() => {
    if (moved) {
      section.current
        ?.querySelector<HTMLElement>(`[data-move="${moved.way} ${moved.path}"]`)
        ?.focus({ preventScroll: true });
    }
  }, [moved, place]);

  /** The one it would change places with: none at an end of its theme's. */
  const beside = (page: PageAround, way: Way): PageAround | undefined => {
    const own = groups.find(({ theme }) => theme === page.theme)?.pages ?? [];
    return own[own.indexOf(page) + (way === 'up' ? -1 : 1)];
  };
  const move = (page: PageAround, way: Way) => {
    const other = beside(page, way);
    if (other === undefined) {
      return;
    }
    setMoved({ path: page.path, way });
    const next = pages.map((one) => (one === page ? other : one === other ? page : one));
    onBlock(sectionBlock({ ...shown, order: orderOf(next) }));
  };

  const button = (page: PageAround, way: Way) => (
    <button
      type="button"
      className={ui.editButton}
      data-move={`${way} ${page.path}`}
      aria-label={fill(words[way], { title: page.title })}
      aria-disabled={beside(page, way) === undefined}
      onClick={() => move(page, way)}
    >
      {way === 'up' ? '↑' : '↓'}
    </button>
  );

  return (
    <section ref={section} aria-label={words.title}>
      <div role="group" aria-label={words.view} className={segments}>
        {VIEWS.map((view) => (
          <button
            key={view}
            type="button"
            aria-pressed={view === shown.view}
            onClick={() => onBlock(sectionBlock({ ...shown, view }))}
          >
            {words.views[view]}
          </button>
        ))}
      </div>
      {pages.length === 0 ? (
        <p className={styles.placeholder}>{text.subpages}</p>
      ) : shown.view === 'questions' ? (
        <>
          <details className={styles.more}>
            <summary>{words.reorder}</summary>
            <ol className={styles.sectionOrder}>
              {pages.map((page) => (
                <li key={page.path}>
                  {button(page, 'up')}
                  {button(page, 'down')}
                  <span>{page.title}</span>
                </li>
              ))}
            </ol>
          </details>
          <QuestionsPreview pages={pages} images={images} level={level} text={text} />
        </>
      ) : (
        <SiteCards
          pages={pages.map((page) => ({ ...page, cover: coverSource(images, page.cover) }))}
          level={level}
          narrow
          other={text.questions.other}
          link={(page, className) => (
            <span className={className} title={page.path}>
              {page.title}
            </span>
          )}
          after={(page) => {
            const own = pages.find(({ path }) => path === page.path);
            return own ? (
              <p className={styles.sectionMoves}>
                {button(own, 'up')}
                {button(own, 'down')}
                {own.published ? null : <span className={tag}>{words.hidden}</span>}
              </p>
            ) : null;
          }}
        />
      )}
      {pages.length === 0 ? null : <p className={ui.hint}>{words.hint}</p>}
      <p role="status" className={ui.srOnly}>
        {moved && place !== -1
          ? fill(words.moved, {
              title: pages[place]?.title ?? '',
              place: String(place + 1),
              count: String(pages.length),
            })
          : null}
      </p>
    </section>
  );
};

'use client';

import type { IconStyle } from '@pauseai-es/site-ui/icons';

import { Icon } from '@pauseai-es/site-ui/Icon';
import { cx } from '@styled-system/css';
import { useEffect, useRef, useState } from 'react';

import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { CatalogueIcon, searchIcons } from './icon-catalogue';
import type { NavigationText } from './navigation-text';

import * as styles from './navigation-styles';

interface Catalogue {
  all: readonly CatalogueIcon[];
  search: typeof searchIcons;
}

/** How many are drawn at first, and how many more each time their end comes near. */
const STEP = 140;
const NEAR = 240;
const STYLES = ['all', 'brands', 'solid', 'regular'] as const satisfies readonly (
  IconStyle | 'all'
)[];

/**
 * An icon, chosen from the whole catalogue (content spec §3b): looked for by its name in Spanish, by other words or in
 * English, or browsed, a style at a time. The catalogue is loaded when this opens, and drawn as it's scrolled. The
 * icons are one group of radio buttons, so arrows go through them and Tab passes them by.
 */
export const IconPicker = ({
  id,
  icon,
  text,
  onPick,
}: {
  id: string;
  icon: string;
  text: NavigationText['icons'];
  onPick: (icon: CatalogueIcon) => void;
}) => {
  const [catalogue, setCatalogue] = useState<Catalogue | 'failed'>();
  const [tries, setTries] = useState(0);
  const [query, setQuery] = useState('');
  const [style, setStyle] = useState<(typeof STYLES)[number]>('all');
  const [drawn, setDrawn] = useState(STEP);
  // The one it has now goes first, and stays there while others are tried.
  const [first] = useState(icon);
  const grid = useRef<HTMLDivElement>(null);
  const { outline, square } = text;

  useEffect(() => {
    let isHere = true;
    import('./icon-catalogue')
      .then(({ iconCatalogue, searchIcons: search }) => {
        if (isHere) {
          setCatalogue({ all: iconCatalogue({ outline, square }), search });
        }
      })
      .catch(() => {
        if (isHere) {
          setCatalogue('failed');
        }
      });
    return () => {
      isHere = false;
    };
  }, [tries, outline, square]);

  const again = (change: () => void) => {
    change();
    setDrawn(STEP);
    grid.current?.scrollTo({ top: 0 });
  };

  if (catalogue === 'failed') {
    return (
      <div role="alert">
        <p>{text.failed}</p>
        <button
          type="button"
          className={ui.textButton}
          onClick={() => {
            setCatalogue(undefined);
            setTries(tries + 1);
          }}
        >
          {text.retry}
        </button>
      </div>
    );
  }

  const found = catalogue?.search(catalogue.all, query, style) ?? [];
  const icons =
    query.trim() === ''
      ? [...found.filter((one) => one.icon === first), ...found.filter((one) => one.icon !== first)]
      : found;
  const more = () => setDrawn((now) => Math.min(now + STEP, Math.max(icons.length, STEP)));

  return (
    <>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-buscar`}>
          {text.search}
        </label>
        <input
          id={`${id}-buscar`}
          type="search"
          className={ui.input}
          value={query}
          onChange={(event) => again(() => setQuery(event.target.value))}
          placeholder={text.searchHint}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <div
        role="radiogroup"
        aria-label={text.style}
        className={cx(styles.segments, styles.segmentsSmall)}
      >
        {STYLES.map((one) => (
          <label key={one}>
            <input
              type="radio"
              className={ui.srOnly}
              name={`${id}-estilo`}
              checked={style === one}
              onChange={() => again(() => setStyle(one))}
            />
            {text[one]}
          </label>
        ))}
      </div>
      <div
        ref={grid}
        role="radiogroup"
        aria-label={text.choose}
        aria-busy={catalogue === undefined}
        className={styles.iconGrid}
        onScroll={({ currentTarget: { scrollTop, clientHeight, scrollHeight } }) => {
          if (scrollTop + clientHeight > scrollHeight - NEAR) {
            more();
          }
        }}
      >
        {icons.slice(0, drawn).map((one, index) => (
          <label key={one.icon} title={one.name} className={styles.iconChoice}>
            <input
              type="radio"
              name={`${id}-icono`}
              aria-label={one.name}
              checked={one.icon === icon}
              onChange={() => onPick(one)}
              // Going through them with the arrows, the next ones are there before the last is reached.
              onFocus={() => {
                if (index > drawn - STEP / 4) {
                  more();
                }
              }}
            />
            <Icon drawing={one.drawing} />
          </label>
        ))}
      </div>
      <p role="status" className={ui.hint}>
        {catalogue === undefined
          ? text.loading
          : icons.length === 0
            ? text.none
            : fill(text.count, { count: String(icons.length) })}
      </p>
    </>
  );
};

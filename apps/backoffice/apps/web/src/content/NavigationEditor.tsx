'use client';

import type { FooterDraw } from '@pauseai-es/site-ui/Footer';
import type { MenuDraw } from '@pauseai-es/site-ui/Header';

import {
  navigationProblems,
  type ShownLink,
  type ShownNavigation,
  type SiteNavigation,
} from '@backoffice/domain/navigation';
import { cx } from '@styled-system/css';
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { fill } from '@/fill';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useUnsaved } from '@/ui/use-unsaved';
import { useWrite } from '@/ui/useWrite';

import { saveNavigation } from './actions';
import {
  added,
  changed,
  documentOf,
  draftOf,
  type Drop,
  dropOn,
  fits,
  type GroupDraft,
  hasRoom,
  hiddenIn,
  type IconDraft,
  type LinkDraft,
  type List,
  moved,
  type NavigationDraft,
  navigationWarnings,
  NEW_ICON,
  type PageOption,
  type Place,
  placeOf,
  placesIn,
  problemsIn,
  removed,
} from './navigation-draft';
import * as styles from './navigation-styles';
import { nameOf, type NavigationText } from './navigation-text';
import { NavigationPanel, Panel } from './NavigationPanel';
import { NavigationPreview } from './NavigationPreview';
import { isInOpenList } from './open-list';
import { placeBeside } from './place-beside';
import { PublishVersion } from './PublishVersion';
import { type Drawings, SiteFrame, SiteSize } from './SiteFrame';
import { useDraftHistory } from './use-draft-history';
import { type Target, useItemDrag } from './use-item-drag';
import { useSiteSize } from './use-site-size';
import { useToPublish } from './use-to-publish';

/** The panel that asks what to add to the menu, a link or a group, in the place of a thing's key. */
const ADDING = '+menu';
const STATE = 'menu-estado';

const newLink = (key: string, part: Partial<LinkDraft> = {}): LinkDraft => ({
  kind: 'link',
  key,
  label: '',
  target: '',
  url: '',
  highlighted: false,
  text: '',
  ...part,
});
const newGroup = (key: string, part: Partial<GroupDraft> = {}): GroupDraft => ({
  kind: 'group',
  key,
  label: '',
  highlighted: false,
  links: [],
  ...part,
});
const newIcon = (key: string): IconDraft => ({
  kind: 'icon',
  key,
  label: '',
  icon: NEW_ICON,
  url: '',
});

/** Everything in the draft as the site's drawing takes it, finished or not, each thing in its own place. */
const asShown = (draft: NavigationDraft, text: NavigationText): ShownNavigation => {
  const link = (one: LinkDraft): ShownLink => ({
    label: nameOf(one, text),
    // Nothing here is followed; the drawing marks what leads to another site.
    href: one.target === 'url' ? one.url.trim() : '',
    highlighted: one.highlighted,
    text: one.text.trim() || undefined,
  });
  const group = (one: GroupDraft) => ({
    label: nameOf(one, text),
    links: one.links.map(link),
    highlighted: one.highlighted,
  });
  return {
    menu: draft.menu.map((one) => (one.kind === 'group' ? group(one) : link(one))),
    footer: { columns: draft.columns.map(group) },
    icons: draft.icons.map((one) => ({ icon: one.icon, label: nameOf(one, text), url: one.url })),
  };
};

/** The group of the menu a thing is in, or is: the one to have open to see it. */
const groupAround = (place: Place | undefined): string | undefined =>
  place === undefined || !place.at.startsWith('menu.')
    ? undefined
    : place.item.kind === 'group'
      ? place.item.key
      : place.list === 'menu'
        ? undefined
        : place.list;

/**
 * Menú y pie (content spec §3b): the site's own header and footer, edited where they are. A thing is pressed to change
 * it in a panel beside it, dragged to move it, or added with a «+». Everything a pointer does by dragging, the panel does
 * with buttons and a list, for a keyboard, a screen reader or a finger, and says as it happens. What isn't finished, and
 * what the site won't show yet, is marked on the thing itself. Saving is a new version, the draft; publishing it is
 * separate, and Publicación's.
 */
export const NavigationEditor = ({
  start,
  pages,
  drawings: brought,
  savedState,
  publish,
  text,
}: {
  /** The latest version; empty while there's none. */
  start: SiteNavigation;
  pages: readonly PageOption[];
  /** The drawings of its icons, and a new icon's. */
  drawings: Drawings;
  /** What the site shows, for when nothing is unsaved. */
  savedState: string;
  /** For Publicación: the version to publish, or none when the site shows the latest. */
  publish: { label: string; revisionId: string | undefined } | undefined;
  text: NavigationText;
}) => {
  const { draft, canUndo, change, undo } = useDraftHistory(() => draftOf(start));
  const [saved, setSaved] = useState(() => JSON.stringify(documentOf(draftOf(start))));
  const { toPublish, onSaved } = useToPublish(publish?.revisionId);
  const [drawings, setDrawings] = useState(brought);
  const [selected, setSelected] = useState<string>();
  const [open, setOpen] = useState<string>();
  // A thing just added isn't wrong before it's written: only once it's left, or a save was tried.
  const [fresh, setFresh] = useState<string>();
  const [hasTried, setTried] = useState(false);
  const [isVisitor, setVisitor] = useState(false);
  const [said, setSaid] = useState<string>();
  const { narrow, isSmall, setNarrow } = useSiteSize();
  const write = useWrite(text.errors);
  const count = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const focusNext = useRef<string>(undefined);

  const document_ = documentOf(draft);
  const hasProblems = navigationProblems(document_).length > 0;
  const problems = problemsIn(draft);
  const hidden = hiddenIn(draft, pages);
  const isDirty = JSON.stringify(document_) !== saved;
  useUnsaved(isDirty, text.leave);
  const places = placesIn(draft);
  const byPlace = new Map(places.map((place) => [place.at, place]));
  const place = selected === undefined ? undefined : placeOf(draft, selected);
  const problemsOf = (key: string) => (key === fresh && !hasTried ? [] : (problems.get(key) ?? []));

  /** Said to a screen reader; cleared first, so the same words are said again. */
  const say = useCallback((words: string) => {
    setSaid(undefined);
    requestAnimationFrame(() => setSaid(words));
  }, []);
  const find = (selector: string) => stage.current?.querySelector<HTMLElement>(selector);
  const elementOf = (key: string) =>
    find(key.startsWith('+') ? `[data-add="${key.slice(1)}"]` : `[data-key="${key}"]`);

  const isAcross = (key: string): boolean => {
    const list = placeOf(draft, key)?.list;
    return list === 'icons' || (!narrow && (list === 'menu' || list === 'columns'));
  };

  // What was asked to have the focus, once it's drawn.
  useEffect(() => {
    if (focusNext.current !== undefined) {
      elementOf(focusNext.current)?.focus();
      focusNext.current = undefined;
    }
  });

  // The panel takes the focus as it opens on something, unless the name of a new thing has.
  useEffect(() => {
    if (selected !== undefined && !panel.current?.contains(window.document.activeElement)) {
      panel.current?.focus({ preventScroll: true });
    }
  }, [selected]);

  /** Puts the panel beside its thing: beside the whole of an open list, or of the phone. */
  const settle = useCallback(() => {
    const box = panel.current;
    const around = stage.current;
    if (box === null || around === null || selected === undefined) {
      return;
    }
    if (isSmall) {
      box.style.removeProperty('left');
      box.style.removeProperty('top');
      return;
    }
    const thing = around.querySelector(
      selected.startsWith('+') ? `[data-add="${selected.slice(1)}"]` : `[data-key="${selected}"]`,
    );
    if (thing === null) {
      return;
    }
    const own = thing.getBoundingClientRect();
    const list = narrow
      ? around.querySelector('[data-narrow]')
      : open === undefined
        ? null
        : around.querySelector(`[data-key="${open}"] + ul`);
    const beside = list?.getBoundingClientRect();
    const at = placeBeside(
      beside === undefined
        ? own
        : {
            left: Math.min(own.left, beside.left),
            right: Math.max(own.right, beside.right),
            // Clear of the menu's line, for the rest of it to be seen.
            top: narrow ? own.top : Math.max(own.top, beside.top),
            bottom: own.bottom,
          },
      { width: box.offsetWidth, height: box.offsetHeight },
      { width: window.innerWidth, height: window.innerHeight },
      beside !== undefined,
    );
    const origin = around.getBoundingClientRect();
    box.style.left = `${at.left - origin.left}px`;
    box.style.top = `${at.top - origin.top}px`;
  }, [selected, open, narrow, isSmall]);

  // Where its thing is depends on everything drawn, so after each drawing; and as the window or the panel changes size.
  useLayoutEffect(settle);
  useEffect(() => {
    const box = panel.current;
    if (box === null) {
      return undefined;
    }
    const observer = new ResizeObserver(settle);
    observer.observe(box);
    window.addEventListener('resize', settle);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', settle);
    };
  }, [settle]);

  // On a phone the panel covers the window's foot: what it's about goes above it.
  useEffect(() => {
    if (isSmall && selected !== undefined) {
      elementOf(selected)?.scrollIntoView({ block: 'start' });
    }
    // Only as the panel opens: the page is left where it is while something is typed.
  }, [selected, isSmall]);

  const select = (key: string | undefined, isNew = false) => {
    setSelected(key);
    setFresh(isNew ? key : undefined);
    if (key !== undefined && key !== ADDING) {
      const at = placeOf(draft, key);
      if (at !== undefined) {
        setOpen(groupAround(at));
      }
    }
  };
  const close = () => {
    focusNext.current = selected;
    select(undefined);
  };

  const add = (list: List, make: (key: string) => LinkDraft | GroupDraft | IconDraft) => {
    const key = `nuevo-${(count.current += 1)}`;
    change((now) => added(now, list, make(key)));
    select(key, true);
    if (draft.menu.some((one) => one.key === list)) {
      setOpen(list);
    } else if (list === 'menu') {
      setOpen(key);
    }
  };

  const listName = (list: List): string => {
    const at = placeOf(draft, list);
    return at === undefined
      ? text.withinMenu
      : fill(at.list === 'columns' ? text.withinColumn : text.withinGroup, {
          name: nameOf(at.item, text),
        });
  };
  const move = (key: string, list: List, index: number) => {
    const from = placeOf(draft, key);
    const next = moved(draft, key, list, index);
    const to = placeOf(next, key);
    if (from === undefined || to === undefined) {
      return;
    }
    change(() => next);
    setOpen(groupAround(to) ?? (to.item.kind === 'group' ? open : undefined));
    say(
      fill(from.list === to.list ? text.movedTo : text.movedInto, {
        name: nameOf(to.item, text),
        place: String(to.index + 1),
        count: String(to.count),
        list: listName(list),
      }),
    );
  };

  const remove = ({ item, list, index }: Place) => {
    const siblings = places.filter((one) => one.list === list);
    const neighbour = siblings[index + 1] ?? siblings[index - 1];
    change((now) => removed(now, item.key));
    select(undefined);
    focusNext.current = neighbour?.item.key ?? `+${list}`;
    say(fill(text.removed, { name: nameOf(item, text) }));
  };

  const goBack = () => {
    undo();
    write.clear();
    say(text.undone);
  };

  const save = async () => {
    if (hasProblems) {
      write.clear();
      setTried(true);
      const wrong = places.find(({ item }) => problems.has(item.key));
      setVisitor(false);
      select(wrong?.item.key);
      return;
    }
    const answer = await write.run(() => saveNavigation(document_), { done: text.saved });
    if (answer?.ok) {
      setTried(false);
      setSaved(JSON.stringify(document_));
      onSaved();
    }
  };

  const drag = useItemDrag({
    dropOn: (key: string, target: Target, ratio: number): Drop | undefined => {
      const dragged = placeOf(draft, key);
      const over = 'item' in target ? placeOf(draft, target.item) : undefined;
      // On a phone the menu's groups come after its links whatever their order, so beside one isn't a place to see.
      const isInto = narrow && dragged?.item.kind === 'link' && over?.item.kind === 'group';
      return dropOn(draft, key, target, isInto ? 0.5 : ratio);
    },
    isAcross,
    onStart: () => select(undefined),
    onOver: ({ list, mark }) => {
      // A group opens as a link is held over it, for a place among its own to be chosen.
      if (mark.side === 'inside' && draft.menu.some((one) => one.key === list)) {
        setOpen(list);
      }
    },
    onDrop: (key, { list, index }) => {
      move(key, list, index);
      focusNext.current = key;
    },
  });
  const markOf = (on: string) => (drag.drop?.mark.on === on ? drag.drop.mark.side : undefined);

  const item = (
    at: string,
    className: string,
    // What it says as the site draws it; its name, unless something else is given.
    words?: ReactNode,
    isIcon = false,
  ) => {
    const one = byPlace.get(at);
    if (one === undefined) {
      return null;
    }
    const { key } = one.item;
    const name = nameOf(one.item, text);
    const isWrong = problemsOf(key).length > 0;
    const isHidden = hidden.has(key);
    const isMenuGroup = one.item.kind === 'group' && one.list === 'menu' && !narrow;
    const tag = isWrong ? text.tag.incomplete : isHidden ? text.tag.hidden : undefined;
    return (
      <button
        type="button"
        className={cx(
          className,
          styles.item,
          at.startsWith('menu.') && !(narrow && one.item.kind === 'group') && styles.itemInMenu,
        )}
        data-key={key}
        data-on={selected === key || undefined}
        data-unnamed={one.item.label.trim() === '' || undefined}
        data-dragged={drag.dragged === key || undefined}
        data-drop={markOf(key)}
        data-across={isAcross(key) || undefined}
        aria-haspopup="dialog"
        aria-expanded={isMenuGroup ? open === key : selected === key}
        aria-label={isIcon ? [name, tag].filter(Boolean).join(', ') : undefined}
        title={isIcon ? name : undefined}
        onPointerDown={drag.start(key)}
        onClick={() => {
          if (selected === key) {
            close();
            setOpen(undefined);
          } else {
            select(key);
          }
        }}
      >
        {words ?? <span>{name}</span>}
        {tag === undefined ? null : (
          <span
            className={styles.tag}
            data-problem={isWrong || undefined}
            data-corner={isIcon || undefined}
            aria-hidden={isIcon || undefined}
          >
            {isIcon ? '!' : tag}
          </span>
        )}
      </button>
    );
  };

  const plus = (list: List, label: string, short: string, onAdd: () => void) =>
    hasRoom(draft, list) ? (
      <button
        type="button"
        className={styles.plus}
        data-add={list}
        data-drop={markOf(`+${list}`)}
        aria-label={label}
        title={label}
        onClick={onAdd}
      >
        {short}
      </button>
    ) : null;
  const plusLink = (at: string) => {
    const group = byPlace.get(at)?.item;
    return group?.kind === 'group'
      ? plus(
          group.key,
          fill(text.add.linkTo, { name: nameOf(group, text) }),
          text.add.shortLink,
          () => add(group.key, newLink),
        )
      : null;
  };

  const menu: MenuDraw = {
    link: (_link, className, at, words) => item(at, className, words),
    group: (_group, className, links, at, words) => (
      <>
        {item(at, className, words)}
        {open !== undefined && byPlace.get(at)?.item.key === open ? links : null}
      </>
    ),
    title: (_group, className, at) => item(at, cx(className, styles.itemTitle)),
    after: (at) =>
      at === 'menu'
        ? plus('menu', text.add.menu, narrow ? text.add.shortMenu : '+', () => select(ADDING))
        : plusLink(at),
  };
  const footer: FooterDraw = {
    link: (_link, className, at) => item(at, className),
    icon: (_icon, className, picture, at) => item(at, className, picture, true),
    title: (_column, className, id, at) => (
      <h3 id={id}>{item(at, cx(className, styles.itemTitle))}</h3>
    ),
    after: (at) =>
      at === 'icons'
        ? plus('icons', text.add.icon, '+', () => add('icons', newIcon))
        : at === 'footer.columns'
          ? plus('columns', text.add.column, text.add.shortColumn, () => add('columns', newGroup))
          : plusLink(at),
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (isInOpenList(event)) {
      return;
    }
    if (event.key === 'Escape' && (selected !== undefined || open !== undefined)) {
      event.preventDefault();
      if (selected !== undefined) {
        close();
      } else {
        focusNext.current = open;
        setOpen(undefined);
      }
    }
    const isTyping = event.target instanceof HTMLInputElement && event.target.type !== 'checkbox';
    if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key === 'z' && !isTyping) {
      event.preventDefault();
      if (canUndo) {
        goBack();
      }
    }
  };

  // The keys work wherever the focus is within: on a thing, or in its panel.
  useEffect(() => {
    const all = root.current;
    all?.addEventListener('keydown', onKeyDown);
    return () => all?.removeEventListener('keydown', onKeyDown);
  });

  /** The page's link into the footer: its last column, or one of its own where there's none with room. */
  const addToFooter = (page: PageOption) => {
    const key = `nuevo-${(count.current += 1)}`;
    const link = newLink(key, { label: page.title, target: page.id });
    const column = draft.columns.findLast((one) => hasRoom(draft, one.key));
    change((now) =>
      column === undefined
        ? added(
            now,
            'columns',
            newGroup(`${key}-columna`, { label: text.warningColumn, links: [link] }),
          )
        : added(now, column.key, link),
    );
    focusNext.current = key;
    say(fill(text.added, { name: page.title }));
  };

  const warnings = navigationWarnings(document_, pages);
  const lists = [
    { list: 'menu', name: text.withinMenu },
    ...[...draft.menu, ...draft.columns]
      .filter((one) => one.kind === 'group')
      .map(({ key }) => ({ list: key, name: listName(key) })),
  ];
  const draggedPlace = drag.dragged === undefined ? undefined : placeOf(draft, drag.dragged);

  return (
    <div ref={root} className={isSmall && selected ? styles.roomForSheet : undefined}>
      <div className={styles.toolbar}>
        <SiteSize
          narrow={narrow}
          onChange={(isNarrow) => {
            select(undefined);
            setOpen(undefined);
            setNarrow(isNarrow);
          }}
          text={text}
        />
        <div className={ui.checkbox}>
          <input
            type="checkbox"
            id="menu-visitante"
            checked={isVisitor}
            onChange={(event) => {
              select(undefined);
              setOpen(undefined);
              setVisitor(event.target.checked);
            }}
          />
          <label htmlFor="menu-visitante">{text.visitor}</label>
        </div>
        <div className={styles.toolbarEnd}>
          <button
            type="button"
            className={ui.secondaryButton}
            aria-disabled={!canUndo}
            onClick={() => canUndo && goBack()}
          >
            {text.undo}
          </button>
          <button
            type="button"
            className={publish === undefined || isDirty ? ui.button : ui.secondaryButton}
            aria-disabled={!isDirty || write.pending}
            aria-describedby={STATE}
            onClick={() => isDirty && void save()}
          >
            {text.save}
          </button>
          {publish === undefined ? null : (
            <PublishVersion
              of="navigation"
              label={publish.label}
              revisionId={isDirty ? undefined : toPublish}
              reasonId={STATE}
              text={text}
            />
          )}
        </div>
        <p id={STATE} className={styles.state}>
          {isDirty ? text.unsaved : savedState}
        </p>
      </div>
      <FormError message={hasTried && hasProblems ? text.incomplete : write.error} />
      <p role="status" className={ui.srOnly}>
        {said}
      </p>

      <div ref={stage} className={styles.stage}>
        {isVisitor ? (
          <NavigationPreview
            // What isn't finished can't be shown to anyone: it is left out, as it would be from a save.
            document={documentOf([...problems.keys()].reduce(removed, draft))}
            pages={pages}
            drawings={drawings}
            narrow={narrow}
            text={text}
          />
        ) : (
          <SiteFrame
            shown={asShown(draft, text)}
            drawings={drawings}
            narrow={narrow}
            menu={menu}
            footer={footer}
            text={text.site}
            data-editing=""
            data-dragging={drag.dragged === undefined ? undefined : ''}
            onClick={(event) => {
              // On nothing in particular: what was open closes.
              if (!(event.target as Element).closest('button')) {
                select(undefined);
                setOpen(undefined);
              }
            }}
          />
        )}
        {selected === ADDING ? (
          <Panel
            ref={panel}
            name={text.add.menu}
            title={text.add.menu}
            sheet={isSmall}
            text={text}
            onClose={close}
          >
            <div className={styles.addChoices}>
              <button type="button" onClick={() => add('menu', newLink)}>
                <strong>{text.add.link}</strong>
                <small>{text.add.linkHint}</small>
              </button>
              <button type="button" onClick={() => add('menu', newGroup)}>
                <strong>{text.add.group}</strong>
                <small>{text.add.groupHint}</small>
              </button>
            </div>
          </Panel>
        ) : place === undefined ? null : (
          <NavigationPanel
            key={place.item.key}
            ref={panel}
            place={place}
            problems={problemsOf(place.item.key)}
            isHidden={hidden.has(place.item.key)}
            isNew={fresh === place.item.key}
            isAcross={isAcross(place.item.key)}
            sheet={isSmall}
            pages={pages}
            lists={
              place.item.kind === 'link'
                ? lists.filter(({ list }) => fits(draft, place.item.key, list))
                : []
            }
            text={text}
            onChange={(part, field) =>
              change(
                (now) => changed(now, place.item.key, part),
                field === undefined ? undefined : `${field} ${place.item.key}`,
              )
            }
            onMove={(list, index) => move(place.item.key, list, index)}
            onAddLink={
              place.item.kind === 'group' && hasRoom(draft, place.item.key)
                ? () => add(place.item.key, newLink)
                : undefined
            }
            onDrawing={(more) => setDrawings((now) => ({ ...now, ...more }))}
            onRemove={() => remove(place)}
            onClose={close}
          />
        )}
      </div>

      {warnings.length === 0 ? null : (
        <ul className={styles.warnings}>
          {warnings.map(({ kind, page }) => (
            <li key={kind}>
              <span>{text.warning[kind]}</span>
              {page === undefined ? null : (
                <button
                  type="button"
                  className={ui.secondaryButton}
                  onClick={() => addToFooter(page)}
                >
                  {fill(text.warningAdd, { title: page.title })}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {draggedPlace === undefined ? null : (
        <div ref={drag.ghost} className={styles.ghost} aria-hidden="true">
          {nameOf(draggedPlace.item, text)}
        </div>
      )}
    </div>
  );
};

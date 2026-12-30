'use client';

import type { SiteHome } from '@backoffice/domain/home';

import { HOME_LIMITS } from '@backoffice/domain/home';
import { type PropsWithChildren, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { fill } from '@/fill';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useUnsaved } from '@/ui/use-unsaved';
import { useWrite } from '@/ui/useWrite';

import type { SiteAround } from './data';
import type { NavigationText } from './navigation-text';
import type { Feed } from './types';

import { saveHome } from './actions';
import { AddHere } from './AddHere';
import {
  added,
  changed,
  coverable,
  covering,
  documentOf,
  draftOf,
  dropOn,
  fieldId,
  isOnPhotos,
  type ItemsOf,
  itemsOf,
  moved,
  newBlock,
  placeOf,
  plusId,
  problemsIn,
  removed,
  siteFeeds,
  type Spot,
  stepOf,
  withItems,
} from './home-draft';
import * as styles from './home-styles';
import { blockName, type HomeText } from './home-text';
import { BlockChoice, BlockForm, BlockList, HomePanel } from './HomePanel';
import { EditedHome, VisitedHome } from './HomePreview';
import { linkPlaces } from './link-places';
import * as navigation from './navigation-styles';
import { isInOpenList } from './open-list';
import { PublishVersion } from './PublishVersion';
import { SiteSize } from './SiteFrame';
import { useDraftHistory } from './use-draft-history';
import { useItemDrag } from './use-item-drag';
import { useLater } from './use-later';
import { useSiteSize } from './use-site-size';
import { useToPublish } from './use-to-publish';

const STATE = 'portada-estado';
/** The list a block is dropped in when it's over photos (use-item-drag.ts). */
const ON_PHOTOS = 'photos';
const NO_PROBLEMS: ReturnType<typeof problemsIn> = new Map();

/** The thing of a list a field is of (`cards.0` of `cards.0.link.label`), to have it open. */
const itemOf = (at: string): string | undefined => /^\w+\.\d+(?=\.|$)/u.exec(at)?.[0];
/** Which of a block's photos that is. */
const photoOf = (item: string | undefined): number | undefined => {
  const [, place] = /^photos\.(\d+)$/u.exec(item ?? '') ?? [];
  return place === undefined ? undefined : Number(place);
};

/** A field's own element: a link's target is where its page is chosen or, another site's, its address. */
const fieldOf = (at: string): HTMLElement | null => {
  const isTarget = at.endsWith('.target');
  const id = fieldId(isTarget ? at.slice(0, -'.target'.length) : at);
  return isTarget
    ? (document.querySelector<HTMLElement>(`#${id}-url`) ??
        document.querySelector<HTMLElement>(`#${id}-destino`))
    : document.querySelector<HTMLElement>(`#${id}`);
};

/**
 * Portada (content spec §3c): the site's own home page, edited where it is. A block, or its words, are pressed to change
 * them in the panel beside it; a «+» adds one there, chosen beside it; and the panel's list moves them, hides them and takes them out,
 * by dragging or with buttons, for a keyboard, a screen reader or a finger. What isn't finished, and the links the site
 * won't show yet, are marked where they are. Saving is a new version, the draft; publishing it is separate, and
 * Publicación's. What it's given goes under the page, with the panel still beside it.
 */
export const HomeEditor = ({
  start,
  feeds,
  around,
  now,
  savedState,
  publish,
  text,
  siteText,
  children,
}: PropsWithChildren<{
  /** The latest version. */
  start: SiteHome;
  feeds: readonly Feed[];
  around: SiteAround;
  /** The moment the page was drawn: an event is to come, or not. */
  now: string;
  /** What the site shows, for when nothing is unsaved. */
  savedState: string;
  /** For Publicación: the version to publish, or none when the site shows the latest. */
  publish: { label: string; revisionId: string | undefined } | undefined;
  text: HomeText;
  siteText: NavigationText;
}>) => {
  const { draft, canUndo, change, undo } = useDraftHistory(() => draftOf(start));
  const [saved, setSaved] = useState(() => JSON.stringify(documentOf(draftOf(start))));
  const { toPublish, onSaved } = useToPublish(publish?.revisionId);
  const [selected, setSelected] = useState<string>();
  /** Where a block is about to be added; `isHere`, from a «+» of the page's, and chosen beside it. */
  const [insertAt, setInsertAt] = useState<Spot & { isHere: boolean }>();
  /** The thing of the block's list that is open. */
  const [open, setOpen] = useState<string>();
  // What isn't written yet is only wrong once a save was tried.
  const [hasTried, setTried] = useState(false);
  const [isVisitor, setVisitor] = useState(false);
  const [said, setSaid] = useState<string>();
  const { narrow, isSmall, setNarrow } = useSiteSize();
  const write = useWrite(text.errors);
  const count = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  /** What is to have the focus once it's drawn: an element of the editor's, or a field by its place. */
  const focusNext = useRef<{ selector: string } | { at: string }>(undefined);

  const document_ = documentOf(draft);
  const isDirty = JSON.stringify(document_) !== saved;
  useUnsaved(isDirty, text.leave);
  const places = linkPlaces('/', '', around.pages, useLater(around.links));
  const found = problemsIn(draft);
  const problems = hasTried ? found : NO_PROBLEMS;
  const block = draft.blocks.find(({ key }) => key === selected);
  const canAdd = draft.blocks.length < HOME_LIMITS.blocks;
  const shownFeeds = useMemo(() => siteFeeds(feeds), [feeds]);

  /** Said to a screen reader; cleared first, so the same words are said again. */
  const say = useCallback((words: string) => {
    setSaid(undefined);
    requestAnimationFrame(() => setSaid(words));
  }, []);

  useEffect(() => {
    const next = focusNext.current;
    if (next === undefined) {
      return;
    }
    focusNext.current = undefined;
    const element =
      'at' in next ? fieldOf(next.at) : root.current?.querySelector<HTMLElement>(next.selector);
    element?.focus({ preventScroll: true });
    // Within the panel: the page is left where it is.
    const box = panel.current;
    if (element && box?.contains(element) && box.scrollHeight > box.clientHeight) {
      const head = box.querySelector('[data-head]');
      if (head?.contains(element)) {
        box.scrollTop = 0;
        return;
      }
      const offset = element.getBoundingClientRect().top - box.getBoundingClientRect().top;
      // Under the panel's head, which stays; a field a third of the way down, with what is above it in sight.
      box.scrollTop +=
        offset - ('at' in next ? box.clientHeight / 3 : (head?.clientHeight ?? 0) + 16);
    }
  });

  /** Brings a block of the page into sight: above the panel, where it covers the window's foot. */
  const show = (key: string) =>
    requestAnimationFrame(() => {
      const isBeside = window.matchMedia('(min-width: 64rem)').matches;
      const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      root.current?.querySelector(`[data-block="${key}"]`)?.scrollIntoView({
        block: isBeside ? 'nearest' : 'start',
        behavior: isStill ? 'auto' : 'smooth',
      });
    });

  const select = (key: string, at?: string) => {
    setSelected(key);
    setInsertAt(undefined);
    setOpen(at === undefined ? undefined : itemOf(at));
    focusNext.current = at === undefined ? { selector: '[data-back]' } : { at };
  };
  const back = () => {
    focusNext.current = {
      selector:
        selected !== undefined
          ? `[data-pick="${selected}"]`
          : insertAt?.isHere === true
            ? `[data-plus="${plusId(insertAt)}"]`
            : '[data-new]',
    };
    setSelected(undefined);
    setInsertAt(undefined);
  };
  const insert = (spot: Spot, isHere: boolean) => {
    setSelected(undefined);
    setInsertAt({ ...spot, isHere });
    focusNext.current = { selector: '[data-kind]' };
  };
  /** A «+» of the page's: what to add opens beside it, and pressing it again closes that. */
  const insertHere = (spot: Spot) => {
    if (insertAt?.isHere === true && plusId(insertAt) === plusId(spot)) {
      back();
    } else {
      insert(spot, true);
    }
  };

  const add = (type: Parameters<typeof newBlock>[0]) => {
    const key = `nuevo-${(count.current += 1)}`;
    const next = newBlock(type, key, shownFeeds, text.start);
    change((was) => added(was, next, insertAt ?? { index: was.blocks.length, onPhotos: false }));
    select(key, type === 'text' ? 'body' : type === 'photos' ? 'photos.0.image' : 'title');
    show(key);
    say(fill(text.added, { name: text.type[type] }));
  };
  const move = (key: string, spot: Spot) => {
    const next = moved(draft, key, spot);
    const at = placeOf(next, key);
    const one = next.blocks[at];
    const wasOver = isOnPhotos(draft.blocks[placeOf(draft, key)]);
    if (one === undefined) {
      return;
    }
    change(() => next);
    show(key);
    say(
      fill(wasOver === isOnPhotos(one) ? text.moved : wasOver ? text.movedOff : text.movedOn, {
        name: blockName(one, text),
        place: String(at + 1),
        count: String(next.blocks.length),
      }),
    );
  };
  const step = (key: string, by: -1 | 1) => {
    const spot = stepOf(draft, key, by);
    if (spot !== undefined) {
      move(key, spot);
      // Onto the photos or off them it's drawn anew, in another list.
      focusNext.current = { selector: `[data-key="${key}"] [data-step="${by}"]` };
    }
  };
  const hide = (key: string, hidden: boolean) => {
    const one = draft.blocks[placeOf(draft, key)];
    if (one !== undefined) {
      change((was) => changed(was, key, 'hidden', hidden));
      say(fill(hidden ? text.hid : text.showed, { name: blockName(one, text) }));
    }
  };
  const remove = (key: string) => {
    const at = placeOf(draft, key);
    const one = draft.blocks[at];
    const neighbour = draft.blocks[at + 1] ?? draft.blocks[at - 1];
    if (one === undefined) {
      return;
    }
    change((was) => removed(was, key));
    setSelected(undefined);
    focusNext.current = { selector: `[data-pick="${neighbour?.key}"]` };
    say(fill(text.removed, { name: blockName(one, text) }));
  };
  const changeItems = (key: string, list: ItemsOf, how: Parameters<typeof withItems>[2]): void => {
    change((was) => ({
      blocks: was.blocks.map((one) => (one.key === key ? withItems(one, list, how) : one)),
    }));
    if ('add' in how) {
      const one = draft.blocks[placeOf(draft, key)];
      const at = `${list}.${one === undefined ? 0 : itemsOf(one, list).length}`;
      setOpen(at);
      focusNext.current = { selector: `[data-item="${at}"]` };
    } else if ('remove' in how) {
      setOpen(undefined);
      focusNext.current = { selector: `[data-item="${list}.${Math.max(0, how.remove - 1)}"]` };
      say(text.itemRemoved);
    } else {
      setOpen(`${list}.${how.to}`);
    }
  };

  const goBack = () => {
    // The place it was about to be added at may not be there after.
    if (insertAt !== undefined) {
      back();
    }
    undo();
    write.clear();
    say(text.undone);
  };

  const save = async () => {
    const [wrong] = found;
    if (wrong !== undefined) {
      const [key, [first]] = wrong;
      write.clear();
      setTried(true);
      setVisitor(false);
      select(key, first?.at);
      show(key);
      return;
    }
    const answer = await write.run(() => saveHome(document_), { done: text.saved });
    if (answer?.ok) {
      setTried(false);
      setSaved(JSON.stringify(document_));
      onSaved();
    }
  };

  const drag = useItemDrag({
    dropOn: (key, target, ratio) => {
      const drop = 'item' in target ? dropOn(draft, key, target.item, ratio) : undefined;
      return drop && 'item' in target
        ? {
            list: drop.onPhotos ? ON_PHOTOS : 'blocks',
            index: drop.index,
            mark: { on: target.item, side: drop.side },
          }
        : undefined;
    },
    isAcross: () => false,
    onStart: () => undefined,
    onOver: () => undefined,
    onDrop: (key, { list, index }) => {
      move(key, { index, onPhotos: list === ON_PHOTOS });
      focusNext.current = { selector: `[data-pick="${key}"]` };
    },
  });

  const onKeyDown = (event: KeyboardEvent) => {
    if (isInOpenList(event)) {
      return;
    }
    const isTyping =
      event.target instanceof HTMLTextAreaElement ||
      (event.target instanceof HTMLInputElement &&
        !['checkbox', 'radio'].includes(event.target.type));
    if (event.key === 'Escape' && (selected !== undefined || insertAt !== undefined)) {
      event.preventDefault();
      back();
    }
    if (
      (event.metaKey || event.ctrlKey) &&
      !event.shiftKey &&
      event.key === 'z' &&
      !isTyping &&
      canUndo
    ) {
      event.preventDefault();
      goBack();
    }
  };
  useEffect(() => {
    const all = root.current;
    all?.addEventListener('keydown', onKeyDown);
    return () => all?.removeEventListener('keydown', onKeyDown);
  });

  /** A press on the page is on its block, and on the words that were under it. */
  const onPress = (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target : undefined;
    const key = target?.closest<HTMLElement>('[data-block]')?.dataset.block;
    if (key !== undefined && !target?.closest('button')) {
      select(key, target?.closest<HTMLElement>('[data-at]')?.dataset.at);
    }
  };
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const drawn = page.current;
    drawn?.addEventListener('click', onPress);
    return () => drawn?.removeEventListener('click', onPress);
  });

  const shared = { draft, feeds: shownFeeds, now, around, narrow, text, siteText };
  const dragged = draft.blocks.find(({ key }) => key === drag.dragged);
  const isAddingHere = insertAt?.isHere === true;
  const isOpen = block !== undefined || (insertAt !== undefined && !isAddingHere);
  return (
    <div ref={root}>
      <div className={navigation.toolbar}>
        <SiteSize narrow={narrow} onChange={setNarrow} text={siteText} />
        <div className={ui.checkbox}>
          <input
            type="checkbox"
            id="portada-visitante"
            checked={isVisitor}
            onChange={(event) => {
              setSelected(undefined);
              setInsertAt(undefined);
              setVisitor(event.target.checked);
            }}
          />
          <label htmlFor="portada-visitante">{text.visitor}</label>
        </div>
        <div className={navigation.toolbarEnd}>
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
              of="home"
              label={publish.label}
              revisionId={isDirty ? undefined : toPublish}
              reasonId={STATE}
              text={text}
            />
          )}
        </div>
        <p id={STATE} className={navigation.state}>
          {isDirty ? text.unsaved : savedState}
        </p>
      </div>
      <FormError message={hasTried && found.size > 0 ? text.incomplete : write.error} />
      <p role="status" className={ui.srOnly}>
        {said}
      </p>

      <div
        className={styles.work}
        data-visitor={isVisitor || undefined}
        data-open={isOpen || (isAddingHere && isSmall) || undefined}
      >
        {isVisitor ? null : (
          <HomePanel
            ref={panel}
            title={
              block === undefined ? (isOpen ? text.adding : text.blocks) : text.type[block.type]
            }
            isOpen={isOpen}
            text={text}
            onBack={back}
          >
            {block !== undefined ? (
              <BlockForm
                key={block.key}
                form={{
                  block,
                  problems: problems.get(block.key) ?? [],
                  pages: around.pages,
                  places,
                  library: around.library,
                  text,
                  open,
                  onOpen: setOpen,
                  onChange: (at, value, isTyped = false) =>
                    change(
                      (was) => changed(was, block.key, at, value),
                      isTyped ? `${at} ${block.key}` : undefined,
                    ),
                  onItems: (list, how) => changeItems(block.key, list, how),
                }}
                feeds={feeds}
                cover={{
                  blocks: coverable(draft, block.key),
                  onCover: (ends) => change((was) => covering(was, block.key, ends)),
                }}
                onHide={(hidden) => hide(block.key, hidden)}
                onRemove={() => remove(block.key)}
              />
            ) : insertAt !== undefined && !isAddingHere ? (
              <BlockChoice hasPhotos={insertAt.onPhotos} text={text} onChoose={add} />
            ) : (
              <BlockList
                draft={draft}
                problems={problems}
                drag={{
                  start: drag.start,
                  dragged: drag.dragged,
                  markOf: (key) => (drag.drop?.mark.on === key ? drag.drop.mark.side : undefined),
                }}
                canAdd={canAdd}
                text={text}
                onSelect={(key) => {
                  select(key);
                  show(key);
                }}
                onStep={step}
                onHide={hide}
                onAdd={() => insert({ index: draft.blocks.length, onPhotos: false }, false)}
              />
            )}
          </HomePanel>
        )}
        <div ref={page} className={styles.page}>
          {isVisitor ? (
            <VisitedHome {...shared} />
          ) : (
            <EditedHome
              {...shared}
              selected={selected}
              photo={photoOf(open)}
              insertAt={insertAt}
              canAdd={canAdd}
              onSelect={select}
              onInsert={insertHere}
            />
          )}
          {insertAt !== undefined && isAddingHere ? (
            <AddHere
              spot={insertAt}
              sheet={isSmall}
              text={text}
              siteText={siteText}
              onChoose={add}
              onClose={back}
              onLeave={() => setInsertAt(undefined)}
            />
          ) : null}
        </div>
        <div className={styles.below}>{children}</div>
      </div>
      {dragged === undefined ? null : (
        <div ref={drag.ghost} className={navigation.ghost} aria-hidden="true">
          {blockName(dragged, text)}
        </div>
      )}
    </div>
  );
};

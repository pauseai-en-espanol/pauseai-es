'use client';

import { NAVIGATION_LIMITS, type NavigationProblem } from '@backoffice/domain/navigation';
import { type PropsWithChildren, type Ref, useEffect, useRef } from 'react';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { GroupDraft, IconDraft, LinkDraft, List, PageOption, Place } from './navigation-draft';
import type { Drawings } from './SiteFrame';

import { IconPicker } from './IconPicker';
import { LinkTarget } from './LinkTarget';
import * as styles from './navigation-styles';
import {
  isInMenuGroup,
  kindOf,
  nameOf,
  type NavigationText,
  problemTexts,
} from './navigation-text';

type Part = Partial<LinkDraft> | Partial<GroupDraft> | Partial<IconDraft>;

const ID = 'panel';

/** The box of a panel: beside what it is about, closed with its button or Escape. It takes the focus as it opens. */
export const Panel = ({
  ref,
  name,
  title,
  sheet,
  wide = false,
  describedById,
  text,
  onClose,
  children,
}: PropsWithChildren<{
  ref: Ref<HTMLDivElement>;
  name: string;
  title: string;
  sheet: boolean;
  wide?: boolean;
  describedById?: string | undefined;
  text: NavigationText;
  onClose: () => void;
}>) => (
  <div
    ref={ref}
    role="dialog"
    aria-label={name}
    aria-describedby={describedById}
    tabIndex={-1}
    data-sheet={sheet || undefined}
    data-wide={wide || undefined}
    className={styles.panel}
  >
    <div className={styles.panelHead}>
      <h3>{title}</h3>
      <button type="button" className={styles.close} aria-label={text.close} onClick={onClose}>
        <span aria-hidden="true">×</span>
      </button>
    </div>
    {children}
  </div>
);

/**
 * All there is to say of one thing of the menu's or the footer's (content spec §3b): its name, where it leads, what is
 * there, whether it stands out, and its icon; and moving it, to its sides or to another list, without dragging it.
 */
export const NavigationPanel = ({
  ref,
  place,
  problems,
  isHidden,
  isNew,
  isAcross,
  sheet,
  pages,
  lists,
  text,
  onChange,
  onMove,
  onAddLink,
  onDrawing,
  onRemove,
  onClose,
}: {
  ref: Ref<HTMLDivElement>;
  place: Place;
  problems: readonly NavigationProblem['kind'][];
  /** The site won't show it as it is. */
  isHidden: boolean;
  /** Just added: the name is what comes first. */
  isNew: boolean;
  isAcross: boolean;
  sheet: boolean;
  pages: readonly PageOption[];
  /** The lists it may be in, its own among them. */
  lists: readonly { list: List; name: string }[];
  text: NavigationText;
  /** `field`, what is being typed in: its letters are undone together. */
  onChange: (part: Part, field?: string) => void;
  onMove: (list: List, index: number) => void;
  onAddLink: (() => void) | undefined;
  onDrawing: (drawings: Drawings) => void;
  onRemove: () => void;
  onClose: () => void;
}) => {
  const { item, list, index, count } = place;
  const label = useRef<HTMLInputElement>(null);
  const isFirst = useRef(true);
  useEffect(() => {
    if (isFirst.current && isNew) {
      label.current?.focus();
    }
    isFirst.current = false;
  });
  const kind = kindOf(place);
  const lines = problemTexts(item, problems, text);
  const wrong = (one: NavigationProblem['kind']) => problems.includes(one);
  const name = nameOf(item, text);

  /** A link's page or address; choosing a page names the link after it, unless it has a name of its own. */
  const changeTarget = (link: LinkDraft, change: { target?: string; url?: string }) => {
    if (change.target === undefined) {
      onChange(change, 'url');
      return;
    }
    const titleOf = (id: string) => pages.find((page) => page.id === id)?.title;
    const isUnnamed = link.label.trim() === '' || link.label === titleOf(link.target);
    const title = titleOf(change.target);
    onChange({ ...change, ...(isUnnamed && title !== undefined ? { label: title } : {}) });
  };

  const arrows = isAcross ? ['←', '→'] : ['↑', '↓'];
  return (
    <Panel
      ref={ref}
      name={fill(text.panelOf, { kind: text.kind[kind], name })}
      title={text.kind[kind]}
      sheet={sheet}
      wide={item.kind === 'icon'}
      describedById={lines.length > 0 || isHidden ? `${ID}-falta` : undefined}
      text={text}
      onClose={onClose}
    >
      <div id={`${ID}-falta`} role="status">
        {lines.map((line) => (
          <p key={line} className={styles.panelProblem}>
            <span aria-hidden="true">⚠ </span>
            {line}
          </p>
        ))}
        {isHidden ? (
          <p className={ui.hint}>{item.kind === 'group' ? text.hidden.group : text.hidden.link}</p>
        ) : null}
      </div>
      {item.kind === 'icon' ? (
        <IconPicker
          id={ID}
          icon={item.icon}
          text={text.icons}
          onPick={(one) => {
            onDrawing({ [one.icon]: one.drawing });
            // A brand's name is where its icon leads; a drawing's («Sobre») isn't.
            const isUnnamed = item.label.trim() === '';
            onChange(
              {
                icon: one.icon,
                ...(isUnnamed && one.style === 'brands' ? { label: one.name } : {}),
              },
              'icono',
            );
          }}
        />
      ) : null}
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${ID}-nombre`}>
          {text.label}
        </label>
        <input
          ref={label}
          id={`${ID}-nombre`}
          className={ui.input}
          value={item.label}
          onChange={(event) => onChange({ label: event.target.value }, 'nombre')}
          maxLength={NAVIGATION_LIMITS.label}
          autoComplete="off"
          aria-invalid={wrong('label')}
          aria-describedby={describedBy(
            item.kind === 'icon' && `${ID}-nombre-pista`,
            wrong('label') && `${ID}-falta`,
          )}
        />
        {item.kind === 'icon' ? (
          <span id={`${ID}-nombre-pista`} className={ui.hint}>
            {text.labelIconHint}
          </span>
        ) : null}
      </div>
      {item.kind === 'link' ? (
        <LinkTarget
          id={ID}
          target={item.target}
          url={item.url}
          pages={pages}
          invalid={wrong('target')}
          errorId={wrong('target') ? `${ID}-falta` : undefined}
          text={text.linkTarget}
          onChange={(change) => changeTarget(item, change)}
        />
      ) : null}
      {item.kind === 'link' && isInMenuGroup(place) ? (
        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${ID}-texto`}>
            {text.text}
          </label>
          <input
            id={`${ID}-texto`}
            className={ui.input}
            value={item.text}
            onChange={(event) => onChange({ text: event.target.value }, 'texto')}
            maxLength={NAVIGATION_LIMITS.text}
            autoComplete="off"
            aria-describedby={`${ID}-texto-pista`}
          />
          <span id={`${ID}-texto-pista`} className={ui.hint}>
            {text.textHint}
          </span>
        </div>
      ) : null}
      {item.kind === 'icon' ? (
        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${ID}-url`}>
            {text.linkTarget.url}
          </label>
          <input
            id={`${ID}-url`}
            className={ui.input}
            value={item.url}
            onChange={(event) => onChange({ url: event.target.value }, 'url')}
            maxLength={NAVIGATION_LIMITS.url}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={wrong('target')}
            aria-describedby={describedBy(`${ID}-url-pista`, wrong('target') && `${ID}-falta`)}
          />
          <span id={`${ID}-url-pista`} className={ui.hint}>
            {text.urlIconHint}
          </span>
        </div>
      ) : null}
      {kind === 'link' || kind === 'group' ? (
        <div className={ui.checkbox}>
          <input
            type="checkbox"
            id={`${ID}-destacado`}
            checked={item.kind !== 'icon' && item.highlighted}
            onChange={(event) => onChange({ highlighted: event.target.checked })}
            aria-describedby={`${ID}-destacado-pista`}
          />
          <label htmlFor={`${ID}-destacado`} className={ui.label}>
            {text.highlighted}
          </label>
          <span id={`${ID}-destacado-pista`} className={ui.checkboxHelp}>
            {text.highlightedHint}
          </span>
        </div>
      ) : null}
      {lists.length > 1 ? (
        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${ID}-lista`}>
            {text.within}
          </label>
          <select
            id={`${ID}-lista`}
            className={ui.input}
            value={list}
            onChange={(event) => onMove(event.target.value, Infinity)}
          >
            {lists.map((one) => (
              <option key={one.list} value={one.list}>
                {one.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {onAddLink ? (
        <div>
          <button
            type="button"
            className={ui.secondaryButton}
            aria-label={fill(text.add.linkTo, { name })}
            onClick={onAddLink}
          >
            {text.add.shortLink}
          </button>
        </div>
      ) : null}
      <div className={styles.panelActions}>
        <button
          type="button"
          className={ui.secondaryButton}
          aria-label={text.before}
          title={text.before}
          aria-disabled={index === 0}
          onClick={() => index > 0 && onMove(list, index - 1)}
        >
          <span aria-hidden="true">{arrows[0]}</span>
        </button>
        <button
          type="button"
          className={ui.secondaryButton}
          aria-label={text.after}
          title={text.after}
          aria-disabled={index === count - 1}
          onClick={() => index < count - 1 && onMove(list, index + 2)}
        >
          <span aria-hidden="true">{arrows[1]}</span>
        </button>
        <button type="button" className={ui.secondaryButton} onClick={onRemove}>
          {text.remove}
        </button>
      </div>
    </Panel>
  );
};

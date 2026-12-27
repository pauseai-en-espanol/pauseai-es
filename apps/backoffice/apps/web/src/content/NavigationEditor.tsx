'use client';

import {
  type Channel,
  CHANNELS,
  navigationProblems,
  type SiteNavigation,
} from '@backoffice/domain/navigation';
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import { useAnnounce } from '@/ui/announce';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import { saveNavigation } from './actions';
import { LinkTarget } from './LinkTarget';
import {
  type ChannelDraft,
  documentOf,
  draftOf,
  type EntryDraft,
  type GroupDraft,
  type LinkDraft,
  moved,
  type NavigationDraft,
  navigationWarnings,
  type PageOption,
} from './navigation-draft';
import {
  navigationProblemText,
  type NavigationText,
  navigationWarningText,
} from './navigation-text';
import { NavigationPreview } from './NavigationPreview';
import * as styles from './styles';

const PROBLEMS = 'menu-problemas';

/**
 * Menú y pie (content spec §3b): the menu, the footer and the channels in one form, each list's things added, removed
 * and moved with buttons, so a keyboard and a screen reader do all a pointer does, and said as they happen. Beside it,
 * what the site would show and what to look at before publishing. Saving is a new version, the draft; publishing is
 * separate.
 */
export const NavigationEditor = ({
  start,
  pages,
  text,
}: {
  /** The draft, or what the site shows while there's none. */
  start: SiteNavigation;
  pages: readonly PageOption[];
  text: NavigationText;
}) => {
  const [draft, setDraft] = useState(() => draftOf(start));
  // Problems are said once a save was tried, so a link just added isn't wrong before it's written.
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(() => JSON.stringify(documentOf(draftOf(start))));
  const write = useWrite(text.errors);
  const announce = useAnnounce();
  const count = useRef(0);
  const focusNext = useRef<string>(undefined);

  // A thing just added, moved or removed: the focus goes with it, wherever the list put it.
  useEffect(() => {
    if (focusNext.current !== undefined) {
      window.document.getElementById(focusNext.current)?.focus();
      focusNext.current = undefined;
    }
  });

  const document = documentOf(draft);
  const problems = navigationProblems(document);
  const shown = tried ? problems : [];
  const wrong = (at: string, kind: 'label' | 'target') =>
    shown.some((problem) => problem.at === at && problem.kind === kind);
  const warnings = navigationWarnings(document, pages);
  const change = (part: Partial<NavigationDraft>) => setDraft((now) => ({ ...now, ...part }));

  const newKey = (focus: 'nombre' | 'red'): string => {
    const key = `nuevo-${(count.current += 1)}`;
    focusNext.current = `${key}-${focus}`;
    return key;
  };
  const newLink = (): LinkDraft => ({ key: newKey('nombre'), label: '', target: '', url: '' });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true);
    if (problems.length > 0) {
      write.clear();
      // Already on the page after a second try, or drawn by the first one.
      focusNext.current = PROBLEMS;
      window.document.getElementById(PROBLEMS)?.focus();
      return;
    }
    const answer = await write.run(() => saveNavigation(document), { done: text.saved });
    if (answer?.ok) {
      setTried(false);
      setSaved(JSON.stringify(document));
    }
  };

  /** A list's things in order, each with its buttons; `render` draws the fields of one. */
  const list = <T extends { key: string }>({
    items,
    nameOf,
    onChange,
    after,
    render,
  }: {
    items: readonly T[];
    nameOf: (item: T) => string;
    onChange: (items: T[]) => void;
    /** The id of what takes the focus once the last thing is removed: the button that adds one. */
    after: string;
    render: (item: T, index: number, set: (part: Partial<T>) => void) => ReactNode;
  }) =>
    items.length === 0 ? null : (
      <ol className={styles.editList}>
        {items.map((item, index) => {
          const name = nameOf(item).trim() || text.unnamed;
          const set = (part: Partial<T>) =>
            onChange(items.map((one) => (one.key === item.key ? { ...one, ...part } : one)));
          const move = (by: -1 | 1) => {
            if (index + by < 0 || index + by >= items.length) {
              return;
            }
            focusNext.current = `${item.key}-${by === -1 ? 'subir' : 'bajar'}`;
            onChange(moved(items, index, by));
            announce(
              fill(text.movedTo, {
                name,
                place: String(index + by + 1),
                count: String(items.length),
              }),
            );
          };
          const remove = () => {
            const neighbour = items[index + 1] ?? items[index - 1];
            focusNext.current = neighbour ? `${neighbour.key}-quitar` : after;
            onChange(items.filter((one) => one.key !== item.key));
            announce(fill(text.removed, { name }));
          };
          return (
            <li key={item.key} className={styles.editItem}>
              {render(item, index, set)}
              <div className={ui.rowActions}>
                <button
                  type="button"
                  id={`${item.key}-subir`}
                  className={ui.textButton}
                  aria-label={fill(text.upLabel, { name })}
                  aria-disabled={index === 0}
                  onClick={() => move(-1)}
                >
                  {text.up}
                </button>
                <button
                  type="button"
                  id={`${item.key}-bajar`}
                  className={ui.textButton}
                  aria-label={fill(text.downLabel, { name })}
                  aria-disabled={index === items.length - 1}
                  onClick={() => move(1)}
                >
                  {text.down}
                </button>
                <button
                  type="button"
                  id={`${item.key}-quitar`}
                  className={ui.textButton}
                  aria-label={fill(text.removeLabel, { name })}
                  onClick={remove}
                >
                  {text.remove}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    );

  const labelField = (key: string, label: string, at: string, set: (label: string) => void) => (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={`${key}-nombre`}>
        {text.label}
      </label>
      <input
        id={`${key}-nombre`}
        className={ui.input}
        value={label}
        onChange={(event) => set(event.target.value)}
        maxLength={60}
        aria-invalid={wrong(at, 'label')}
        aria-describedby={describedBy(wrong(at, 'label') && PROBLEMS)}
      />
    </div>
  );

  const linkFields = (link: LinkDraft, at: string, set: (part: Partial<LinkDraft>) => void) => (
    <div className={styles.editFields}>
      {labelField(link.key, link.label, at, (label) => set({ label }))}
      <LinkTarget
        id={link.key}
        target={link.target}
        url={link.url}
        pages={pages}
        invalid={wrong(at, 'target')}
        errorId={wrong(at, 'target') ? PROBLEMS : undefined}
        text={text}
        onChange={set}
      />
    </div>
  );

  /** A group's name and its links: a menu's group, or a column of the footer. */
  const groupFields = (
    group: GroupDraft,
    at: string,
    title: string,
    set: (part: Partial<GroupDraft>) => void,
  ) => (
    <fieldset className={ui.fieldset}>
      <legend>{title}</legend>
      {labelField(group.key, group.label, at, (label) => set({ label }))}
      {list<LinkDraft>({
        items: group.links,
        nameOf: (link) => link.label,
        onChange: (links) => set({ links }),
        after: `${group.key}-enlace`,
        render: (link, index, setLink) => linkFields(link, `${at}.links.${index}`, setLink),
      })}
      <div>
        <button
          type="button"
          id={`${group.key}-enlace`}
          className={ui.secondaryButton}
          aria-label={fill(text.addLinkTo, { name: group.label.trim() || text.unnamed })}
          onClick={() => set({ links: [...group.links, newLink()] })}
        >
          {text.addLink}
        </button>
      </div>
    </fieldset>
  );

  const freeChannel = CHANNELS.find(
    (channel) => !draft.channels.some((one) => one.channel === channel),
  );

  return (
    <form method="post" className={styles.editorLayout} onSubmit={submit} noValidate>
      <div className={ui.form}>
        <section aria-labelledby="menu-entradas" className={ui.disclosure}>
          <h3 id="menu-entradas" className={ui.h3}>
            {text.menu}
          </h3>
          <p className={ui.hint}>{text.menuHint}</p>
          {list<EntryDraft>({
            items: draft.menu,
            nameOf: (entry) => entry.label,
            onChange: (menu) => change({ menu }),
            after: 'menu-anadir',
            render: (entry, index, set) =>
              entry.kind === 'group'
                ? groupFields(entry, `menu.${index}`, text.group, set)
                : linkFields(entry, `menu.${index}`, set),
          })}
          <div className={ui.rowActions}>
            <button
              type="button"
              id="menu-anadir"
              className={ui.secondaryButton}
              onClick={() => change({ menu: [...draft.menu, { kind: 'link', ...newLink() }] })}
            >
              {text.addLink}
            </button>
            <button
              type="button"
              className={ui.secondaryButton}
              onClick={() =>
                change({
                  menu: [
                    ...draft.menu,
                    { kind: 'group', key: newKey('nombre'), label: '', links: [] },
                  ],
                })
              }
            >
              {text.addGroup}
            </button>
          </div>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="menu-naranja">
              {text.highlighted}
            </label>
            <select
              id="menu-naranja"
              className={ui.input}
              value={
                draft.menu.some((entry) => entry.key === draft.highlighted) ? draft.highlighted : ''
              }
              onChange={(event) => change({ highlighted: event.target.value })}
              aria-describedby="menu-naranja-pista"
            >
              <option value="">{text.highlightedNone}</option>
              {draft.menu.map((entry) => (
                <option key={entry.key} value={entry.key}>
                  {entry.label.trim() || text.unnamed}
                </option>
              ))}
            </select>
            <span id="menu-naranja-pista" className={ui.hint}>
              {text.highlightedHint}
            </span>
          </div>
        </section>

        <section aria-labelledby="menu-pie" className={ui.disclosure}>
          <h3 id="menu-pie" className={ui.h3}>
            {text.footer}
          </h3>
          {draft.button === null ? (
            <div>
              <button
                type="button"
                id="pie-boton"
                className={ui.secondaryButton}
                onClick={() => change({ button: newLink() })}
              >
                {text.addButton}
              </button>
            </div>
          ) : (
            <fieldset className={`${ui.fieldset} ${styles.editItem}`}>
              <legend>{text.button}</legend>
              {linkFields(draft.button, 'footer.button', (part) =>
                change({ button: draft.button && { ...draft.button, ...part } }),
              )}
              <div>
                <button
                  type="button"
                  className={ui.textButton}
                  aria-label={fill(text.removeLabel, { name: text.button })}
                  onClick={() => {
                    focusNext.current = 'pie-boton';
                    change({ button: null });
                    announce(fill(text.removed, { name: text.button }));
                  }}
                >
                  {text.remove}
                </button>
              </div>
            </fieldset>
          )}
          {list<GroupDraft>({
            items: draft.columns,
            nameOf: (column) => column.label,
            onChange: (columns) => change({ columns }),
            after: 'pie-columna',
            render: (column, index, set) =>
              groupFields(column, `footer.columns.${index}`, text.column, set),
          })}
          <div>
            <button
              type="button"
              id="pie-columna"
              className={ui.secondaryButton}
              onClick={() =>
                change({
                  columns: [...draft.columns, { key: newKey('nombre'), label: '', links: [] }],
                })
              }
            >
              {text.addColumn}
            </button>
          </div>
        </section>

        <section aria-labelledby="menu-redes" className={ui.disclosure}>
          <h3 id="menu-redes" className={ui.h3}>
            {text.channels}
          </h3>
          <p className={ui.hint}>{text.channelsHint}</p>
          {list<ChannelDraft>({
            items: draft.channels,
            nameOf: ({ channel }) => text.channelNames[channel] ?? channel,
            onChange: (channels) => change({ channels }),
            after: 'redes-anadir',
            render: (item, index, set) => (
              <div className={styles.editFields}>
                <div className={ui.field}>
                  <label className={ui.label} htmlFor={`${item.key}-red`}>
                    {text.channel}
                  </label>
                  <select
                    id={`${item.key}-red`}
                    className={ui.input}
                    value={item.channel}
                    onChange={(event) => set({ channel: event.target.value as Channel })}
                  >
                    {CHANNELS.map((channel) => (
                      <option key={channel} value={channel}>
                        {text.channelNames[channel]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={ui.field}>
                  <label className={ui.label} htmlFor={`${item.key}-url`}>
                    {text.url}
                  </label>
                  <input
                    id={`${item.key}-url`}
                    className={ui.input}
                    value={item.url}
                    onChange={(event) => set({ url: event.target.value })}
                    maxLength={500}
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-invalid={wrong(`channels.${index}`, 'target')}
                    aria-describedby={describedBy(wrong(`channels.${index}`, 'target') && PROBLEMS)}
                  />
                </div>
              </div>
            ),
          })}
          {freeChannel ? (
            <div>
              <button
                type="button"
                id="redes-anadir"
                className={ui.secondaryButton}
                onClick={() =>
                  change({
                    channels: [
                      ...draft.channels,
                      { key: newKey('red'), channel: freeChannel, url: '' },
                    ],
                  })
                }
              >
                {text.addChannel}
              </button>
            </div>
          ) : null}
        </section>
      </div>

      <div className={styles.beside}>
        <section aria-labelledby="menu-vista-previa">
          <h3 id="menu-vista-previa" className={ui.h3}>
            {text.preview}
          </h3>
          <p className={ui.hint}>{text.previewHint}</p>
          <NavigationPreview document={document} pages={pages} text={text} />
        </section>
        {warnings.length > 0 ? (
          <div className={ui.notice}>
            <p className={ui.label}>{text.warnings}</p>
            <ul className={styles.problems}>
              {warnings.map((warning, index) => (
                <li key={index}>{navigationWarningText(warning, text)}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {shown.length > 0 ? (
          <div
            id={PROBLEMS}
            tabIndex={-1}
            role="group"
            aria-label={text.problems}
            className={ui.alert}
          >
            <p className={ui.label}>{text.problems}</p>
            <ul className={styles.problems}>
              {shown.map((problem) => (
                <li key={`${problem.at}-${problem.kind}`}>
                  {navigationProblemText(problem, document, text)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <FormError message={write.error} />
        <div className={ui.rowActions}>
          <button type="submit" className={ui.button} aria-disabled={write.pending}>
            {text.save}
          </button>
          {JSON.stringify(document) === saved ? null : <p className={ui.hint}>{text.unsaved}</p>}
        </div>
      </div>
    </form>
  );
};

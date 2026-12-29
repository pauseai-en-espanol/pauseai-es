'use client';

import type { HomeProblem } from '@backoffice/domain/home';

import { imageIdOf } from '@backoffice/domain/images';
import { cx } from '@styled-system/css';
import { type PropsWithChildren, useId, useRef, useState } from 'react';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { LinkPlaces } from './link-places';
import type { PageOption } from './navigation-draft';
import type { ImageLibrary } from './types';

import { FormatBar } from './FormatBar';
import {
  type BlockDraft,
  fieldId,
  type ItemsOf,
  itemsOf,
  type LinkDraft,
  linkState,
  roomFor,
  textAt,
  valueAt,
} from './home-draft';
import * as styles from './home-styles';
import { type HomeText, itemName } from './home-text';
import { WhoseItIs } from './ImageCredit';
import { ImagePicker } from './ImagePicker';
import * as images from './images-styles';
import { thumbnailUrl } from './library';
import { LinkTarget } from './LinkTarget';
import * as navigation from './navigation-styles';

/** What every field of a block's form needs: it finds its value, and what's wrong with it, by its place in the block. */
export interface Form {
  block: BlockDraft;
  problems: readonly HomeProblem[];
  pages: readonly PageOption[];
  /** Where a link within a text may lead. */
  places: LinkPlaces;
  library: ImageLibrary;
  text: HomeText;
  /** The list's thing that is open, `cards.0`. */
  open: string | undefined;
  onOpen: (at: string | undefined) => void;
  /** `isTyped`: its letters are undone together. */
  onChange: (at: string, value: unknown, isTyped?: boolean) => void;
  onItems: (
    list: ItemsOf,
    change: { add: true } | { remove: number } | { move: number; to: number },
  ) => void;
}
interface Field {
  form: Form;
  /** Its place in the block, as `homeProblems` names it. */
  at: string;
  label: string;
}

const problemOf = ({ problems, text }: Form, at: string): string | undefined => {
  const found = problems.find((problem) => problem.at === at);
  return found && text.problem[found.kind];
};

const Problem = ({ id, children }: PropsWithChildren<{ id: string }>) =>
  children ? (
    <span id={id} className={styles.problem}>
      <span aria-hidden="true">⚠ </span>
      {children}
    </span>
  ) : null;

export const TextField = ({
  form,
  at,
  label,
  hint,
  most,
  rows,
  isTall = false,
  isMarkdown = false,
  type = 'text',
}: Field & {
  hint?: string;
  most: number;
  /** Several lines of text. */
  rows?: number;
  isTall?: boolean;
  /** Whether it's a page's text, with its buttons over it. */
  isMarkdown?: boolean;
  type?: 'text' | 'url';
}) => {
  const id = fieldId(at);
  const area = useRef<HTMLTextAreaElement>(null);
  const problem = problemOf(form, at);
  const shared = {
    id,
    value: textAt(form.block, at),
    onChange: (event: { target: { value: string } }) => form.onChange(at, event.target.value, true),
    maxLength: most,
    'aria-invalid': problem !== undefined,
    'aria-describedby': describedBy(
      hint !== undefined && `${id}-pista`,
      problem !== undefined && `${id}-falta`,
    ),
  };
  return (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={id}>
        {label}
      </label>
      {isMarkdown ? (
        <FormatBar
          of={label}
          field={area}
          value={shared.value}
          onChange={(value) => form.onChange(at, value)}
          places={form.places}
          library={form.library}
          text={form.text}
        />
      ) : null}
      {rows === undefined ? (
        <input {...shared} type={type} className={ui.input} autoComplete="off" />
      ) : (
        <textarea
          {...shared}
          ref={area}
          rows={rows}
          data-tall={isTall || undefined}
          className={styles.area}
        />
      )}
      {hint === undefined ? null : (
        <span id={`${id}-pista`} className={ui.hint}>
          {hint}
        </span>
      )}
      <Problem id={`${id}-falta`}>{problem}</Problem>
    </div>
  );
};

/** A picture of the library's, which it may go without. */
export const PictureField = ({
  form,
  at,
  label,
  hint,
  isPhoto = false,
}: Field & {
  hint: string;
  /** Seen whole here, not as a portrait, and never missing: what goes without it is taken out instead. */
  isPhoto?: boolean;
}) => {
  const { library, text } = form;
  const [isOpen, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const id = fieldId(at);
  const named = textAt(form.block, at);
  const image = library.images.find((one) => one.id === imageIdOf(named));
  const problem = problemOf(form, at);
  if (!library.on && named === '') {
    return null;
  }
  return (
    <div
      role="group"
      aria-labelledby={`${id}-nombre`}
      aria-describedby={`${id}-pista`}
      className={ui.field}
    >
      <span id={`${id}-nombre`} className={ui.label}>
        {label}
      </span>
      {image ? (
        <div className={cx(images.frame, !isPhoto && images.portrait)}>
          {/* oxlint-disable-next-line next/no-img-element -- small, and only for who is signed in */}
          <img src={thumbnailUrl(image)} alt={image.alt || text.images.isDecorative} />
        </div>
      ) : null}
      <div className={styles.row}>
        <button
          ref={opener}
          id={id}
          type="button"
          className={ui.secondaryButton}
          aria-describedby={describedBy(problem !== undefined && `${id}-falta`)}
          onClick={() => setOpen(true)}
        >
          {named === '' ? text.images.choose : text.images.change}
        </button>
        {named === '' || isPhoto ? null : (
          <button
            type="button"
            className={ui.secondaryButton}
            onClick={() => {
              form.onChange(at, undefined);
              opener.current?.focus();
            }}
          >
            {text.images.takeOut}
          </button>
        )}
      </div>
      <span id={`${id}-pista`} className={ui.hint}>
        {hint}
      </span>
      {image ? <WhoseItIs credit={image.credit} isElsewhere text={text.images} /> : null}
      <Problem id={`${id}-falta`}>{problem}</Problem>
      {isOpen ? (
        <ImagePicker
          library={library}
          isForText={false}
          text={text.images}
          onPick={({ image: picked }) => {
            form.onChange(at, `imagen:${picked.id}`);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
};

/** A link's words and where it leads; without words there's none. */
export const LinkFields = ({
  form,
  at,
  label,
  hint,
  most,
}: Field & { hint?: string; most: number }) => {
  const link = valueAt(form.block, at) as LinkDraft;
  const problem = problemOf(form, `${at}.target`);
  const id = fieldId(at);
  return (
    <>
      <TextField
        form={form}
        at={`${at}.label`}
        label={label}
        most={most}
        {...(hint === undefined ? {} : { hint })}
      />
      <div className={ui.field}>
        <LinkTarget
          id={id}
          target={link.target}
          url={link.url}
          pages={form.pages}
          invalid={problem !== undefined}
          errorId={problem === undefined ? undefined : `${id}-falta`}
          text={form.text.linkTarget}
          onChange={(change) => form.onChange(at, { ...link, ...change }, change.url !== undefined)}
        />
        <Problem id={`${id}-falta`}>{problem}</Problem>
        {linkState(link, form.pages) === 'unpublished' ? (
          <span className={ui.hint}>{form.text.linkHidden}</span>
        ) : null}
      </div>
    </>
  );
};

export const Tick = ({ form, at, label, hint }: Field & { hint?: string }) => {
  const id = fieldId(at);
  return (
    <div className={ui.checkbox}>
      <input
        type="checkbox"
        id={id}
        checked={valueAt(form.block, at) === true}
        onChange={(event) => form.onChange(at, event.target.checked)}
        aria-describedby={describedBy(hint !== undefined && `${id}-pista`)}
      />
      <label htmlFor={id}>{label}</label>
      {hint === undefined ? null : (
        <span id={`${id}-pista`} className={ui.checkboxHelp}>
          {hint}
        </span>
      )}
    </div>
  );
};

/** How far along, from 0 to 100: with the arrows too. */
export const Slider = ({ form, at, label }: Field) => {
  const id = fieldId(at);
  return (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={id}>
        {label}
      </label>
      <input
        type="range"
        id={id}
        min={0}
        max={100}
        step={5}
        value={Number(valueAt(form.block, at))}
        onChange={(event) => form.onChange(at, Number(event.target.value), true)}
      />
    </div>
  );
};

/** One of two or three. */
export const Choice = <V extends string>({
  label,
  value,
  options,
  hint,
  onChange,
}: {
  label: string;
  value: V;
  options: readonly { value: V; label: string }[];
  hint?: string;
  onChange: (value: V) => void;
}) => {
  const id = useId();
  return (
    <fieldset className={ui.fieldset} aria-describedby={describedBy(hint !== undefined && id)}>
      <legend>{label}</legend>
      <div className={cx(navigation.segments, navigation.segmentsSmall)}>
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              className={ui.srOnly}
              name={`${id}-uno`}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      {hint === undefined ? null : (
        <p id={id} className={ui.hint}>
          {hint}
        </p>
      )}
    </fieldset>
  );
};

/** A number, one more or one less. */
export const Stepper = ({
  form,
  at,
  label,
  least = 1,
  most,
  hint,
}: Field & { least?: number; most: number; hint?: string }) => {
  const id = fieldId(at);
  const value = Number(valueAt(form.block, at));
  const step = (by: -1 | 1, name: string, sign: string) => {
    const next = value + by;
    const isOver = next < least || next > most;
    return (
      <button
        type="button"
        aria-label={`${name}: ${label}`}
        aria-disabled={isOver}
        onClick={() => !isOver && form.onChange(at, next)}
      >
        <span aria-hidden="true">{sign}</span>
      </button>
    );
  };
  return (
    <div
      role="group"
      aria-labelledby={`${id}-nombre`}
      aria-describedby={describedBy(hint !== undefined && `${id}-pista`)}
      className={ui.field}
    >
      <span id={`${id}-nombre`} className={ui.label}>
        {label}
      </span>
      <div className={styles.stepper}>
        {step(-1, form.text.field.fewer, '−')}
        <output id={id}>{value}</output>
        {step(1, form.text.field.more, '+')}
      </div>
      {hint === undefined ? null : (
        <span id={`${id}-pista`} className={ui.hint}>
          {hint}
        </span>
      )}
    </div>
  );
};

/** A block's things, one under another, each folded under its name: opened to change it, move it or take it out. */
export const Items = ({
  form,
  list,
  nameAt,
  nameOf = (thing) => itemName(textAt(thing, nameAt ?? ''), list, form.text),
  children,
}: {
  form: Form;
  list: ItemsOf;
  /** The field that names each. */
  nameAt?: string;
  /** What each is called, when no field of its own says it. */
  nameOf?: (thing: unknown) => string;
  /** Each one's fields, by its place. */
  children: (at: string) => React.ReactNode;
}) => {
  const { block, text, open } = form;
  const things = itemsOf(block, list);
  const problem = problemOf(form, list);
  const titleId = fieldId(list);
  return (
    <section aria-labelledby={titleId} className={ui.field}>
      <h3 id={titleId} className={ui.label}>
        {text.items[list].title}
      </h3>
      <ul className={styles.items}>
        {things.map((thing, index) => {
          const at = `${list}.${index}`;
          const id = fieldId(at);
          const isOpen = open === at;
          const name = nameOf(thing);
          const isWrong = form.problems.some((one) => one.at.startsWith(`${at}.`));
          const arrow = (to: number, words: string, sign: string) => {
            const isOver = to < 0 || to >= things.length;
            return (
              <button
                type="button"
                className={ui.secondaryButton}
                aria-label={fill(words, { name })}
                aria-disabled={isOver}
                onClick={() => !isOver && form.onItems(list, { move: index, to })}
              >
                <span aria-hidden="true">{sign}</span>
              </button>
            );
          };
          return (
            <li key={index} className={styles.itemBox}>
              <button
                type="button"
                className={styles.itemHead}
                aria-expanded={isOpen}
                aria-controls={id}
                data-item={at}
                onClick={() => form.onOpen(isOpen ? undefined : at)}
              >
                <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                <span>{name}</span>
                {isWrong ? (
                  <span className={styles.rowTag} data-problem="">
                    {text.unfinished}
                  </span>
                ) : null}
              </button>
              <div id={id} hidden={!isOpen}>
                {isOpen ? (
                  <div className={styles.itemBody}>
                    {children(at)}
                    <div className={styles.row}>
                      {arrow(index - 1, text.itemUp, '↑')}
                      {arrow(index + 1, text.itemDown, '↓')}
                      <button
                        type="button"
                        className={ui.secondaryButton}
                        aria-label={fill(text.itemRemoveNamed, { name })}
                        onClick={() => form.onItems(list, { remove: index })}
                      >
                        {text.itemRemove}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <Problem id={`${titleId}-falta`}>{problem}</Problem>
      {things.length < roomFor(list) ? (
        <div>
          <button
            type="button"
            className={ui.secondaryButton}
            onClick={() => form.onItems(list, { add: true })}
          >
            {text.items[list].add}
          </button>
        </div>
      ) : null}
    </section>
  );
};

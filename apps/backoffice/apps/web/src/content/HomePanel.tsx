'use client';

import { isCalendar } from '@backoffice/domain/feeds';
import {
  type EventsBlock,
  HOME_BLOCK_TYPES,
  HOME_LIMITS,
  HOME_LOOKS,
  homeBands,
  type HomeBlockType,
  type HomeProblem,
  type NewsBlock,
  PHOTO_SECONDS,
  type PhotosBlock,
} from '@backoffice/domain/home';
import { imageIdOf } from '@backoffice/domain/images';
import { FeedIcon } from '@pauseai-es/site-ui/Home';
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical } from 'lucide-react';
import Link from 'next/link';
import { type PointerEvent, type ReactNode, type Ref, useState } from 'react';

import { fill } from '@/fill';
import * as onboarding from '@/onboarding/styles';
import { Icon } from '@/ui/Icon';
import * as ui from '@/ui/styles';

import type { Feed } from './types';

import {
  type BlockDraft,
  fieldId,
  type HomeDraft,
  isFixed,
  isMovable,
  isOnPhotos,
  type LinkDraft,
  stepOf,
  summaryOf,
  textAt,
} from './home-draft';
import * as styles from './home-styles';
import { blockName, type HomeText } from './home-text';
import {
  Choice,
  type Form,
  Items,
  LinkFields,
  PictureField,
  Slider,
  Stepper,
  TextField,
  Tick,
} from './HomeFields';

/** The panel's box: beside the page, or along the foot of a narrow window while there is something open in it. */
export const HomePanel = ({
  ref,
  title,
  isOpen,
  text,
  onBack,
  children,
}: {
  ref: Ref<HTMLElement>;
  title: string;
  /** On a block, or on what to add: with the way back to all of them. */
  isOpen: boolean;
  text: HomeText;
  onBack: () => void;
  children: ReactNode;
}) => (
  <aside
    ref={ref}
    className={styles.panel}
    aria-label={text.blocks}
    data-open={isOpen || undefined}
  >
    <div className={styles.panelHead} data-head="">
      {isOpen ? (
        <button type="button" className={ui.secondaryButton} data-back="" onClick={onBack}>
          {text.all}
        </button>
      ) : null}
      <h2>{title}</h2>
    </div>
    {children}
  </aside>
);

/**
 * Every block, in the page's order: to choose one, and to move, hide or add them without the page's drawing. Those over
 * photos are in a list of their own under them, and a step past its ends takes a block out of it.
 */
export const BlockList = ({
  draft,
  problems,
  drag,
  canAdd,
  text,
  onSelect,
  onStep,
  onHide,
  onAdd,
}: {
  draft: HomeDraft;
  problems: ReadonlyMap<string, readonly HomeProblem[]>;
  drag: {
    start: (key: string) => (event: PointerEvent) => void;
    dragged: string | undefined;
    markOf: (key: string) => string | undefined;
  };
  canAdd: boolean;
  text: HomeText;
  onSelect: (key: string) => void;
  onStep: (key: string, by: -1 | 1) => void;
  onHide: (key: string, hidden: boolean) => void;
  onAdd: () => void;
}) => {
  const row = (block: BlockDraft) => {
    const { key, type } = block;
    const name = blockName(block, text);
    const isHidden = 'hidden' in block && block.hidden === true;
    const canMove = isMovable(draft, key);
    const arrow = (by: -1 | 1, words: string, icon: typeof ArrowUp) => {
      const isOver = stepOf(draft, key, by) === undefined;
      return (
        <button
          type="button"
          className={styles.blockAction}
          data-step={by}
          aria-label={fill(words, { name })}
          title={fill(words, { name: text.type[type] })}
          aria-disabled={isOver}
          onClick={() => !isOver && onStep(key, by)}
        >
          <Icon icon={icon} />
        </button>
      );
    };
    return (
      <div
        className={styles.blockRow}
        data-key={key}
        data-dragged={drag.dragged === key || undefined}
        data-drop={drag.markOf(key)}
      >
        {canMove ? (
          <span className={styles.grip} aria-hidden="true" onPointerDown={drag.start(key)}>
            <Icon icon={GripVertical} />
          </span>
        ) : null}
        <button
          type="button"
          className={styles.blockButton}
          data-pick={key}
          onPointerDown={canMove ? drag.start(key) : undefined}
          onClick={() => onSelect(key)}
        >
          <strong>
            {text.type[type]}
            {isHidden ? <span className={styles.rowTag}>{text.hidden}</span> : null}
            {problems.has(key) ? (
              <span className={styles.rowTag} data-problem="">
                {text.unfinished}
              </span>
            ) : null}
          </strong>
          <small>{summaryOf(block)}</small>
        </button>
        {canMove ? (
          <>
            {arrow(-1, text.up, ArrowUp)}
            {arrow(1, text.down, ArrowDown)}
          </>
        ) : null}
        {isFixed(block) ? null : (
          <button
            type="button"
            className={styles.blockAction}
            aria-label={fill(isHidden ? text.showNamed : text.hideNamed, { name })}
            title={isHidden ? text.show : text.hide}
            onClick={() => onHide(key, !isHidden)}
          >
            <Icon icon={isHidden ? EyeOff : Eye} />
          </button>
        )}
      </div>
    );
  };
  return (
    <>
      <p className={ui.hint}>{text.blocksHint}</p>
      <ol className={styles.blockList}>
        {homeBands(draft.blocks).map(({ photos, blocks }) => {
          const rows = blocks.map(({ block }) => <li key={block.key}>{row(block)}</li>);
          return photos === undefined ? (
            rows
          ) : (
            <li key={photos.block.key} className={styles.blockBand}>
              {row(photos.block)}
              {rows.length === 0 ? null : (
                <ol className={styles.blockList} aria-label={text.overPhotos}>
                  {rows}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
      {canAdd ? (
        <div>
          <button type="button" className={ui.secondaryButton} data-new="" onClick={onAdd}>
            {text.addBlock}
          </button>
        </div>
      ) : null}
    </>
  );
};

/** What to add: each kind of block, with what it is. */
export const BlockChoice = ({
  hasPhotos,
  text,
  onChoose,
}: {
  /** Among blocks that are over photos: those of others don't go there. */
  hasPhotos: boolean;
  text: HomeText;
  onChoose: (type: Exclude<HomeBlockType, 'hero'>) => void;
}) => (
  <div className={styles.choices}>
    {HOME_BLOCK_TYPES.flatMap((type) =>
      type === 'hero' || (type === 'photos' && hasPhotos)
        ? []
        : [
            <button key={type} type="button" data-kind={type} onClick={() => onChoose(type)}>
              <strong>{text.type[type]}</strong>
              <small>{text.what[type]}</small>
            </button>,
          ],
    )}
  </div>
);

/** Which feeds a block shows, among those of its kind. */
const FromFeeds = ({
  form,
  block,
  feeds,
}: {
  form: Form;
  block: EventsBlock<LinkDraft> | NewsBlock<LinkDraft>;
  feeds: readonly Feed[];
}) => {
  const { text } = form;
  const those = feeds.filter(({ kind }) => isCalendar(kind) === (block.type === 'events'));
  const problem = form.problems.find(({ at }) => at === 'feeds');
  return (
    <fieldset
      className={ui.fieldset}
      aria-describedby={problem === undefined ? undefined : `${fieldId('feeds')}-falta`}
    >
      <legend>{text.field.feeds}</legend>
      {those.length === 0 ? <p className={ui.hint}>{text.field.noFeeds}</p> : null}
      {those.map(({ id, kind, name }, index) => (
        <div key={id} className={cxFeed}>
          <input
            type="checkbox"
            id={index === 0 ? fieldId('feeds') : fieldId(`feeds.${id}`)}
            checked={block.feeds.includes(id)}
            onChange={(event) =>
              form.onChange(
                'feeds',
                event.target.checked
                  ? [...block.feeds, id]
                  : block.feeds.filter((one) => one !== id),
              )
            }
          />
          <label htmlFor={index === 0 ? fieldId('feeds') : fieldId(`feeds.${id}`)}>
            <FeedIcon kind={kind} height={20} />
            <span>
              <strong>{name}</strong>
              <small>{text.kinds[kind]}</small>
            </span>
          </label>
        </div>
      ))}
      {problem === undefined ? null : (
        <span id={`${fieldId('feeds')}-falta`} className={styles.problem}>
          <span aria-hidden="true">⚠ </span>
          {text.problem[problem.kind]}
        </span>
      )}
      <div>
        <Link href="/contenido/fuentes" className={ui.link}>
          {text.field.toFeeds}
        </Link>
      </div>
    </fieldset>
  );
};
const cxFeed = `${ui.checkbox} ${styles.feedChoice}`;

/** How a block of feeds lays out what it shows, and what it ends with. */
const Layout = ({
  form,
  block,
}: {
  form: Form;
  block: EventsBlock<LinkDraft> | NewsBlock<LinkDraft>;
}) => {
  const { field } = form.text;
  return (
    <>
      <Choice
        label={field.look}
        value={block.look}
        options={HOME_LOOKS.map((value) => ({ value, label: field.lookIs[value] }))}
        onChange={(value) => form.onChange('look', value)}
      />
      {block.look === 'list' ? null : (
        <Stepper
          form={form}
          at="columns"
          label={field.columns}
          most={HOME_LIMITS.columns}
          hint={field.columnsHint}
        />
      )}
    </>
  );
};
const End = ({ form }: { form: Form }) => {
  const { field } = form.text;
  return (
    <fieldset className={ui.fieldset}>
      <legend>{field.end}</legend>
      <Tick form={form} at="feedLinks" label={field.feedLinks} hint={field.feedLinksHint} />
      <LinkFields
        form={form}
        at="link"
        label={field.otherLink}
        hint={field.linkTextHint}
        most={HOME_LIMITS.label}
      />
    </fieldset>
  );
};

/** What an events block does with none to come: it says so, or it goes. */
const WhenNone = ({ form, block }: { form: Form; block: EventsBlock<LinkDraft> }) => {
  const { field } = form.text;
  // Chosen and nothing written yet is still chosen.
  const [isSaid, setSaid] = useState(block.empty !== '');
  return (
    <>
      <Choice
        label={field.whenNone}
        value={isSaid ? 'say' : 'hide'}
        options={(['hide', 'say'] as const).map((value) => ({
          value,
          label: field.whenNoneIs[value],
        }))}
        onChange={(value) => {
          setSaid(value === 'say');
          if (value === 'hide') {
            form.onChange('empty', '');
          }
        }}
      />
      {isSaid ? (
        <TextField form={form} at="empty" label={field.empty} most={HOME_LIMITS.short} />
      ) : null}
    </>
  );
};

/** A block's title, which it may go without. */
const OwnTitle = ({ form }: { form: Form }) => (
  <TextField
    form={form}
    at="title"
    label={form.text.field.blockTitle}
    hint={form.text.field.optional}
    most={HOME_LIMITS.title}
  />
);

/** What photos may be behind, and what changes it. */
export interface Cover {
  /** The blocks they may be behind, in the page's order. */
  blocks: readonly BlockDraft[];
  onCover: (ends: { from: string; to: string } | undefined) => void;
}
/** Which blocks go over photos: from one to another, so there's none in between without them. */
const Over = ({ cover: { blocks, onCover }, text }: { cover: Cover; text: HomeText }) => {
  const over = blocks.filter(isOnPhotos);
  const [from, to] = [over[0]?.key ?? '', over.at(-1)?.key ?? ''];
  const one = (
    at: 'from' | 'to',
    value: string,
    options: readonly BlockDraft[],
    onChange: (key: string) => void,
  ) => (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={fieldId(at)}>
        {text.field[at]}
      </label>
      <select
        id={fieldId(at)}
        className={onboarding.select}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {at === 'from' ? <option value="">{text.field.overNothing}</option> : null}
        {options.map((block) => (
          <option key={block.key} value={block.key}>
            {blockName(block, text)}
          </option>
        ))}
      </select>
    </div>
  );
  const first = blocks.findIndex(({ key }) => key === from);
  return (
    <fieldset className={ui.fieldset} aria-describedby={`${fieldId('over')}-pista`}>
      <legend>{text.field.over}</legend>
      {one('from', from, blocks, (key) =>
        onCover(key === '' ? undefined : { from: key, to: to === '' ? key : to }),
      )}
      {from === '' ? null : one('to', to, blocks.slice(first), (key) => onCover({ from, to: key }))}
      <p id={`${fieldId('over')}-pista`} className={ui.hint}>
        {text.field.overHint}
      </p>
    </fieldset>
  );
};

/** Photos: what is over them, each one, and how long it stays. */
const PhotosFields = ({
  form,
  block,
  cover,
}: {
  form: Form;
  block: PhotosBlock<LinkDraft>;
  cover: Cover;
}) => {
  const { text } = form;
  const { field } = text;
  return (
    <>
      <Over cover={cover} text={text} />
      <Items
        form={form}
        list="photos"
        nameOf={(photo) => {
          const id = imageIdOf(textAt(photo, 'image'));
          const image = form.library.images.find((one) => one.id === id);
          return image ? image.alt || text.images.isDecorative : field.noPicture;
        }}
      >
        {(at) => (
          <>
            <PictureField
              form={form}
              at={`${at}.image`}
              label={field.picture}
              hint={field.pictureHint}
              isPhoto
            />
            <Slider form={form} at={`${at}.y`} label={field.photoDown} />
            <Slider form={form} at={`${at}.x`} label={field.photoAcross} />
            <LinkFields
              form={form}
              at={`${at}.credit`}
              label={field.credit}
              hint={field.creditHint}
              most={HOME_LIMITS.short}
            />
          </>
        )}
      </Items>
      {block.photos.length > 1 ? (
        <Stepper
          form={form}
          at="seconds"
          label={field.seconds}
          {...PHOTO_SECONDS}
          hint={field.secondsHint}
        />
      ) : null}
    </>
  );
};

/** Everything there is to change of a block, field by field (content spec §3c). */
export const BlockForm = ({
  form,
  feeds,
  cover,
  onHide,
  onRemove,
}: {
  form: Form;
  feeds: readonly Feed[];
  /** For photos. */
  cover: Cover;
  onHide: (hidden: boolean) => void;
  onRemove: () => void;
}) => {
  const { block, text } = form;
  const isHidden = 'hidden' in block && block.hidden === true;
  return (
    <>
      {block.type === 'photos' ? (
        <PhotosFields form={form} block={block} cover={cover} />
      ) : (
        fieldsOf(block, form, feeds)
      )}
      {isFixed(block) ? (
        <p className={ui.hint}>{text.heroHint}</p>
      ) : (
        <div className={styles.foot}>
          {block.type === 'photos' ? <p className={ui.hint}>{text.field.photosFoot}</p> : null}
          <button type="button" className={ui.secondaryButton} onClick={() => onHide(!isHidden)}>
            {isHidden ? text.show : text.hide}
          </button>
          <button type="button" className={ui.secondaryButton} onClick={onRemove}>
            {text.removeBlock}
          </button>
        </div>
      )}
    </>
  );
};

const fieldsOf = (
  block: Exclude<BlockDraft, { type: 'photos' }>,
  form: Form,
  feeds: readonly Feed[],
): ReactNode => {
  const { field } = form.text;
  const limits = HOME_LIMITS;
  switch (block.type) {
    case 'hero':
      return (
        <>
          <TextField form={form} at="kicker" label={field.kicker} most={limits.kicker} />
          <TextField form={form} at="title" label={field.title} most={limits.title} rows={2} />
          <TextField form={form} at="lead" label={field.text} most={limits.text} rows={4} />
          <Items form={form} list="buttons" nameAt="label">
            {(at) => (
              <>
                <LinkFields form={form} at={at} label={field.buttonText} most={limits.label} />
                <Tick form={form} at={`${at}.highlighted`} label={field.highlighted} />
              </>
            )}
          </Items>
        </>
      );
    case 'cards':
      return (
        <>
          <OwnTitle form={form} />
          <Items form={form} list="cards" nameAt="title">
            {(at) => (
              <>
                <TextField
                  form={form}
                  at={`${at}.kicker`}
                  label={field.kicker}
                  most={limits.kicker}
                />
                <TextField form={form} at={`${at}.title`} label={field.title} most={limits.title} />
                <TextField
                  form={form}
                  at={`${at}.text`}
                  label={field.text}
                  most={limits.text}
                  rows={5}
                />
                <LinkFields
                  form={form}
                  at={`${at}.link`}
                  label={field.linkText}
                  hint={field.linkTextHint}
                  most={limits.label}
                />
              </>
            )}
          </Items>
          <Stepper
            form={form}
            at="columns"
            label={field.columns}
            most={limits.columns}
            hint={field.columnsHint}
          />
        </>
      );
    case 'news':
      return (
        <>
          <OwnTitle form={form} />
          <FromFeeds form={form} block={block} feeds={feeds} />
          <Stepper form={form} at="count" label={field.count} most={limits.count} />
          <Choice
            label={field.order}
            value={block.order}
            options={(['turns', 'latest'] as const).map((value) => ({
              value,
              label: field.orderIs[value],
            }))}
            hint={field.orderHint[block.order]}
            onChange={(value) => form.onChange('order', value)}
          />
          <Layout form={form} block={block} />
          <fieldset className={ui.fieldset}>
            <legend>{field.shows}</legend>
            <Tick form={form} at="photo" label={field.photo} />
            <Tick form={form} at="date" label={field.date} />
            <Tick form={form} at="summary" label={field.summary} hint={field.summaryHint} />
          </fieldset>
          <End form={form} />
        </>
      );
    case 'events':
      return (
        <>
          <OwnTitle form={form} />
          <FromFeeds form={form} block={block} feeds={feeds} />
          <Stepper form={form} at="count" label={field.countEvents} most={limits.count} />
          <Layout form={form} block={block} />
          <Tick form={form} at="photo" label={field.photoEvent} />
          <WhenNone form={form} block={block} />
          <End form={form} />
        </>
      );
    case 'quotes':
      return (
        <>
          <OwnTitle form={form} />
          <Items form={form} list="quotes" nameAt="who">
            {(at) => (
              <>
                <TextField
                  form={form}
                  at={`${at}.text`}
                  label={field.quote}
                  most={limits.text}
                  rows={5}
                />
                <TextField form={form} at={`${at}.who`} label={field.who} most={limits.short} />
                <TextField form={form} at={`${at}.role`} label={field.role} most={limits.short} />
                <PictureField
                  form={form}
                  at={`${at}.image`}
                  label={field.portrait}
                  hint={field.portraitHint}
                />
              </>
            )}
          </Items>
          <Stepper
            form={form}
            at="columns"
            label={field.columns}
            most={limits.columns}
            hint={field.columnsHint}
          />
          <p className={ui.hint}>{field.quotesHint}</p>
        </>
      );
    case 'stats':
      return (
        <>
          <OwnTitle form={form} />
          <Items form={form} list="stats" nameAt="figure">
            {(at) => (
              <>
                <TextField
                  form={form}
                  at={`${at}.figure`}
                  label={field.figure}
                  most={limits.figure}
                />
                <TextField
                  form={form}
                  at={`${at}.text`}
                  label={field.of}
                  most={limits.text}
                  rows={3}
                />
                <LinkFields
                  form={form}
                  at={`${at}.source`}
                  label={field.source}
                  hint={field.sourceHint}
                  most={limits.short}
                />
              </>
            )}
          </Items>
          <Stepper
            form={form}
            at="columns"
            label={field.columns}
            most={limits.columns}
            hint={field.columnsHint}
          />
        </>
      );
    case 'press':
      return (
        <>
          <OwnTitle form={form} />
          <Items form={form} list="outlets" nameAt="name">
            {(at) => (
              <>
                <TextField form={form} at={`${at}.name`} label={field.outlet} most={limits.label} />
                <TextField
                  form={form}
                  at={`${at}.url`}
                  label={field.article}
                  hint={form.text.linkTarget.urlHint}
                  most={limits.url}
                  type="url"
                />
                <PictureField
                  form={form}
                  at={`${at}.image`}
                  label={field.logo}
                  hint={field.logoHint}
                />
              </>
            )}
          </Items>
        </>
      );
    case 'letter':
      return (
        <>
          <TextField form={form} at="title" label={field.title} most={limits.title} />
          <TextField form={form} at="text" label={field.text} most={limits.text} rows={3} />
          <LinkFields form={form} at="link" label={field.buttonText} most={limits.label} />
          <p className={ui.hint}>{field.letterHint}</p>
        </>
      );
    case 'text':
      return (
        <>
          <OwnTitle form={form} />
          <TextField
            form={form}
            at="body"
            label={field.body}
            hint={field.bodyHint}
            most={limits.body}
            rows={12}
            isTall
            hasImages
          />
        </>
      );
  }
};

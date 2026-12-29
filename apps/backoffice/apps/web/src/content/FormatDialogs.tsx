'use client';

import { type FormEvent, type PropsWithChildren, useEffect, useId, useRef, useState } from 'react';

import { describedBy } from '@/auth/client';
import { Dialog } from '@/ui/Dialog';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';

import type { LinkPlaces } from './link-places';
import type { ContentText } from './text';

import { hrefOf, videoIdOf } from './format';
import { fields } from './images-styles';
import { LinkTarget } from './LinkTarget';

type FormatText = ContentText['format'];

/** What is asked before something is put in a text, in a window over it. What is wrong is said once it's tried. */
const Asking = ({
  title,
  errorId,
  error,
  text,
  onPut,
  onClose,
  children,
}: PropsWithChildren<{
  title: string;
  errorId: string;
  error: string | undefined;
  text: FormatText;
  onPut: () => void;
  onClose: () => void;
}>) => {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    form.current?.querySelector<HTMLElement>('input, textarea')?.focus();
  }, []);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onPut();
  };
  return (
    <Dialog title={title} closeLabel={text.cancel} onClose={onClose}>
      <form ref={form} method="post" className={fields} onSubmit={submit} noValidate>
        {children}
        <FormError id={errorId} message={error} />
        <div className={ui.rowActions}>
          <button type="submit" className={ui.button}>
            {text.put}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

const Field = ({
  id,
  label,
  hint,
  value,
  errorId,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  errorId?: string | undefined;
  onChange: (value: string) => void;
}) => (
  <div className={ui.field}>
    <label className={ui.label} htmlFor={id}>
      {label}
    </label>
    <input
      id={id}
      className={ui.input}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      maxLength={500}
      autoComplete="off"
      aria-invalid={errorId !== undefined}
      aria-describedby={describedBy(hint !== undefined && `${id}-pista`, errorId)}
    />
    {hint === undefined ? null : (
      <span id={`${id}-pista`} className={ui.hint}>
        {hint}
      </span>
    )}
  </div>
);

interface Props<T> {
  /** What is selected in the text. */
  selected: string;
  text: FormatText;
  onPut: (put: T) => void;
  onClose: () => void;
}

/** A link: its words, and a page of the site's, or a part of one, or another site's address. */
export const LinkDialog = ({
  selected,
  places,
  text,
  onPut,
  onClose,
}: Props<{ words: string; href: string }> & { places: LinkPlaces }) => {
  const id = useId();
  const [words, setWords] = useState(selected);
  const [link, setLink] = useState({ target: '', url: '' });
  const [section, setSection] = useState('');
  const [hasTried, setTried] = useState(false);
  const page = places.pages.find((one) => one.id === link.target);
  const sections = page ? places.sectionsOf(page.path) : [];
  const url = hrefOf(link.url);
  const href = page
    ? `${page.path === places.path && section !== '' ? '' : page.path}${section === '' ? '' : `#${section}`}`
    : link.target === 'url'
      ? url
      : undefined;
  const error =
    !hasTried || href !== undefined
      ? undefined
      : link.target === 'url'
        ? text.urlWrong
        : text.linkMissing;
  const put = () => {
    setTried(true);
    if (href !== undefined) {
      onPut({ words: words.trim() || page?.title || href, href });
    }
  };
  return (
    <Asking
      title={text.linkTitle}
      errorId={`${id}-mal`}
      error={error}
      text={text}
      onPut={put}
      onClose={onClose}
    >
      <Field
        id={`${id}-palabras`}
        label={text.linkWords}
        hint={text.linkWordsHint}
        value={words}
        onChange={setWords}
      />
      <LinkTarget
        id={id}
        target={link.target}
        url={link.url}
        pages={places.pages}
        invalid={error !== undefined}
        errorId={error === undefined ? undefined : `${id}-mal`}
        text={text.linkTarget}
        onChange={(change) => {
          setLink((was) => ({ ...was, ...change }));
          if (change.target !== undefined) {
            setSection('');
          }
        }}
      />
      {sections.length === 0 ? null : (
        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${id}-apartado`}>
            {text.section}
          </label>
          <select
            id={`${id}-apartado`}
            className={ui.input}
            value={section}
            onChange={(event) => setSection(event.target.value)}
          >
            <option value="">{text.wholePage}</option>
            {sections.map(({ anchor, name }) => (
              <option key={anchor} value={anchor}>
                {name}
              </option>
            ))}
          </select>
        </div>
      )}
    </Asking>
  );
};

/** A box or a quote: the text in it, and what goes with it, which may be left out. */
export const BlockDialog = ({
  kind,
  selected,
  text,
  onPut,
  onClose,
}: Props<{ head: string; body: string }> & { kind: 'box' | 'quote' }) => {
  const id = useId();
  const [head, setHead] = useState('');
  const [body, setBody] = useState(selected);
  const [hasTried, setTried] = useState(false);
  const words = text[kind];
  const error = hasTried && body.trim() === '' ? text.bodyMissing : undefined;
  const put = () => {
    setTried(true);
    if (body.trim() !== '') {
      onPut({ head, body });
    }
  };
  const ofHead = <Field id={`${id}-cabeza`} label={words.head} value={head} onChange={setHead} />;
  return (
    <Asking
      title={words.title}
      errorId={`${id}-mal`}
      error={error}
      text={text}
      onPut={put}
      onClose={onClose}
    >
      {kind === 'box' ? ofHead : null}
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-texto`}>
          {words.body}
        </label>
        <textarea
          id={`${id}-texto`}
          className={ui.input}
          rows={6}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          aria-invalid={error !== undefined}
          aria-describedby={describedBy(error !== undefined && `${id}-mal`)}
        />
      </div>
      {kind === 'quote' ? ofHead : null}
    </Asking>
  );
};

/** A video, by its address as YouTube gives it. */
export const VideoDialog = ({ text, onPut, onClose }: Omit<Props<string>, 'selected'>) => {
  const id = useId();
  const [address, setAddress] = useState('');
  const [hasTried, setTried] = useState(false);
  const video = videoIdOf(address);
  const error = hasTried && video === undefined ? text.videoWrong : undefined;
  const put = () => {
    setTried(true);
    if (video !== undefined) {
      onPut(video);
    }
  };
  return (
    <Asking
      title={text.videoTitle}
      errorId={`${id}-mal`}
      error={error}
      text={text}
      onPut={put}
      onClose={onClose}
    >
      <Field
        id={`${id}-direccion`}
        label={text.videoAddress}
        hint={text.videoHint}
        value={address}
        errorId={error === undefined ? undefined : `${id}-mal`}
        onChange={setAddress}
      />
    </Asking>
  );
};

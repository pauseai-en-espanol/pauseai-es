'use client';

import { useEffect, useRef, useState } from 'react';

import type { WriteAnswer } from '@/write';

import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { translatingText } from './translation-text';

import * as styles from './styles';
import { isSameTexts, type Texts, withTranslated } from './translating';
import { useIsThere } from './use-is-there';

type Words = ReturnType<typeof translatingText>;

/**
 * «Traducir con IA» of a page or a doubt (ADR-0009): it fills the fields for whoever translates to read, correct and
 * save, and can be undone. Where the Spanish has changed since, it changes only what follows from that, and leaves
 * what people wrote. It asks before writing over a whole text, and doesn't write over what was written meanwhile.
 */
export const TranslateWithAI = <State extends { texts: Texts }>({
  id,
  isUpdate,
  isReplacing,
  now,
  ask,
  onTexts,
  onUndo,
  text,
}: {
  id: string;
  /** Whether it's for what changed in Spanish, or for all of it. */
  isUpdate: boolean;
  /** Whether there's something written that a whole translation would take the place of. */
  isReplacing: boolean;
  /** The editor as it is, to go back to. */
  now: State;
  ask: (isWanted: () => boolean) => Promise<WriteAnswer>;
  onTexts: (texts: Texts) => void;
  onUndo: (before: State) => void;
  text: Words;
}) => {
  const write = useWrite(text.errors);
  const isThere = useIsThere();
  const [asking, setAsking] = useState(false);
  const [said, setSaid] = useState<string>();
  const [differs, setDiffers] = useState(false);
  /** One that came after the text was changed: for whoever changed it to say. */
  const [late, setLate] = useState<{ texts: Texts; differs: boolean }>();
  const [before, setBefore] = useState<State>();
  const latest = useRef(now);
  useEffect(() => {
    latest.current = now;
  });
  const question = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (asking || late) {
      question.current?.focus();
    }
  }, [asking, late]);

  const put = (came: { texts: Texts; differs: boolean }) => {
    setLate(undefined);
    setBefore(latest.current);
    setDiffers(came.differs);
    setSaid(isUpdate ? text.updated : text.done);
    onTexts(came.texts);
  };

  const go = async () => {
    setAsking(false);
    setSaid(undefined);
    setDiffers(false);
    const { texts } = now;
    const answer = await write.run(() => ask(isThere), { refresh: false });
    const came = answer?.ok ? withTranslated(texts, answer.body) : undefined;
    if (!came || !isThere()) {
      return;
    }
    if (isSameTexts(texts, latest.current.texts)) {
      put(came);
    } else {
      setLate(came);
    }
  };

  const undo = () => {
    if (before) {
      onUndo(before);
      setBefore(undefined);
      setDiffers(false);
      setSaid(text.undone);
    }
  };

  const label = isUpdate ? text.update : text.whole;
  return (
    <section className={styles.translating} aria-label={label}>
      {asking || late ? (
        <div ref={question} tabIndex={-1} role="group" aria-label={label} className={ui.confirm}>
          <p>{late ? text.late : text.question}</p>
          <div className={ui.rowActions}>
            <button
              type="button"
              className={ui.button}
              onClick={() => (late ? put(late) : void go())}
            >
              {late ? text.putAnyway : text.confirm}
            </button>
            <button
              type="button"
              className={ui.textButton}
              onClick={() => {
                setAsking(false);
                setLate(undefined);
              }}
            >
              {late ? text.leaveIt : text.cancel}
            </button>
          </div>
        </div>
      ) : (
        <div className={ui.rowActions}>
          <button
            type="button"
            className={ui.secondaryButton}
            aria-disabled={write.pending}
            aria-describedby={`${id}-pista`}
            onClick={() => {
              if (write.pending) {
                return;
              }
              if (isReplacing && !isUpdate) {
                setAsking(true);
              } else {
                void go();
              }
            }}
          >
            {label}
          </button>
          {before && !write.pending ? (
            <button type="button" className={ui.textButton} onClick={undo}>
              {text.undo}
            </button>
          ) : null}
        </div>
      )}
      <p id={`${id}-pista`} className={ui.hint}>
        {isUpdate ? text.updateHint : text.wholeHint}
      </p>
      <p role="status" className={styles.translatingSaid}>
        {write.pending ? text.working : said}
      </p>
      {differs ? <p className={ui.notice}>{text.differs}</p> : null}
      <FormError message={write.error} />
    </section>
  );
};

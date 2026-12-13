'use client';

import { useEffect, useRef, useState } from 'react';

import { describedBy } from '@/auth/client';
import * as ui from '@/ui/styles';

import * as styles from './styles';

export interface RepeatedFieldText {
  /** "Correo {number}": each box's name, read by assistive technology. */
  item: string;
  /** "Añadir otro correo". */
  add: string;
  /** "Quitar el correo {number}". */
  remove: string;
}

/**
 * A contact's emails, phones or webs (PLAN R101): one box each, as many as needed, ten at most. Every box has the same
 * name, so the form reads them all; an empty one is ignored. A new box takes the focus; once one is removed, the focus
 * goes to the box before it, or to "Añadir".
 */
export const RepeatedField = ({
  id,
  name,
  label,
  hint,
  text,
  type,
  maxLength,
  defaultValues,
  invalid = false,
  errorId,
}: {
  id: string;
  name: string;
  label: string;
  hint?: string;
  text: RepeatedFieldText;
  type: 'email' | 'tel' | 'url';
  maxLength: number;
  defaultValues: readonly string[];
  invalid?: boolean;
  errorId?: string;
}) => {
  const [rows, setRows] = useState(() =>
    (defaultValues.length > 0 ? defaultValues : ['']).map((value, key) => ({ key, value })),
  );
  const nextKey = useRef(rows.length);
  const boxes = useRef(new Map<number, HTMLInputElement>());
  const addButton = useRef<HTMLButtonElement>(null);
  const [focus, setFocus] = useState<number | 'add'>();
  useEffect(() => {
    if (focus === 'add') {
      addButton.current?.focus();
    } else if (focus !== undefined) {
      boxes.current.get(focus)?.focus();
    }
  }, [focus]);

  const hintId = hint ? `${id}-pista` : undefined;
  const numbered = (words: string, index: number) => words.replace('{number}', String(index + 1));
  return (
    <fieldset className={ui.fieldset} aria-describedby={describedBy(hintId, errorId)}>
      <legend className={ui.label}>{label}</legend>
      {rows.map((row, index) => (
        <div key={row.key} className={styles.repeatedRow}>
          <input
            ref={(box) => {
              if (box) {
                boxes.current.set(row.key, box);
              } else {
                boxes.current.delete(row.key);
              }
            }}
            id={index === 0 ? id : `${id}-${String(row.key)}`}
            name={name}
            type={type}
            className={ui.input}
            defaultValue={row.value}
            maxLength={maxLength}
            autoComplete="off"
            aria-label={numbered(text.item, index)}
            aria-invalid={invalid}
          />
          {rows.length > 1 ? (
            <button
              type="button"
              className={ui.textButton}
              onClick={() => {
                const before = rows[index - 1];
                setRows(rows.filter((each) => each.key !== row.key));
                setFocus(before ? before.key : 'add');
              }}
            >
              {numbered(text.remove, index)}
            </button>
          ) : null}
        </div>
      ))}
      {rows.length < 10 ? (
        <div>
          <button
            ref={addButton}
            type="button"
            className={ui.textButton}
            onClick={() => {
              const key = nextKey.current;
              nextKey.current += 1;
              setRows([...rows, { key, value: '' }]);
              setFocus(key);
            }}
          >
            {text.add}
          </button>
        </div>
      ) : null}
      {hint ? (
        <span id={hintId} className={ui.hint}>
          {hint}
        </span>
      ) : null}
    </fieldset>
  );
};

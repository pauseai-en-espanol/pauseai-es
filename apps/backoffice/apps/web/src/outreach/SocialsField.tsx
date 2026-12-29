'use client';

import {
  type Network,
  NETWORKS,
  readSocial,
  socialAsTyped,
  socialOn,
} from '@backoffice/domain/socials';
import { useEffect, useRef, useState } from 'react';

import type { NetworkNames } from '@/socials/text';

import { describedBy } from '@/auth/client';
import * as onboarding from '@/onboarding/styles';
import * as ui from '@/ui/styles';

import * as styles from './styles';

export interface SocialsFieldText {
  label: string;
  hint: string;
  /** "Usuario o enlace {number}" and "Red {number}": each box's name, read by assistive technology. */
  item: string;
  network: string;
  /** "Elige la red". */
  choose: string;
  add: string;
  /** "Quitar el perfil {number}". */
  remove: string;
  networks: NetworkNames;
}

interface Row {
  key: number;
  typed: string;
  network: Network | '';
}

/** What a row says: a profile's address, or what was typed when it isn't one, for the API to refuse. */
const valueOf = ({ typed, network }: Row): string =>
  (network === '' ? undefined : socialOn(network, typed)?.address) ?? typed;

/**
 * A contact's profiles on social networks (PLAN R123): for each, who they are there and which network it is, as many as
 * needed, ten at most. A pasted link says its network by itself; a user name doesn't, so it is chosen. What the form
 * reads is the profile's address, one per row; an empty row is ignored. The focus moves as in RepeatedField.
 */
export const SocialsField = ({
  id,
  name,
  text,
  defaultValues,
  invalid = false,
  errorId,
}: {
  id: string;
  name: string;
  text: SocialsFieldText;
  defaultValues: readonly string[];
  invalid?: boolean;
  errorId?: string | undefined;
}) => {
  const [rows, setRows] = useState<Row[]>(() =>
    defaultValues.length > 0
      ? defaultValues.map((address, key) => ({ key, ...socialAsTyped(address) }))
      : [{ key: 0, typed: '', network: '' }],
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

  const change = (key: number, change_: Partial<Row>) =>
    setRows(rows.map((row) => (row.key === key ? { ...row, ...change_ } : row)));
  const hintId = `${id}-pista`;
  const numbered = (words: string, index: number) => words.replace('{number}', String(index + 1));
  return (
    <fieldset className={ui.fieldset} aria-describedby={describedBy(hintId, errorId)}>
      <legend className={ui.label}>{text.label}</legend>
      {rows.map((row, index) => (
        <div key={row.key} className={styles.socialRow}>
          <input
            ref={(box) => {
              if (box) {
                boxes.current.set(row.key, box);
              } else {
                boxes.current.delete(row.key);
              }
            }}
            id={index === 0 ? id : `${id}-${String(row.key)}`}
            type="text"
            className={ui.input}
            value={row.typed}
            onChange={(event) => {
              const typed = event.target.value;
              const known = readSocial(typed)?.network;
              change(row.key, { typed, ...(known === undefined ? {} : { network: known }) });
            }}
            maxLength={1000}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-label={numbered(text.item, index)}
            aria-invalid={invalid}
          />
          <select
            className={onboarding.select}
            value={row.network}
            // A link leaves nothing to choose.
            disabled={readSocial(row.typed) !== undefined}
            onChange={(event) =>
              change(row.key, {
                network: NETWORKS.find((network) => network === event.target.value) ?? '',
              })
            }
            aria-label={numbered(text.network, index)}
            aria-invalid={invalid}
          >
            <option value="">{text.choose}</option>
            {NETWORKS.map((network) => (
              <option key={network} value={network}>
                {text.networks[network]}
              </option>
            ))}
          </select>
          <input type="hidden" name={name} value={valueOf(row)} />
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
              setRows([...rows, { key, typed: '', network: '' }]);
              setFocus(key);
            }}
          >
            {text.add}
          </button>
        </div>
      ) : null}
      <span id={hintId} className={ui.hint}>
        {text.hint}
      </span>
    </fieldset>
  );
};

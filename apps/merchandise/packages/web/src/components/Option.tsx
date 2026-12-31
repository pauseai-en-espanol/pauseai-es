import type { ReactNode } from 'react';

import { Icon } from './Icon';

interface Props {
  art: string;
  checked: boolean;
  children: ReactNode;
  /** The picture is a face up close: shown round. */
  face?: boolean;
  name: string;
  onPick: () => void;
  teeHex: string;
}

/** One choice of a group: a radio button drawn as a card, with a picture of what it prints. */
export const Option = ({ art, checked, children, face = false, name, onPick, teeHex }: Props) => (
  <label className="option">
    <input type="radio" name={name} checked={checked} onChange={onPick} />
    <span
      className={`option-art${face ? ' face' : ''}`}
      style={{ background: teeHex }}
      aria-hidden="true"
      // Design SVGs and portraits come from this repo (no scripts, see CLAUDE.md).
      dangerouslySetInnerHTML={{ __html: art }}
    />
    <span className="option-text">{children}</span>
    <span className="option-check">
      <Icon name="check" />
    </span>
  </label>
);

import { useReducer } from 'react';

type Action<D> = { type: 'change'; change: Change<D>; run?: string } | { type: 'undo' };
type Change<D> = (draft: D) => D;
interface History<D> {
  draft: D;
  past: readonly D[];
  /** What the last change was part of: letters typed one after another in a field are undone together. */
  run: string | undefined;
}

const KEPT = 100;

export const historyOf = <D>(draft: D): History<D> => ({ draft, past: [], run: undefined });

export const nextHistory = <D>(history: History<D>, action: Action<D>): History<D> => {
  const { draft, past, run } = history;
  if (action.type === 'undo') {
    const last = past.at(-1);
    return last === undefined ? history : { draft: last, past: past.slice(0, -1), run: undefined };
  }
  const next = action.change(draft);
  if (JSON.stringify(next) === JSON.stringify(draft)) {
    return history;
  }
  const isSameRun = action.run !== undefined && action.run === run;
  return { draft: next, past: isSameRun ? past : [...past, draft].slice(-KEPT), run: action.run };
};

/** What is being edited, the menu or the home page, and every step back from it. */
export const useDraftHistory = <D>(start: () => D) => {
  const [{ draft, past }, dispatch] = useReducer(nextHistory<D>, undefined, () =>
    historyOf(start()),
  );
  return {
    draft,
    canUndo: past.length > 0,
    change: (change: Change<D>, run?: string) =>
      dispatch({ type: 'change', change, ...(run === undefined ? {} : { run }) }),
    undo: () => dispatch({ type: 'undo' }),
  };
};

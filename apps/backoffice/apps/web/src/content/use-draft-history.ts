import { useReducer } from 'react';

import type { NavigationDraft } from './navigation-draft';

type Action = { type: 'change'; change: Change; run?: string } | { type: 'undo' };
type Change = (draft: NavigationDraft) => NavigationDraft;
interface History {
  draft: NavigationDraft;
  past: readonly NavigationDraft[];
  /** What the last change was part of: letters typed one after another in a field are undone together. */
  run: string | undefined;
}

const KEPT = 100;

export const historyOf = (draft: NavigationDraft): History => ({ draft, past: [], run: undefined });

export const nextHistory = (history: History, action: Action): History => {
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

/** The menu being edited and every step back from it. */
export const useDraftHistory = (start: () => NavigationDraft) => {
  const [{ draft, past }, dispatch] = useReducer(nextHistory, undefined, () => historyOf(start()));
  return {
    draft,
    canUndo: past.length > 0,
    change: (change: Change, run?: string) =>
      dispatch({ type: 'change', change, ...(run === undefined ? {} : { run }) }),
    undo: () => dispatch({ type: 'undo' }),
  };
};

import { EMPTY_NAVIGATION } from '@backoffice/domain/navigation';
import { describe, expect, it } from 'vitest';

import { added, changed, draftOf, type NavigationDraft } from './navigation-draft';
import { historyOf, nextHistory } from './use-draft-history';

const start = added(draftOf(EMPTY_NAVIGATION), 'columns', {
  kind: 'group',
  key: 'a',
  label: '',
  highlighted: false,
  links: [],
});
const named =
  (label: string) =>
  (draft: NavigationDraft): NavigationDraft =>
    changed(draft, 'a', { label });
const label = ({ draft }: { draft: NavigationDraft }) => draft.columns[0]?.label;

describe('undoing changes to the menu', () => {
  it('goes back what was typed in a field at once, and each other change on its own', () => {
    let history = historyOf(start);
    for (const text of ['A', 'Ac', 'Actúa']) {
      history = nextHistory(history, { type: 'change', change: named(text), run: 'nombre-a' });
    }
    history = nextHistory(history, { type: 'change', change: named('Otro') });
    history = nextHistory(history, { type: 'undo' });
    expect(label(history)).toBe('Actúa');
    history = nextHistory(history, { type: 'undo' });
    expect(label(history)).toBe('');
    expect(nextHistory(history, { type: 'undo' })).toBe(history);
  });

  it('begins again after an undo, and keeps nothing of a change that changes nothing', () => {
    let history = historyOf(start);
    history = nextHistory(history, { type: 'change', change: named('A'), run: 'nombre-a' });
    history = nextHistory(history, { type: 'undo' });
    history = nextHistory(history, { type: 'change', change: named('B'), run: 'nombre-a' });
    expect(history.past).toHaveLength(1);
    expect(nextHistory(history, { type: 'change', change: named('B') })).toBe(history);
  });
});

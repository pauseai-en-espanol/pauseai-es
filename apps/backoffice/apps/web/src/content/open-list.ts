/** Whether a key was pressed in a list that is open, whose Escape closes it and not what it is in. */
export const isInOpenList = ({ target }: Event): boolean =>
  target instanceof HTMLElement &&
  target.role === 'combobox' &&
  target.getAttribute('aria-expanded') === 'true';

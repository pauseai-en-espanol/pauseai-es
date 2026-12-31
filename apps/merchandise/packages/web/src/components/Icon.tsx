const PATHS = {
  back: 'M19 12H5M11 6l-6 6 6 6',
  book: 'M3.5 5.5c2.9-1.2 5.9-1.1 8.5.6 2.6-1.7 5.6-1.8 8.5-.6v12.6c-2.9-1.2-5.9-1.1-8.5.6-2.6-1.7-5.6-1.8-8.5-.6ZM12 6.1v12.6',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  chevron: 'm6 9.5 6 6 6-6',
  download: 'M12 4v11M7 10.5l5 5 5-5M5 20h14',
  link: 'M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1',
  undo: 'M4 9h10.5a5 5 0 0 1 0 10H9M8 5 4 9l4 4',
};

/** A line icon, beside a text that says the same. */
export const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <svg className={`icon icon-${name}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

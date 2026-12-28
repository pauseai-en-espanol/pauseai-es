import type { ReactNode } from 'react';

/** The level of a heading: a page's title is 1 on the site, and further down where the page is shown within another. */
export type Level = 1 | 2 | 3 | 4 | 5 | 6;
const TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;

/** A heading `below` a level by that many. There is none below the sixth. */
export const Heading = ({
  level,
  below = 0,
  id,
  className,
  children,
}: {
  level: Level;
  below?: number;
  /** Its address in the page, where it has one. */
  id?: string | undefined;
  className: string;
  children: ReactNode;
}) => {
  const Tag = TAGS[level + below - 1] ?? 'h6';
  return (
    <Tag id={id} className={className}>
      {children}
    </Tag>
  );
};

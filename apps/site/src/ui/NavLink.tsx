import type { ShownLink } from '@backoffice/domain/navigation';
import type { ReactNode } from 'react';

import Link from 'next/link';

/** A link of the menu's or the footer's: one of the site's pages through its router, another site as a plain link. */
export const NavLink = ({
  link,
  className,
  children = link.label,
}: {
  link: Pick<ShownLink, 'label' | 'href'>;
  className: string;
  /** What it says, when it's more than its name. */
  children?: ReactNode;
}) =>
  link.href.startsWith('/') ? (
    <Link href={link.href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={link.href} className={className}>
      {children}
    </a>
  );

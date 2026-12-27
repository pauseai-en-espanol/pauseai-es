import type { ShownLink } from '@backoffice/domain/navigation';

import Link from 'next/link';

/** A link of the menu's or the footer's: one of the site's pages through its router, another site as a plain link. */
export const NavLink = ({
  link,
  className,
}: {
  link: Pick<ShownLink, 'label' | 'href'>;
  className: string;
}) =>
  link.href.startsWith('/') ? (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  ) : (
    <a href={link.href} className={className}>
      {link.label}
    </a>
  );

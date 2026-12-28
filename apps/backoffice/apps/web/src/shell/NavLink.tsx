'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { currentHref } from '@/shell/nav';
import { Icon } from '@/ui/Icon';
import { NAV_ICONS, type NavIcon } from '@/ui/icons';
import * as styles from '@/ui/styles';

/**
 * A section's link, its icon beside its word (PLAN R66), marked as the current page on it and on the pages under it,
 * unless another of the menu's links (`hrefs`) is nearer (currentHref). `section` is the page's where its address
 * doesn't say it.
 */
export const NavLink = ({
  href,
  hrefs,
  section,
  label,
  icon,
}: {
  href: string;
  hrefs: readonly string[];
  section?: string | undefined;
  label: string;
  icon: NavIcon;
}) => {
  const path = usePathname();
  const current = currentHref(section ?? path, hrefs) === href;
  return (
    <Link className={styles.navLink} href={href} aria-current={current ? 'page' : undefined}>
      <Icon icon={NAV_ICONS[icon]} size={17} />
      {label}
    </Link>
  );
};

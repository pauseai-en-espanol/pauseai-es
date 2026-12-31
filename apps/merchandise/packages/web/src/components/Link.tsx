import type { AnchorHTMLAttributes } from 'react';

import { useNavigate } from '../navigation';

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> {
  /** Instead of going to the link's address (the link still opens it in a new tab). */
  onVisit?: () => void;
  to: string;
}

/** A link to another page of the site: it changes page without a reload. */
export const Link = ({ children, onVisit, to, ...rest }: Props) => {
  const navigate = useNavigate();
  return (
    <a
      {...rest}
      href={to}
      onClick={(e) => {
        // A new tab or window opens the link itself.
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (onVisit) onVisit();
        else navigate(to);
      }}
    >
      {children}
    </a>
  );
};

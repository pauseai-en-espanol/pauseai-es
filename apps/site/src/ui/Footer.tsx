import type { ShownNavigation } from '@backoffice/domain/navigation';

import { type FooterDraw, SiteFooter } from '@pauseai-es/site-ui/Footer';
import { drawingOf } from '@pauseai-es/site-ui/icons';
import { css } from '@styled-system/css';

import { t } from '@/i18n';

import { NavLink } from './NavLink';

const apart = css({ mt: '16' });

/** The footer's things as a visitor uses them; an icon's name is read by screen readers and shown by a pointer. */
const draw: FooterDraw = {
  link: (link, className) => <NavLink link={link} className={className} />,
  icon: ({ label, url }, className, picture) => (
    <a href={url} className={className} aria-label={label} title={label}>
      {picture}
    </a>
  ),
  title: ({ label }, className, id) => (
    <h2 id={id} className={className}>
      {label}
    </h2>
  ),
};

/**
 * The footer the backoffice has (content spec §3b), as its editor shows it too (@pauseai-es/site-ui). An icon the
 * catalogue has no longer is left out.
 */
export const Footer = ({ footer, icons }: Pick<ShownNavigation, 'footer' | 'icons'>) => {
  const drawn = icons.filter(({ icon }) => drawingOf(icon) !== undefined);
  return (
    <div className={apart}>
      <SiteFooter
        columns={footer.columns}
        icons={drawn}
        drawings={Object.fromEntries(drawn.map(({ icon }) => [icon, drawingOf(icon)]))}
        label={t('footer.social')}
        draw={draw}
      />
    </div>
  );
};

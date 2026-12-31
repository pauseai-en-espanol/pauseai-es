import type { ShownNavigation } from '@backoffice/domain/navigation';

import { sayEntry, sayIcon } from '@backoffice/domain/short-texts';
import { type FooterDraw, SiteFooter } from '@pauseai-es/site-ui/Footer';
import { drawingOf } from '@pauseai-es/site-ui/icons';
import { css } from '@styled-system/css';

import type { Reading } from '@/content/reading';

import { SiteLink } from './SiteLink';

const apart = css({ mt: '16' });

/** The footer's things as a visitor uses them; an icon's name is read by screen readers and shown by a pointer. */
const drawIn = (reading: Reading): FooterDraw => ({
  link: ({ href, label }, className) => (
    <SiteLink href={href} className={className} reading={reading}>
      {label}
    </SiteLink>
  ),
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
});

/**
 * The footer the backoffice has (content spec §3b), as its editor shows it too (@pauseai-es/site-ui). An icon the
 * catalogue has no longer is left out.
 */
export const Footer = ({
  footer,
  icons,
  reading,
}: Pick<ShownNavigation, 'footer' | 'icons'> & { reading: Reading }) => {
  const drawn = icons
    .filter(({ icon }) => drawingOf(icon) !== undefined)
    .map((icon) => reading.say(icon, sayIcon));
  return (
    <div className={apart}>
      <SiteFooter
        columns={footer.columns.map((column) => reading.say(column, sayEntry))}
        icons={drawn}
        drawings={Object.fromEntries(drawn.map(({ icon }) => [icon, drawingOf(icon)]))}
        label={reading.t('footer.social')}
        draw={drawIn(reading)}
      />
    </div>
  );
};

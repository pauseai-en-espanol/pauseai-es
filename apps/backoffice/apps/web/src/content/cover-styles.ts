import { css } from '@styled-system/css';

/** A page's cover: what is chosen, and how it's seen where it goes. */

export const field = css({ display: 'flex', flexDirection: 'column', gap: '4' });
export const buttons = css({ display: 'flex', flexWrap: 'wrap', gap: '2' });

/** Both places it goes, one beside the other where there's room. */
export const seen = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  gap: '5',
  '& figcaption': { marginBlockEnd: '1' },
});
/** The shared card, made small as the messaging apps do: a quarter of its size. */
export const shared = css({
  width: '300px',
  height: '158px',
  overflow: 'hidden',
  borderRadius: 'md',
  '& > div': { transform: 'scale(0.25)', transformOrigin: '0 0' },
});
/** As wide as the site's cards are, made small too, so its words aren't cut elsewhere. */
export const card = css({
  width: '200px',
  '& > ul': { margin: '0', zoom: '0.6' },
});

export const point = css({
  display: 'grid',
  gap: '4',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
  maxWidth: '40rem',
});

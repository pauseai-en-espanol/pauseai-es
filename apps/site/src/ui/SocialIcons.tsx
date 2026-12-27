import type { ShownNavigation } from '@backoffice/domain/navigation';

import { css } from '@styled-system/css';

import { t } from '@/i18n';

import { CHANNEL_ICONS } from './channels';

const styles = {
  list: css({ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '2' }),
  link: css({
    display: 'grid',
    placeItems: 'center',
    w: '44px',
    h: '44px',
    border: '1px solid',
    borderColor: 'muted',
    borderRadius: 'lg',
    color: 'surface',
    _hover: { bg: 'brand', borderColor: 'brand', color: 'text' },
  }),
};

/** The association's channels, each an icon whose name screen readers read and a pointer shows. */
export const SocialIcons = ({ channels }: Pick<ShownNavigation, 'channels'>) => (
  <ul className={styles.list}>
    {channels.map(({ channel, url }) => {
      const [width, height, , , path] = CHANNEL_ICONS[channel].icon;
      const name = t(`channels.${channel}`);
      return (
        <li key={channel}>
          <a href={url} className={styles.link} aria-label={name} title={name}>
            <svg viewBox={`0 0 ${width} ${height}`} height="20" fill="currentColor" aria-hidden>
              {(Array.isArray(path) ? path : [path]).map((d) => (
                <path key={d} d={d} />
              ))}
            </svg>
          </a>
        </li>
      );
    })}
  </ul>
);

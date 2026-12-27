import type { IconDefinition } from '@fortawesome/free-brands-svg-icons';

import { faDiscord } from '@fortawesome/free-brands-svg-icons/faDiscord';
import { faInstagram } from '@fortawesome/free-brands-svg-icons/faInstagram';
import { faLinkedinIn } from '@fortawesome/free-brands-svg-icons/faLinkedinIn';
import { faMastodon } from '@fortawesome/free-brands-svg-icons/faMastodon';
import { faSpotify } from '@fortawesome/free-brands-svg-icons/faSpotify';
import { faSubstack } from '@fortawesome/free-brands-svg-icons/faSubstack';
import { faTiktok } from '@fortawesome/free-brands-svg-icons/faTiktok';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons/faWhatsapp';
import { faXTwitter } from '@fortawesome/free-brands-svg-icons/faXTwitter';
import { faYoutube } from '@fortawesome/free-brands-svg-icons/faYoutube';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons/faEnvelope';
import { css } from '@styled-system/css';

import { SOCIAL, type SocialName } from './nav';

/**
 * Each channel's own mark, from Font Awesome's free set (icons CC BY 4.0, code MIT): the one package that has them
 * all, LinkedIn and Substack among them. Drawn here on the server from its path data, so no script or style of the
 * package reaches the visitor.
 */
const ICONS: Record<SocialName, IconDefinition> = {
  Correo: faEnvelope,
  WhatsApp: faWhatsapp,
  Discord: faDiscord,
  X: faXTwitter,
  LinkedIn: faLinkedinIn,
  TikTok: faTiktok,
  Instagram: faInstagram,
  YouTube: faYoutube,
  Substack: faSubstack,
  Mastodon: faMastodon,
  Spotify: faSpotify,
};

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
export const SocialIcons = () => (
  <ul className={styles.list}>
    {SOCIAL.map(({ name, href }) => {
      const [width, height, , , path] = ICONS[name].icon;
      return (
        <li key={name}>
          <a href={href} className={styles.link} aria-label={name} title={name}>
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

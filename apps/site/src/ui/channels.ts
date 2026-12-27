import type { Channel } from '@backoffice/domain/navigation';
import type { IconDefinition } from '@fortawesome/free-brands-svg-icons';

import { faBluesky } from '@fortawesome/free-brands-svg-icons/faBluesky';
import { faDiscord } from '@fortawesome/free-brands-svg-icons/faDiscord';
import { faFacebookF } from '@fortawesome/free-brands-svg-icons/faFacebookF';
import { faInstagram } from '@fortawesome/free-brands-svg-icons/faInstagram';
import { faLinkedinIn } from '@fortawesome/free-brands-svg-icons/faLinkedinIn';
import { faMastodon } from '@fortawesome/free-brands-svg-icons/faMastodon';
import { faSpotify } from '@fortawesome/free-brands-svg-icons/faSpotify';
import { faSubstack } from '@fortawesome/free-brands-svg-icons/faSubstack';
import { faTelegram } from '@fortawesome/free-brands-svg-icons/faTelegram';
import { faTiktok } from '@fortawesome/free-brands-svg-icons/faTiktok';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons/faWhatsapp';
import { faXTwitter } from '@fortawesome/free-brands-svg-icons/faXTwitter';
import { faYoutube } from '@fortawesome/free-brands-svg-icons/faYoutube';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons/faEnvelope';

/**
 * Each channel's own mark, from Font Awesome's free set (icons CC BY 4.0, code MIT): the one package that has them
 * all, LinkedIn and Substack among them. Drawn on the server from its path data, so no script or style of the package
 * reaches the visitor. A channel new to the backoffice's list (@backoffice/domain/navigation) needs its mark here.
 */
export const CHANNEL_ICONS: Record<Channel, IconDefinition> = {
  email: faEnvelope,
  whatsapp: faWhatsapp,
  telegram: faTelegram,
  discord: faDiscord,
  x: faXTwitter,
  bluesky: faBluesky,
  linkedin: faLinkedinIn,
  tiktok: faTiktok,
  instagram: faInstagram,
  youtube: faYoutube,
  facebook: faFacebookF,
  substack: faSubstack,
  mastodon: faMastodon,
  spotify: faSpotify,
};

import type { Network } from '@backoffice/domain/socials';
import type { IconDefinition } from '@fortawesome/free-brands-svg-icons';
import type { IconDrawing } from '@pauseai-es/site-ui/icons';

import { faBluesky } from '@fortawesome/free-brands-svg-icons/faBluesky';
import { faDiscord } from '@fortawesome/free-brands-svg-icons/faDiscord';
import { faFacebook } from '@fortawesome/free-brands-svg-icons/faFacebook';
import { faInstagram } from '@fortawesome/free-brands-svg-icons/faInstagram';
import { faLinkedin } from '@fortawesome/free-brands-svg-icons/faLinkedin';
import { faMastodon } from '@fortawesome/free-brands-svg-icons/faMastodon';
import { faTelegram } from '@fortawesome/free-brands-svg-icons/faTelegram';
import { faThreads } from '@fortawesome/free-brands-svg-icons/faThreads';
import { faTiktok } from '@fortawesome/free-brands-svg-icons/faTiktok';
import { faXTwitter } from '@fortawesome/free-brands-svg-icons/faXTwitter';
import { faYoutube } from '@fortawesome/free-brands-svg-icons/faYoutube';

const drawing = ({ icon: [width, height, , , path] }: IconDefinition): IconDrawing => ({
  width,
  height,
  paths: Array.isArray(path) ? path : [path],
});

/**
 * Each network's own mark (PLAN R123), one by one and not from the site's catalogue, which weighs over a megabyte: a
 * browser draws these. Somewhere that is no network we know has none.
 */
export const NETWORK_ICONS: Readonly<Record<Exclude<Network, 'other'> | 'discord', IconDrawing>> = {
  bluesky: drawing(faBluesky),
  discord: drawing(faDiscord),
  facebook: drawing(faFacebook),
  instagram: drawing(faInstagram),
  linkedin: drawing(faLinkedin),
  mastodon: drawing(faMastodon),
  telegram: drawing(faTelegram),
  threads: drawing(faThreads),
  tiktok: drawing(faTiktok),
  x: drawing(faXTwitter),
  youtube: drawing(faYoutube),
};

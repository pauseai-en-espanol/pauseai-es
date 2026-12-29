import type { Translator } from '@backoffice/i18n/messages';

import { type Network, NETWORKS } from '@backoffice/domain/socials';

export type NetworkNames = Readonly<Record<Network | 'discord', string>>;

/** What each network is called, for the pages that show or ask for profiles (PLAN R123). */
export const networkNames = (t: Translator): NetworkNames =>
  Object.fromEntries(
    (['discord', ...NETWORKS] as const).map((network) => [
      network,
      t(`socials.networks.${network}`),
    ]),
  ) as NetworkNames;

/** A stored profile in a sentence: "@persona (Instagram)". */
export const socialInWords = (name: string, network: Network, names: NetworkNames): string =>
  network === 'other' ? name : `${name} (${names[network]})`;

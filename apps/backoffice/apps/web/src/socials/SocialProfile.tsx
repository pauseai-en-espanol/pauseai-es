import { readSocial } from '@backoffice/domain/socials';

import * as ui from '@/ui/styles';

import type { NetworkNames } from './text';

/**
 * Someone's profile on a social network (PLAN R123): the user name, which opens it, and the network's. One the app no
 * longer reads is shown as it is kept, and opens nothing.
 */
export const SocialProfile = ({
  address,
  networks,
}: {
  address: string;
  networks: NetworkNames;
}) => {
  const social = readSocial(address);
  return social === undefined ? (
    address
  ) : (
    <>
      <a className={ui.link} href={social.address} target="_blank" rel="noopener noreferrer">
        {social.name}
      </a>
      {social.network === 'other' ? null : (
        <span className={ui.hint}>
          {' · '}
          {networks[social.network]}
        </span>
      )}
    </>
  );
};

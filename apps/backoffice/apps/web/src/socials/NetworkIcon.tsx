import type { Network } from '@backoffice/domain/socials';

import { Icon as Drawing } from '@pauseai-es/site-ui/Icon';
import { css } from '@styled-system/css';
import { Globe } from 'lucide-react';

import { Icon } from '@/ui/Icon';

import { NETWORK_ICONS } from './icons';

/** The text's size, in a box as wide as every other icon's, so what follows lines up. */
const mark = css({
  display: 'inline-flex',
  flex: 'none',
  alignItems: 'center',
  justifyContent: 'center',
  width: '4',
  height: '4',
});

/** A network's mark, beside its name and never instead of it (PLAN R61). */
export const NetworkIcon = ({ network }: { network: Network | 'discord' }) => (
  <span className={mark}>
    {network === 'other' ? (
      <Icon icon={Globe} />
    ) : (
      <Drawing drawing={NETWORK_ICONS[network]} height={16} />
    )}
  </span>
);

import type { Channel } from '@backoffice/domain/navigation';

import { getTranslator } from '@backoffice/i18n/messages';

/** A channel's name, for the icon it becomes in a menu saved while it had none (`currentNavigation`). */
export const channelName = (channel: Channel): string =>
  getTranslator()(`content.navigation.channels.${channel}`);

import type { Staff } from '@/session';

/** Who works on the site's content (content spec §2): Redacción, Publicación and admins. */
export const canWriteContent = (me: Staff): boolean =>
  me.staff.roles.some((role) => role === 'admin' || role === 'redaccion' || role === 'publicacion');

/** Who decides what the site shows: Publicación and admins. */
export const canPublish = (me: Staff): boolean =>
  me.staff.roles.some((role) => role === 'admin' || role === 'publicacion');

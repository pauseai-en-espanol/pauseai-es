import type { Staff } from '@/session';

/**
 * Who works on the site's content (content spec §2): Redacción and Publicación, by those roles alone. An admin who
 * works on it holds one of them too (PLAN R105), so what Equipo offers is what the menu and these pages do.
 */
export const canWriteContent = (me: Staff): boolean =>
  me.staff.roles.some((role) => role === 'redaccion' || role === 'publicacion');

/** Who decides what the site shows: Publicación. */
export const canPublish = (me: Staff): boolean => me.staff.roles.includes('publicacion');

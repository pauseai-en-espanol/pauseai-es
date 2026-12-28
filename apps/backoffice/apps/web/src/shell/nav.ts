import type { StaffRole } from '@/staff-roles';

/** A section of the staff app: its address, and the key of its name under `web.nav`. */
export interface NavItem {
  href: string;
  label:
    | 'today'
    | 'people'
    | 'board'
    | 'add'
    | 'bandeja'
    | 'imports'
    | 'panel'
    | 'census'
    | 'messages'
    | 'mailings'
    | 'next'
    | 'campaigns'
    | 'contacts'
    | 'organisations'
    | 'movements'
    | 'newMovement'
    | 'reports'
    | 'chart'
    | 'years'
    | 'content'
    | 'doubts'
    | 'siteHome'
    | 'images'
    | 'siteMenu'
    | 'feeds'
    | 'notices'
    | 'team';
}

/**
 * A group of sections in the menu, named under `web.nav` (groupOnboarding, groupOutreach, groupBooks, groupContent,
 * groupTeam).
 */
export interface NavGroup {
  id: 'onboarding' | 'outreach' | 'books' | 'content' | 'team';
  items: NavItem[];
}

/**
 * The menu's groups for a staff member's roles (PLAN M5): Onboarding to onboarding staff and admins, Relaciones
 * externas to outreach staff and admins, Cuentas to tesorería and admins (Nuevo movimiento to tesorería only, which
 * alone records; ADR-0006), Web to redacción and publicación (the content spec), Equipo to everyone. Censo is listed
 * only while the census form is configured (CENSUS_URL): with it off there is nothing to send or to read there.
 * Mensajes, the WhatsApp messages the team writes, closes Onboarding, and Correos, the emails to members, after it for
 * admins, who alone send them (PLAN R104). For it, Registro left the menu for a link in Equipo, so an admin's menu still
 * fits a laptop's screen (R95). Ajustes and Salir follow the groups, for everyone.
 */
export const navGroups = (
  roles: readonly StaffRole[],
  { census }: { census: boolean },
): NavGroup[] => {
  const admin = roles.includes('admin');
  const onboarding = admin || roles.includes('onboarding');
  const outreach = admin || roles.includes('outreach');
  const keepsBooks = roles.includes('tesoreria');
  // Not admins as such: an admin who writes or publishes the site holds Redacción or Publicación too (PLAN R105).
  const writesSite = roles.includes('redaccion') || roles.includes('publicacion');
  const groups: NavGroup[] = [];
  if (onboarding) {
    groups.push({
      id: 'onboarding',
      items: [
        { href: '/', label: 'today' },
        { href: '/personas', label: 'people' },
        { href: '/pipeline', label: 'board' },
        { href: '/anadir', label: 'add' },
        { href: '/bandeja', label: 'bandeja' },
        { href: '/importar', label: 'imports' },
        { href: '/panel', label: 'panel' },
        ...(census ? [{ href: '/censo', label: 'census' } as const] : []),
        { href: '/mensajes', label: 'messages' },
        ...(admin ? [{ href: '/correos', label: 'mailings' } as const] : []),
      ],
    });
  }
  if (outreach) {
    groups.push({
      id: 'outreach',
      items: [
        { href: '/siguiente', label: 'next' },
        { href: '/campanas', label: 'campaigns' },
        { href: '/contactos', label: 'contacts' },
        { href: '/organizaciones', label: 'organisations' },
      ],
    });
  }
  if (admin || keepsBooks) {
    groups.push({
      id: 'books',
      items: [
        { href: '/cuentas', label: 'movements' },
        ...(keepsBooks ? [{ href: '/cuentas/nuevo', label: 'newMovement' } as const] : []),
        { href: '/cuentas/informes', label: 'reports' },
        { href: '/cuentas/plan', label: 'chart' },
        { href: '/cuentas/ejercicios', label: 'years' },
      ],
    });
  }
  if (writesSite) {
    // Redirecciones, seldom needed, is a link in Páginas: the longest menus are long already.
    groups.push({
      id: 'content',
      items: [
        { href: '/contenido', label: 'content' },
        { href: '/contenido/dudas', label: 'doubts' },
        { href: '/contenido/portada', label: 'siteHome' },
        { href: '/contenido/imagenes', label: 'images' },
        { href: '/contenido/menu', label: 'siteMenu' },
        { href: '/contenido/fuentes', label: 'feeds' },
        { href: '/contenido/avisos', label: 'notices' },
      ],
    });
  }
  // Registro, admins', is a link in Equipo (PLAN R104).
  groups.push({ id: 'team', items: [{ href: '/equipo', label: 'team' }] });
  return groups;
};

/**
 * The section a page is in: of the menu's addresses, the longest that is the page's or a folder of it (`/` only for
 * itself). So `/cuentas/ejercicios` is Ejercicios, not Movimientos, while an entry's page (`/cuentas/<id>`) and Banco
 * (`/cuentas/banco`, not in the menu) are under Movimientos.
 */
export const currentHref = (path: string, hrefs: readonly string[]): string | undefined =>
  hrefs
    .filter((href) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`)))
    .toSorted((a, b) => b.length - a.length)[0];

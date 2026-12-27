/**
 * The menu, as the current site has it (pauseai-website-es's navItems.ts), without the language switcher and search:
 * the site is in Spanish only, and search comes with the backoffice's (content spec, step C5). The donation link is
 * Global's page until PauseAI España takes its own (PLAN Q6).
 */
export interface NavItem {
  /** A key of messages/es.json's `nav`. */
  label: string;
  href?: string;
  /** Another site: opened as a plain link, never through the site's router. */
  external?: boolean;
  /** Shown as the call to action. */
  action?: boolean;
  children?: NavItem[];
}

export const NAV: readonly NavItem[] = [
  { label: 'about', href: '/nosotros' },
  {
    label: 'debate',
    children: [
      { label: 'pause', href: '/pausa' },
      { label: 'debateEs', href: '/debate' },
    ],
  },
  { label: 'risks', href: '/riesgos' },
  { label: 'news', href: 'https://pauseaispanish.substack.com', external: true },
  {
    label: 'more',
    children: [
      // Another app, served next to the live site: absolute, so a preview of this one links to it too.
      { label: 'talks', href: 'https://pauseai.es/presentaciones/', external: true },
      { label: 'podcast', href: 'https://www.youtube.com/@pauseai-es', external: true },
    ],
  },
  {
    label: 'act',
    action: true,
    children: [
      { label: 'join', href: '/inscripcion' },
      { label: 'events', href: 'https://lu.ma/pauseai-es', external: true },
      { label: 'merch', href: 'https://merchandise.pauseai.es/', external: true },
      { label: 'donate', href: 'https://pauseai.info/donate', external: true },
    ],
  },
];

/** The association's public channels, as the current site's footer lists them. */
export const SOCIAL = [
  { name: 'Correo', href: 'mailto:contacto@pauseai.es' },
  { name: 'WhatsApp', href: 'https://chat.whatsapp.com/KEgD22LEo6xEVvjH4fD8br' },
  { name: 'Discord', href: 'https://discord.gg/2XXWXvErfA' },
  { name: 'X', href: 'https://x.com/pauseai_es' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/pauseai-en-espa%C3%B1ol/' },
  { name: 'TikTok', href: 'https://www.tiktok.com/@pauseai_es' },
  { name: 'Instagram', href: 'https://www.instagram.com/pauseai_es/' },
  { name: 'YouTube', href: 'https://www.youtube.com/@pauseai-es' },
  { name: 'Substack', href: 'https://pauseaispanish.substack.com/' },
  { name: 'Mastodon', href: 'https://mastodon.social/@pauseai_es' },
  { name: 'Spotify', href: 'https://open.spotify.com/show/59tP3Q3B4MS70s58IKnvVe' },
] as const;
export type SocialName = (typeof SOCIAL)[number]['name'];

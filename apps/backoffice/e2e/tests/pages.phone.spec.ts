import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

/** Every section of the staff app, by who sees it: a test each, so they run side by side. */
const SECTIONS = [
  {
    of: 'Onboarding',
    roles: ['admin', 'onboarding'],
    paths: [
      '/',
      '/personas',
      '/pipeline',
      '/anadir',
      '/bandeja',
      '/censo',
      '/mensajes',
      '/panel',
      '/importar',
    ],
  },
  {
    of: 'outreach and the team',
    roles: ['admin', 'outreach'],
    paths: [
      '/siguiente',
      '/campanas',
      '/contactos',
      '/organizaciones',
      '/ajustes',
      '/equipo',
      '/registro',
    ],
  },
  {
    of: 'the site',
    roles: ['publicacion'],
    paths: [
      '/contenido',
      '/contenido/nuevo',
      '/contenido/nuevo?tipo=pagina',
      '/contenido/imagenes',
      '/contenido/menu',
      '/contenido/avisos',
      '/contenido/redirecciones',
    ],
  },
] as const;

for (const { of, roles, paths } of SECTIONS) {
  test(`every section of ${of} fits a phone’s screen without sideways scrolling, and passes axe`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await signedInStaff(page, [...roles]);
    for (const path of paths) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }), path).toBeVisible();
      // The page itself never scrolls sideways; a wide table scrolls inside its own frame.
      const overflow = await page.evaluate<number>(
        'document.documentElement.scrollWidth - document.documentElement.clientWidth',
      );
      expect(overflow, `${path} scrolls sideways by ${overflow}px`).toBeLessThanOrEqual(0);
      await expectAccessible(page);
    }
  });
}

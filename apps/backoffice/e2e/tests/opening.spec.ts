import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

/** A page takes what the server takes: until it's there, something has to say the press was taken. */
test('a page that takes long to open says so, and one that is only another part of it doesn’t', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido');
  const words = page.getByRole('status').filter({ hasText: 'Abriendo la página…' });
  const bar = page.locator('[data-opening]');

  let open = () => {};
  const held = new Promise<void>((resolve) => {
    open = resolve;
  });
  await page.route('**/contenido/imagenes?*', async (route) => {
    // Only the page itself: what Next.js asks for beforehand goes through.
    if (route.request().headers()['next-router-prefetch'] === undefined) {
      await held;
    }
    await route.continue();
  });
  await page
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('link', { name: 'Imágenes' })
    .click();
  await expect(bar).toHaveCSS('opacity', '1');
  await expect(words).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Páginas' })).toBeVisible();
  open();
  await expect(page.getByRole('heading', { level: 1, name: 'Imágenes' })).toBeVisible();
  await expect(bar).toHaveCount(0);
  await expect(words).toHaveCount(0);

  // To the content, on the same page: there's nothing to wait for.
  await page.keyboard.press('Tab');
  await page.getByRole('link', { name: 'Ir al contenido' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contenido$/u);
  await expect(bar).toHaveCount(0);
});

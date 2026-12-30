import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

/**
 * A page's cover (content spec §3): chosen in its editor, seen there as the site will show it, saved with the version
 * and told among its changes; and a section is shared with those of the pages it shows.
 */
test('Redacción gives a page its cover, and its section is seen with it', async ({ page }) => {
  test.setTimeout(60_000);
  page.setDefaultTimeout(10_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const mine = crypto.randomUUID().slice(0, 8);
  const [section, alt] = [`/seccion-${mine}`, `Una portada ${mine}`];
  const write = async (path: string, title: string, body: string) => {
    await page.goto('/contenido/nuevo?tipo=pagina');
    await page.getByLabel('Dirección en la web').fill(path);
    await page.getByLabel('Título', { exact: true }).fill(title);
    await page.getByLabel('Texto', { exact: true }).fill(body);
    await page.getByRole('button', { name: 'Crear' }).click();
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  };
  const field = page.getByRole('group', { name: 'Imagen para tarjetas y redes' });
  const shared = field.getByRole('img', { name: 'Al compartirla' });
  const card = field.getByRole('img', { name: 'En una tarjeta' });

  await write(`${section}/una`, `Una de ${mine}`, 'Un texto.');
  await expect(shared).toContainText(`Una de ${mine}`);
  await expect(shared.locator('img')).toHaveCount(0);
  await expect(card).toHaveCount(0);
  await field.getByRole('button', { name: 'Elegir una imagen' }).click();
  const dialog = page.getByRole('dialog');
  await dialog
    .getByLabel('Subir una nueva')
    .and(page.locator('input'))
    .setInputFiles({ name: 'una.png', mimeType: 'image/png', buffer: await page.screenshot() });
  await dialog.getByLabel('Qué se ve').fill(alt);
  await dialog.getByRole('button', { name: 'Subirla y usarla' }).click();
  await expect(dialog).toBeHidden();

  // Both places it goes, and the point of it that stays in sight in both.
  await field.getByLabel('Qué parte se ve, de arriba abajo').fill('20');
  for (const place of [shared, card]) {
    await expect(place.locator('img')).toHaveCSS('object-position', '50% 20%');
    await expect
      .poll(() =>
        place
          .locator('img')
          .evaluate((one) => (one as unknown as { naturalWidth: number }).naturalWidth),
      )
      .toBeGreaterThan(0);
  }
  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Publicar la última versión' }).click();
  await expect(page.getByText('La web muestra la última versión')).toBeVisible();
  await page.reload();
  await expect(field.getByLabel('Qué parte se ve, de arriba abajo')).toHaveValue('20');

  await field.getByRole('button', { name: 'Quitarla' }).click();
  await expect(field.getByRole('button', { name: 'Elegir una imagen' })).toBeFocused();
  await page.getByRole('button', { name: 'Cambios (1)' }).click();
  await page.getByRole('button', { name: 'En una lista' }).click();
  await expect(page.getByText('Deja de tener imagen.')).toBeVisible();

  // Its section has none: it's shared with its pages', and shows it on their cards.
  await page.reload();
  await write(section, `Sección ${mine}`, '::subpaginas');
  await expect(field.getByText('salen las de las páginas que muestra')).toBeVisible();
  await expect(shared.locator('img')).toHaveCount(1);
  await expect(page.getByRole('group', { name: 'Vista previa' }).locator('li img')).toHaveCSS(
    'object-position',
    '50% 20%',
  );
});

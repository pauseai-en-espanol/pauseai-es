import { asOwner } from '../accounts.js';
import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/**
 * A link to another site that leads nowhere any more (content spec §4), as the nightly look leaves it: it's in Enlaces
 * rotos with where it is, under the text that has it until it's mended, and gone from the list once that is published.
 */
test('a dead link is said where it is, until it’s mended', async ({ page }) => {
  test.setTimeout(30_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const title = `Con un enlace ${tag()}`;
  const gone = `https://ejemplo.test/${tag()}`;
  await page.goto('/contenido/nuevo?tipo=pagina');
  await page.getByLabel('Dirección en la web').fill(`/prueba-${tag()}`);
  await page.getByLabel('Título', { exact: true }).fill(title);
  await page.getByLabel('Texto', { exact: true }).fill(`Lee [esto](${gone}#parte).`);
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await page.getByRole('button', { name: 'Publicar la última versión' }).click();
  await expect(page.getByText('Publicada.', { exact: true })).toBeVisible();
  await asOwner(
    `INSERT INTO app.outside_links (url, checked_at, answer, gone_times, gone_since)
     VALUES ($1, now(), 'gone', 2, now() - interval '1 day')`,
    [gone],
  );

  await page.goto('/contenido');
  await page.getByRole('link', { name: /^Enlaces rotos \(\d+\)$/u }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Enlaces rotos' })).toBeVisible();
  const row = page.getByRole('row').filter({ hasText: gone });
  await expect(row.getByRole('link', { name: gone })).toHaveAttribute('href', gone);
  await expectAccessible(page);
  await row.getByRole('link', { name: title }).click();

  const warning = page.getByRole('region', { name: 'Enlaces que conviene revisar' });
  await expect(warning.getByText('Ya no existe, al menos desde el')).toBeVisible();
  await expectAccessible(page);
  await page.getByLabel('Texto', { exact: true }).fill('Lee [esto](https://ejemplo.test/aqui).');
  await expect(warning).toHaveCount(0);
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);

  await page.goto('/contenido/enlaces');
  await expect(row).toContainText('corregido en el borrador, falta publicarlo');
  await row.getByRole('link', { name: title }).click();
  await page.getByRole('button', { name: 'Publicar la última versión' }).click();
  await expect(page.getByText('Publicada.', { exact: true })).toBeVisible();
  await page.goto('/contenido/enlaces');
  await expect(page.getByRole('heading', { level: 1, name: 'Enlaces rotos' })).toBeVisible();
  await expect(row).toHaveCount(0);
});

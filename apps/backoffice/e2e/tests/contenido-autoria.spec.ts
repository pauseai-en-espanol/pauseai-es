import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

/** How a text was made (content spec §3e): said in the editor, and seen where the site says it. */

test('Publicación says how a page was made, sees it as the site will, and what changes in it', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const mine = crypto.randomUUID().slice(0, 8);
  const title = `Página de prueba ${mine}`;
  await page.goto('/contenido/nuevo');
  const written = page.getByLabel('Cómo se ha escrito');
  const translated = page.getByLabel('Cómo se ha traducido');
  await expect(written).toHaveValue('');
  await page.getByLabel('Dirección en la web').fill(`/prueba-${mine}`);
  await page.getByLabel('Título', { exact: true }).fill(title);
  await page.getByLabel('Texto', { exact: true }).fill('Texto de prueba.');
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('button', { name: 'Guardar versión' })).toBeVisible();

  const preview = page.getByRole('group', { name: 'Vista previa' });
  await expect(preview.getByText('Escrito por humanos')).toHaveCount(0);
  await written.selectOption('Escrito por humanos');
  await expect(preview.getByText('Escrito por humanos')).toBeVisible();
  await translated.selectOption('Traducido con IA');
  await expect(preview.getByText('Traducido con IA')).toBeVisible();
  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
  await expectAccessible(page);

  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  await page.reload();
  await expect(written).toHaveValue('people');
  await expect(translated).toHaveValue('ai');

  await page.getByRole('button', { name: /^Cambios/u }).click();
  const changes = page.getByRole('region', { name: 'Cambios' });
  await expect(changes.getByText('Hay cambios que no se ven en la página.')).toBeVisible();
  await changes.getByRole('button', { name: 'En una lista' }).click();
  await expect(changes.getByRole('listitem')).toHaveCount(2);
  await expect(changes.getByRole('listitem').first()).toContainText('Escrito por humanos');
  await expectAccessible(page);

  await page.goto('/contenido');
  await expect(page.getByRole('row', { name: new RegExp(title, 'u') })).toContainText(
    'Escrito por humanos. Traducido con IA',
  );
});

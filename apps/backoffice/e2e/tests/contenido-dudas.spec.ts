import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/**
 * Dudas (content spec §3d): Redacción writes one with its own fields, sees it as the site would show it and sees what
 * a later version changes; and the page that has them all shows them, to look through, in its preview.
 */
test('a doubt is written, seen as the site shows it and changed, and a page looks through them', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  await page.goto('/contenido/dudas');
  await expect(page.getByRole('heading', { level: 1, name: 'Dudas' })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('link', { name: 'Nueva duda' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nueva duda' })).toBeVisible();

  const mark = tag();
  const question = `¿Una duda de prueba ${mark}?`;
  const theme = `Tema ${mark}`;
  const address = page.getByLabel('Dirección en la web');
  await expect(address).toHaveValue(/^\/.*\/$/u);
  await address.fill(`/dudas-${mark}/una`);
  await page.getByLabel('Pregunta').fill(question);
  await page.getByLabel('Cómo se suele decir').fill('Bastaría con desenchufarla.');
  // Its theme is one there is or a new one; with none there yet there's only the second.
  const choice = page.getByRole('combobox', { name: 'Tema', exact: true });
  if ((await choice.count()) > 0) {
    await choice.selectOption({ label: 'Otro tema…' });
    await page.getByLabel('Nombre del tema').fill(theme);
  } else {
    await page.getByLabel('Tema', { exact: true }).fill(theme);
  }
  const answer = page.getByLabel('Respuesta corta');
  await answer.fill('No **basta**.\n\n::dudas');
  await expect(
    page.getByText('Línea 3: aquí no van bloques. «dudas» puede ir en la respuesta larga.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'aquí no van bloques' })).toBeVisible();
  await answer.fill('No **basta** con eso.');
  await expect(page.getByText('Lleva 4.')).toBeVisible();
  await page.getByLabel('Respuesta larga').fill('# Por qué\n\nPorque no.');
  await page.getByLabel('Fuentes').fill('- [Una fuente](https://ejemplo.test/fuente), 2026');
  await page.getByLabel('Palabras para encontrarla').fill(`interruptor${mark}`);

  const preview = page.getByRole('region', { name: 'Vista previa' });
  await expect(preview.getByRole('heading', { name: question })).toBeVisible();
  await expect(preview.getByText('Se suele decir: «Bastaría con desenchufarla.»')).toBeVisible();
  await expect(preview.getByRole('heading', { name: 'Por qué' })).toBeVisible();
  await expect(preview.getByRole('heading', { name: 'Fuentes' })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: question })).toBeVisible();

  // Its page is under Dudas in the menu, though its address is a page's.
  await expect(page.getByRole('link', { name: 'Dudas', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.getByRole('button', { name: 'Publicar la última versión' }).click();
  await expect(page.getByText('Publicada.', { exact: true })).toBeVisible();
  await page.getByLabel('Respuesta corta').fill('No **basta** con aquello.');
  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
  await page.getByRole('button', { name: 'Cambios (1)' }).click();
  const changes = page.getByRole('region', { name: 'Cambios' });
  await expect(changes.getByRole('article').getByRole('deletion')).toContainText('eso');
  await expectAccessible(page);
  await changes.getByRole('button', { name: 'En una lista' }).click();
  await expect(changes.getByText('Respuesta corta')).toBeVisible();
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();

  // Its list has it under its theme; Páginas hasn't.
  await page.goto('/contenido/dudas');
  const row = page
    .getByRole('region', { name: theme })
    .getByRole('row', { name: new RegExp(mark, 'u') });
  await expect(row).toContainText('Publicada, con cambios sin publicar');
  await expectAccessible(page);
  await page.goto('/contenido');
  await expect(page.getByRole('heading', { level: 1, name: 'Páginas' })).toBeVisible();
  await expect(page.getByRole('row', { name: new RegExp(mark, 'u') })).toHaveCount(0);

  // The page that looks through them, as it's written: Enter in its search sends nothing.
  await page.goto('/contenido/nuevo');
  await page.getByLabel('Título').fill('Dudas de prueba');
  await page.getByLabel('Texto', { exact: true }).fill(`::dudas{temas="${theme}"}`);
  const search = preview.getByRole('searchbox', { name: 'Busca una duda' });
  await search.fill(`interruptor${mark}`);
  await search.press('Enter');
  await expect(preview.getByRole('status')).toHaveText('1 duda');
  await expect(page.getByText('Escribe la dirección.')).toHaveCount(0);
  await preview.getByText(question).click();
  await expect(preview.getByText('No basta con eso.')).toBeVisible();
  await search.fill(`zzz${mark}`);
  await expect(preview.getByRole('status')).toContainText('Ninguna duda tiene esas palabras.');
  await preview.getByRole('button', { name: 'Una al azar' }).click();
  await expect(search).toHaveValue('');
  await expect(preview.locator('details[open]')).toHaveCount(1);
  await expect(preview.locator('details[open] summary')).toBeFocused();
  await expectAccessible(page);
});

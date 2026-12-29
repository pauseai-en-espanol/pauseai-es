import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/**
 * The doubts (content spec §3d): a page that shows them has its own themes, added, renamed, ordered and taken off where
 * it's edited; a doubt is written under one of them with its own fields, seen as the site would show it, and changed;
 * and the page looks through its doubts in its preview.
 */
test('a page has its themes and its doubts, and a doubt is written, seen as the site shows it and changed', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const mark = tag();
  const theme = `Tema ${mark}`;

  // What is new is a page or a doubt, chosen first.
  await page.goto('/contenido');
  await page.getByRole('link', { name: 'Nueva página o duda' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '¿Qué quieres crear?' })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('link', { name: 'Página', exact: true }).click();
  await page.getByLabel('Dirección en la web').fill(`/dudas-${mark}`);
  await page.getByLabel('Título', { exact: true }).fill(`Dudas de prueba ${mark}`);
  await page.getByLabel('Texto', { exact: true }).fill('::dudas');
  await page.getByRole('button', { name: 'Crear' }).click();

  // Its themes: two, the second moved up, renamed, and one taken off.
  const themes = page.getByRole('region', { name: 'Temas y dudas' });
  await expect(themes.getByText('Esta página no tiene temas todavía.')).toBeVisible();
  await expect(themes.getByRole('link', { name: 'Nueva duda' })).toHaveCount(0);
  const add = async (name: string) => {
    await themes.getByLabel('Añadir un tema').fill(name);
    await themes.getByRole('button', { name: 'Añadir', exact: true }).click();
    await expect(themes.getByRole('heading', { level: 3, name })).toBeVisible();
  };
  await add('Sobra');
  await add('Antes de tiempo');
  await themes.getByLabel('Añadir un tema').fill('sobra');
  await themes.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(themes.getByRole('alert').filter({ hasText: 'ya tiene un tema' })).toBeVisible();
  const up = themes.getByRole('button', { name: 'Subir «Antes de tiempo»' });
  await up.click();
  await expect(page.getByText('«Antes de tiempo», ahora en el puesto 1 de 2.')).toBeAttached();
  await expect(themes.getByRole('heading', { level: 3 })).toHaveText(['Antes de tiempo', 'Sobra']);
  await expect(up).toBeFocused();
  await expect(up).toHaveAttribute('aria-disabled', 'true');
  await themes.getByRole('button', { name: 'Renombrar «Antes de tiempo»' }).click();
  await expect(themes.getByLabel('Nombre del tema')).toBeFocused();
  await expectAccessible(page);
  await themes.getByLabel('Nombre del tema').fill(theme);
  await themes.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(themes.getByRole('button', { name: `Renombrar «${theme}»` })).toBeFocused();
  await themes.getByRole('button', { name: 'Quitar «Sobra»' }).click();
  await themes.getByRole('button', { name: 'Sí, quitarlo' }).click();
  await expect(themes.getByRole('heading', { level: 3 })).toHaveText([theme]);

  // A doubt of this page, its address under it.
  await themes.getByRole('link', { name: 'Nueva duda' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nueva duda' })).toBeVisible();
  const question = `¿Una duda de prueba ${mark}?`;
  const address = page.getByLabel('Dirección en la web');
  await expect(address).toHaveValue(`/dudas-${mark}/`);
  await address.fill(`/dudas-${mark}/una`);
  await page.getByLabel('Pregunta').fill(question);
  await page.getByLabel('Cómo se suele decir').fill('Bastaría con desenchufarla.');
  const answer = page.getByLabel('Respuesta corta', { exact: true });
  await answer.fill('No **basta**.\n\n::dudas');
  await expect(
    page.getByText('Línea 3: aquí no van bloques. «dudas» puede ir en la respuesta larga.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Elige un tema.' })).toBeVisible();
  const choice = page.getByRole('combobox', { name: 'Tema', exact: true });
  await choice.selectOption({ label: theme });
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'aquí no van bloques' })).toBeVisible();
  await answer.fill('No **basta** con eso.');
  await expect(page.getByText('Lleva 4.')).toBeVisible();
  await page.getByLabel('Respuesta larga', { exact: true }).fill('# Por qué\n\nPorque no.');
  await page
    .getByLabel('Fuentes', { exact: true })
    .fill('- [Una fuente](https://ejemplo.test/fuente), 2026');
  await page.getByLabel('Palabras para encontrarla').fill(`interruptor${mark}`);

  const preview = page.getByRole('region', { name: 'Vista previa' });
  await expect(preview.getByRole('heading', { name: question })).toBeVisible();
  await expect(preview.getByText('Se suele decir: «Bastaría con desenchufarla.»')).toBeVisible();
  await expect(preview.getByRole('heading', { name: 'Por qué' })).toBeVisible();
  await expect(preview.getByRole('heading', { name: 'Fuentes' })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: question })).toBeVisible();

  await page.getByRole('button', { name: 'Publicar la última versión' }).click();
  await expect(page.getByText('Publicada.', { exact: true })).toBeVisible();
  await page.getByLabel('Respuesta corta', { exact: true }).fill('No **basta** con aquello.');
  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
  await page.getByRole('button', { name: 'Cambios (1)' }).click();
  const changes = page.getByRole('region', { name: 'Cambios' });
  await expect(changes.getByRole('article').getByRole('deletion')).toContainText('eso');
  await expectAccessible(page);
  await changes.getByRole('button', { name: 'En una lista' }).click();
  await expect(changes.getByText('Respuesta corta')).toBeVisible();
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();

  // Páginas says its page has it, and how many wait; the page has it under its theme, which stays while it does.
  await page.goto('/contenido');
  const row = page.getByRole('row', { name: new RegExp(mark, 'u') });
  await expect(row).toHaveCount(1);
  await row.getByRole('link', { name: '1 duda, 1 con algo sin publicar' }).click();
  await expect(themes.getByRole('button', { name: `Quitar «${theme}»` })).toHaveCount(0);
  await themes.locator('summary', { hasText: '1 duda' }).click();
  await expect(themes.getByRole('row', { name: new RegExp(question, 'u') })).toContainText(
    'Publicada, con cambios sin publicar',
  );
  await expectAccessible(page);

  // The page looks through them, as it's written: Enter in its search sends nothing.
  const search = preview.getByRole('searchbox', { name: 'Busca una duda' });
  await search.fill(`interruptor${mark}`);
  await search.press('Enter');
  await expect(preview.getByRole('status')).toHaveText('1 duda');
  await expect(page.getByText('Versión guardada.')).toHaveCount(0);
  await preview.getByText(question).click();
  await expect(preview.getByText('No basta con eso.')).toBeVisible();
  await search.fill(`zzz${mark}`);
  await expect(preview.getByRole('status')).toContainText('Ninguna duda tiene esas palabras.');
  await preview.getByRole('button', { name: 'Una al azar' }).click();
  await expect(search).toHaveValue('');
  await expect(preview.locator('details[open]')).toHaveCount(1);
  await expect(preview.locator('details[open] summary')).toBeFocused();
  await expectAccessible(page);

  // Its description is under its title, unless its box says not.
  await page.getByLabel('Descripción', { exact: true }).fill('De qué va esto.');
  await expect(preview.getByText('De qué va esto.')).toBeVisible();
  await page.getByLabel('Mostrar la descripción bajo el título').uncheck();
  await expect(preview.getByText('De qué va esto.')).toHaveCount(0);
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Mostrar la descripción bajo el título')).not.toBeChecked();
});

test('Redacción adds a theme, and leaves their names and their order to Publicación', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  const mark = tag();
  await page.goto('/contenido/nuevo?tipo=pagina');
  await page.getByLabel('Dirección en la web').fill(`/dudas-${mark}`);
  await page.getByLabel('Título', { exact: true }).fill(`Dudas de prueba ${mark}`);
  await page.getByLabel('Texto', { exact: true }).fill('::dudas');
  await page.getByRole('button', { name: 'Crear' }).click();
  const themes = page.getByRole('region', { name: 'Temas y dudas' });
  await expect(themes).toContainText('Solo Publicación cambia el nombre y el orden');
  await themes.getByLabel('Añadir un tema').fill('Uno');
  await themes.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(themes.getByRole('heading', { level: 3, name: 'Uno' })).toBeVisible();
  await expect(themes.getByRole('button')).toHaveText(['Añadir']);
});

test('the addresses Dudas had lead to where they are now', async ({ page }) => {
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/dudas');
  await expect(page.getByRole('heading', { level: 1, name: 'Páginas' })).toBeVisible();
  await page.goto('/contenido/dudas/nueva');
  await expect(page.getByRole('heading', { level: 1, name: 'Nueva duda' })).toBeVisible();
});

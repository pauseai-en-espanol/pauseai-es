import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/**
 * A section seen as questions (content spec §3d): it has its own themes, added, renamed, ordered and taken off where
 * it's edited; a question is written under one of them with what it answers, seen as the site would show it, and
 * changed; and the section looks through them in its preview.
 */
test('a section has its themes and its questions, and one is written, seen as the site shows it and changed', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const mark = tag();
  const theme = `Tema ${mark}`;

  await page.goto('/contenido/nuevo');
  await page.getByLabel('Dirección en la web').fill(`/dudas-${mark}`);
  await page.getByLabel('Título', { exact: true }).fill(`Dudas de prueba ${mark}`);
  // It's a section by showing the pages under it: a button puts them there, and the preview has how they're seen.
  await page.getByRole('button', { name: 'Páginas de la sección' }).click();
  await expect(page.getByLabel('Texto', { exact: true })).toHaveValue('::subpaginas');
  const preview = page.getByRole('region', { name: 'Vista previa' });
  const view = preview.getByRole('group', { name: 'Como tarjetas o como preguntas' });
  await expect(view.getByRole('button', { name: 'Tarjetas' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await view.getByRole('button', { name: 'Preguntas' }).click();
  await expect(page.getByLabel('Texto', { exact: true })).toHaveValue(
    '::subpaginas{como="preguntas"}',
  );
  await page.getByRole('button', { name: 'Crear' }).click();

  // Its themes: two, the second moved up, renamed, and one taken off.
  const themes = page.getByRole('region', { name: 'Páginas de esta sección' });
  const names = themes.getByRole('list').first().getByRole('heading', { level: 3 });
  const add = async (name: string) => {
    await themes.getByLabel('Añadir un tema').fill(name);
    await themes.getByRole('button', { name: 'Añadir', exact: true }).click();
    await expect(names.filter({ hasText: name })).toBeVisible();
  };
  await add('Sobra');
  await add('Antes de tiempo');
  await themes.getByLabel('Añadir un tema').fill('sobra');
  await themes.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(themes.getByRole('alert').filter({ hasText: 'ya tiene un tema' })).toBeVisible();
  const up = themes.getByRole('button', { name: 'Subir «Antes de tiempo»' });
  await up.click();
  await expect(page.getByText('«Antes de tiempo», ahora en el puesto 1 de 2.')).toBeAttached();
  await expect(names).toHaveText(['Antes de tiempo', 'Sobra']);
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
  await expect(names).toHaveText([theme]);

  // A question of this section, its address under it.
  await themes.getByRole('link', { name: 'Nueva página en esta sección' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nueva página' })).toBeVisible();
  const where = page.getByLabel('Dónde va');
  await expect(where).toHaveValue(`/dudas-${mark}`);
  const question = `¿Una pregunta de prueba ${mark}?`;
  const address = page.getByLabel('Dirección en la web');
  await expect(address).toHaveValue(`/dudas-${mark}/`);
  await address.fill(`/dudas-${mark}/una`);
  await page.getByLabel('Pregunta', { exact: true }).fill(question);
  await page.getByLabel('Cómo se suele decir').fill('Bastaría con desenchufarla.');
  const answer = page.getByLabel('Respuesta corta', { exact: true });
  await answer.fill('No **basta**.\n\n::subpaginas');
  await expect(
    page.getByText(
      'Línea 3: aquí no van bloques. «subpaginas» puede ir en el texto largo de la página.',
    ),
  ).toBeVisible();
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

  // Páginas says its section has it, and how many wait; the section has it under its theme, which stays while it does.
  await page.goto('/contenido');
  const row = page.getByRole('row', { name: new RegExp(mark, 'u') });
  await expect(row).toHaveCount(1);
  await row.getByRole('link', { name: '1 pregunta, 1 con algo sin publicar' }).click();
  await expect(themes.getByRole('button', { name: `Quitar «${theme}»` })).toHaveCount(0);
  await themes.locator('summary', { hasText: '1 página' }).click();
  await expect(themes.getByRole('row', { name: new RegExp(question, 'u') })).toContainText(
    'Publicada, con cambios sin publicar',
  );
  await expectAccessible(page);

  // The section looks through them, as it's written: Enter in its search sends nothing.
  const search = preview.getByRole('searchbox', { name: 'Busca una pregunta' });
  await search.fill(`interruptor${mark}`);
  await search.press('Enter');
  const found = preview.getByRole('status').filter({ hasText: /pregunta/u });
  await expect(found).toHaveText('1 pregunta');
  await expect(page.getByText('Versión guardada.')).toHaveCount(0);
  await preview.locator('summary', { hasText: question }).click();
  await expect(preview.getByText('No basta con eso.')).toBeVisible();
  await search.fill(`zzz${mark}`);
  await expect(found).toContainText('Ninguna pregunta tiene esas palabras.');
  await preview.getByRole('button', { name: 'Una al azar' }).click();
  await expect(search).toHaveValue('');
  await expect(preview.locator('details[open]')).toHaveCount(1);
  await expect(preview.locator('details[open] summary')).toBeFocused();
  // From the top, where the bar that stays in sight covers nothing.
  await page.evaluate('scrollTo(0, 0)');
  await expectAccessible(page);

  // Its description is under its title, and the site's search finds it, unless their boxes say not.
  await page.getByLabel('Descripción', { exact: true }).fill('De qué va esto.');
  await expect(preview.getByText('De qué va esto.')).toBeVisible();
  await page.getByLabel('Mostrar la descripción bajo el título').uncheck();
  await expect(preview.getByText('De qué va esto.')).toHaveCount(0);
  const findable = page.getByLabel('Que se encuentre en el buscador de la web y en Google');
  await expect(findable).toBeChecked();
  await findable.uncheck();
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Mostrar la descripción bajo el título')).not.toBeChecked();
  await expect(findable).not.toBeChecked();
});

test('Redacción adds a theme, and leaves their names and their order to Publicación', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  const mark = tag();
  await page.goto('/contenido/nuevo');
  await page.getByLabel('Dirección en la web').fill(`/dudas-${mark}`);
  await page.getByLabel('Título', { exact: true }).fill(`Dudas de prueba ${mark}`);
  await page.getByLabel('Texto', { exact: true }).fill('::subpaginas');
  await page.getByRole('button', { name: 'Crear' }).click();
  const themes = page.getByRole('region', { name: 'Páginas de esta sección' });
  await expect(themes).toContainText('Solo Publicación cambia el nombre y el orden');
  await themes.getByLabel('Añadir un tema').fill('Uno');
  await themes.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(themes.getByRole('heading', { level: 3, name: 'Uno' })).toBeVisible();
  await expect(themes.getByRole('button')).toHaveText(['Añadir']);
});

/** Any section may have what only Dudas had: themes, and the texts folded under a page that few have. */
test('a section of cards has themes too, and its pages a short answer and sources where they want them', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const mark = tag();
  await page.goto('/contenido/nuevo');
  await page.getByLabel('Dirección en la web').fill(`/guias-${mark}`);
  await page.getByLabel('Título', { exact: true }).fill(`Guías de prueba ${mark}`);
  await page.getByLabel('Texto', { exact: true }).fill('::subpaginas');
  await page.getByRole('button', { name: 'Crear' }).click();
  const own = page.getByRole('region', { name: 'Páginas de esta sección' });
  await own.getByLabel('Añadir un tema').fill('Para empezar');
  await own.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(own.getByRole('heading', { level: 3, name: 'Para empezar' })).toBeVisible();

  // Where it goes is chosen on the form, which then starts its address with the section's.
  const write = async (name: string, theme?: string) => {
    await page.goto('/contenido/nuevo');
    await page.getByLabel('Dirección en la web').fill(name);
    await page.getByLabel('Dónde va').selectOption({ label: `Guías de prueba ${mark}` });
    await expect(page.getByLabel('Dirección en la web')).toHaveValue(`/guias-${mark}/${name}`);
    await page.getByLabel('Título', { exact: true }).fill(`Guía ${name} ${mark}`);
    await page.getByLabel('Texto', { exact: true }).fill('El texto.');
    if (theme !== undefined) {
      await page.getByRole('combobox', { name: 'Tema', exact: true }).selectOption({
        label: theme,
      });
    }
  };
  await write('primera', 'Para empezar');
  await expect(page.getByLabel('Respuesta corta', { exact: true })).toBeHidden();
  await page.locator('summary', { hasText: 'Respuesta corta, fuentes y palabras' }).click();
  await page.getByLabel('Fuentes', { exact: true }).fill('- Una fuente de ejemplo');
  const preview = page.getByRole('region', { name: 'Vista previa' });
  await expect(preview.getByRole('heading', { name: 'Fuentes' })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Crear' }).click();
  // What it has is open from then on.
  await expect(page.getByLabel('Fuentes', { exact: true })).toBeVisible();
  for (const name of ['segunda', 'tercera']) {
    await write(name);
    await page.getByRole('button', { name: 'Crear' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: `Guía ${name} ${mark}` }),
    ).toBeVisible();
  }

  // The section's own screen: the one of the theme, and the two of none, which change places between them.
  await page.goto('/contenido');
  await page.getByRole('link', { name: `Guías de prueba ${mark}` }).click();
  const cards = preview.getByRole('heading', { level: 4 });
  await expect(cards).toHaveText(['Para empezar', 'Otros temas']);
  const titles = preview.getByRole('heading', { level: 5 });
  await expect(titles).toHaveText([/primera/u, /segunda/u, /tercera/u]);
  await preview.getByRole('button', { name: `Subir «Guía tercera ${mark}»` }).click();
  await expect(titles).toHaveText([/primera/u, /tercera/u, /segunda/u]);
  await expect(
    preview.getByRole('button', { name: `Subir «Guía tercera ${mark}»` }),
  ).toHaveAttribute('aria-disabled', 'true');
  await expectAccessible(page);

  // As questions it's the same order, moved from a list of their titles.
  await preview.getByRole('button', { name: 'Preguntas', exact: true }).click();
  await preview.locator('summary', { hasText: 'Cambiar el orden' }).click();
  await preview.getByRole('button', { name: `Bajar «Guía tercera ${mark}»` }).click();
  await expect(page.getByLabel('Texto', { exact: true })).toHaveValue(
    '::subpaginas{como="preguntas" orden="primera, segunda, tercera"}',
  );
  await expectAccessible(page);
});

test('the addresses Dudas had lead to where they are now', async ({ page }) => {
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/dudas');
  await expect(page.getByRole('heading', { level: 1, name: 'Páginas' })).toBeVisible();
  await page.goto('/contenido/dudas/nueva');
  await expect(page.getByRole('heading', { level: 1, name: 'Nueva página' })).toBeVisible();
});

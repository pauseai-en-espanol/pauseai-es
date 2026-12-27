import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/**
 * Páginas (content spec, step C2): Redacción writes a page, seeing what the site would refuse and the
 * page as the site would show it as it types, and saves a second version, but publishes nothing; Publicación shows the
 * latest version on the site, then the earlier one again, and withdraws it.
 */
test('Redacción writes a page and saves a version; Publicación publishes it, an earlier version again, and withdraws it', async ({
  page,
  newContext,
}) => {
  // Two people sign in and enrol a second factor: room for a busy runner.
  test.setTimeout(60_000);
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido');
  await expect(page.getByRole('heading', { level: 1, name: 'Páginas' })).toBeVisible();
  await page.getByRole('link', { name: 'Nueva página' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nueva página' })).toBeVisible();

  const path = `/prueba-${tag()}`;
  const title = `Página de prueba ${tag()}`;
  await page.getByLabel('Dirección en la web').fill(path);
  await page.getByLabel('Título').fill(title);
  const body = page.getByLabel('Texto', { exact: true });
  await body.fill('Primer párrafo.\n\n<div class="info-box">Algo</div>');
  await expect(
    page.getByText(
      'Línea 3: lleva HTML, que la web no muestra. Usa Markdown o uno de los bloques.',
    ),
  ).toBeVisible();
  await body.fill(
    'Primer párrafo, a las 10:30.\n\n:::recuadro{titulo="¿Qué es la interpretabilidad?"}\nTexto del recuadro.\n:::\n\n::formulario-inscripcion',
  );
  const preview = page.getByRole('region', { name: 'Vista previa' });
  await expect(preview.getByText('¿Qué es la interpretabilidad?')).toBeVisible();
  await expect(preview.getByText('Primer párrafo, a las 10:30.')).toBeVisible();
  await expect(preview.getByText('Aquí va el formulario de inscripción.')).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Crear' }).click();

  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  const itemUrl = page.url();
  await expect(page.getByText('La web no la muestra.')).toBeVisible();
  await expect(page.getByText('Solo Publicación publica y retira.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Publicar la última versión' })).toHaveCount(0);

  await page.getByLabel('Texto', { exact: true }).fill('Primer párrafo, corregido.');
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  const versions = page.getByRole('region', { name: 'Versiones' }).getByRole('listitem');
  await expect(versions).toHaveCount(2);
  await expectAccessible(page);

  // Publicación, in a browser of its own.
  const other = await (await newContext()).newPage();
  await signedInStaff(other, ['publicacion']);
  await other.goto(itemUrl);
  await other.getByRole('button', { name: 'Publicar la última versión' }).click();
  await expect(other.getByText('Publicada.', { exact: true })).toBeVisible();
  await expect(other.getByText(/^La web muestra la última versión, desde el /u)).toBeVisible();

  // The first version again, which is how a change is undone.
  await other
    .getByRole('region', { name: 'Versiones' })
    .getByRole('listitem')
    .last()
    .getByRole('link')
    .click();
  await expect(other.getByText('Primer párrafo, a las 10:30.')).toBeVisible();
  await expectAccessible(other);
  await other.getByRole('button', { name: 'Publicar esta versión' }).click();
  await expect(other.getByText('Publicada.', { exact: true })).toBeVisible();
  await other.goto(itemUrl);
  await expect(other.getByText(/^La web muestra una versión anterior, desde el /u)).toBeVisible();

  await other.getByRole('button', { name: 'Retirar de la web' }).click();
  await expect(other.getByText('Retirada de la web.')).toBeVisible();
  await expect(other.getByText('La web no la muestra.')).toBeVisible();
  await expectAccessible(other);

  await other.goto('/contenido');
  await expect(other.getByRole('row', { name: new RegExp(title, 'u') })).toContainText(
    'Sin publicar',
  );
});

/** The content is its roles' alone (PLAN R105): an admin has none of it until they hold one of the two. */
test('an admin without Redacción or Publicación is told where to get them, and sees no content', async ({
  page,
}) => {
  await signedInStaff(page, ['admin']);
  await expect(page.getByRole('link', { name: 'Páginas' })).toHaveCount(0);
  for (const path of [
    '/contenido',
    '/contenido/nuevo',
    '/contenido/menu',
    '/contenido/avisos',
    '/contenido/redirecciones',
  ]) {
    await page.goto(path);
    await expect(page.getByText('Administración no los incluye.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Nueva página' })).toHaveCount(0);
  }
  await expectAccessible(page);
  await page.getByRole('link', { name: 'Ir a Equipo' }).click();
  await expect(page).toHaveURL(/\/equipo$/u);
});

/**
 * Moving a page and the redirects (content spec §3, step C3c): Publicación moves a page, and its old address shows
 * among the redirects, leading to the new one; it adds another and removes it, and is told why a redirect from a
 * page's own address can't be. Redacción reads the redirects and adds none.
 */
test('Publicación moves a page, whose old address redirects, and adds and removes a redirect; Redacción only reads them', async ({
  page,
  newContext,
}) => {
  // Two people sign in and enrol a second factor: room for a busy runner.
  test.setTimeout(60_000);
  await signedInStaff(page, ['publicacion']);
  await page.goto('/contenido/nuevo');
  const path = `/prueba-${tag()}`;
  const title = `Página que se mueve ${tag()}`;
  await page.getByLabel('Dirección en la web').fill(path);
  await page.getByLabel('Título').fill(title);
  await page.getByLabel('Texto', { exact: true }).fill('Texto.');
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();

  const moved = `/movida-${tag()}`;
  const address = page.getByRole('region', { name: 'Dirección', exact: true });
  await address.getByLabel('Nueva dirección').fill('Mal');
  await address.getByRole('button', { name: 'Cambiar la dirección' }).click();
  await expect(address.getByRole('alert')).toContainText('dirección');
  await address.getByLabel('Nueva dirección').fill(moved);
  await address.getByRole('button', { name: 'Cambiar la dirección' }).click();
  await expect(
    page.getByText('Dirección cambiada. La anterior redirige a la nueva.'),
  ).toBeVisible();
  await expect(address.getByText(moved, { exact: true })).toBeVisible();
  await expectAccessible(page);

  await page.goto('/contenido');
  await page.getByRole('link', { name: 'Redirecciones' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Redirecciones' })).toBeVisible();
  await expect(page.getByRole('row', { name: new RegExp(`${path} ${moved}`, 'u') })).toBeVisible();

  const old = `/antigua-${tag()}`;
  await page.getByLabel('Dirección antigua').fill(moved);
  await page.getByLabel('Página a la que lleva').fill(path);
  await page.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(
    page.getByText('Esa dirección es la de una página: no puede redirigir.'),
  ).toBeVisible();
  await page.getByLabel('Dirección antigua').fill(old);
  await page.getByLabel('Página a la que lleva').fill(moved);
  await page.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(page.getByText('Redirección añadida.')).toBeVisible();
  const added = page.getByRole('row', { name: new RegExp(`${old} ${moved}`, 'u') });
  await expect(added).toBeVisible();
  await expectAccessible(page);
  await added.getByRole('button', { name: `Quitar la redirección desde ${old}` }).click();
  await expect(
    page.getByText('Redirección quitada. Esa dirección vuelve a no existir.'),
  ).toBeVisible();
  await expect(added).toHaveCount(0);

  // Redacción, in a browser of its own: reads them, adds none, moves nothing.
  const writer = await (await newContext()).newPage();
  await signedInStaff(writer, ['redaccion']);
  await writer.goto('/contenido/redirecciones');
  await expect(
    writer.getByRole('row', { name: new RegExp(`${path} ${moved}`, 'u') }),
  ).toBeVisible();
  await expect(writer.getByText('Solo Publicación añade y quita redirecciones.')).toBeVisible();
  await expect(writer.getByRole('button', { name: /^Quitar/u })).toHaveCount(0);
  await expectAccessible(writer);
});

/**
 * Menú y pie (content spec §3b): Redacción builds a menu with a page of the site's, sees that it won't show until the
 * page is published and what else is missing, orders it by keyboard and saves it, but publishes nothing; Publicación
 * publishes it, and an earlier version again. One menu for the whole site, so this is one test.
 */
test('Redacción prepares the menu and the footer; Publicación publishes them, and an earlier version again', async ({
  page,
  newContext,
}) => {
  test.setTimeout(90_000);
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/nuevo');
  const path = `/prueba-${tag()}`;
  const title = `Página del menú ${tag()}`;
  await page.getByLabel('Dirección en la web').fill(path);
  await page.getByLabel('Título').fill(title);
  await page.getByLabel('Texto', { exact: true }).fill('Texto.');
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();

  await page.getByRole('link', { name: 'Menú y pie' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Menú y pie' })).toBeVisible();
  await expect(page.getByText('Solo Publicación publica el menú y el pie.')).toBeVisible();
  await expectAccessible(page);

  // From an empty menu, whatever an earlier run left.
  const menu = page.getByRole('region', { name: 'Menú', exact: true });
  const entries = menu.locator('ol').first().locator(':scope > li');
  while ((await entries.count()) > 0) {
    const before = await entries.count();
    await entries
      .first()
      .getByRole('button', { name: /^Quitar/u })
      .last()
      .click();
    await expect(entries).toHaveCount(before - 1);
  }
  const add = menu.getByRole('button', { name: 'Añadir un enlace', exact: true });
  await expect(add).toBeFocused();

  // A link with nothing in it isn't saved, and says where it is.
  await add.click();
  await expect(menu.getByRole('textbox', { name: 'Nombre' })).toBeFocused();
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  const problems = page.getByRole('group', { name: 'Hay que corregir:' });
  await expect(problems).toBeFocused();
  await expect(problems).toContainText('Menú, puesto 1: elige una página');
  await expectAccessible(page);

  const name = `Enlace ${tag()}`;
  await menu.getByRole('textbox', { name: 'Nombre' }).fill(name);
  await menu.getByLabel('Lleva a').selectOption({ label: `${title} (${path}), sin publicar` });
  await expect(problems).toHaveCount(0);
  await expect(
    page.getByText(`«${name}» no saldrá en la web hasta que se publique ${path}.`),
  ).toBeVisible();
  const preview = page.getByRole('region', { name: 'Vista previa' });
  await expect(preview.getByText(name)).toHaveCount(0);

  // A group with a link to another site, moved to the front with the keyboard, which keeps the focus.
  await menu.getByRole('button', { name: 'Añadir un grupo' }).click();
  await page.keyboard.type('Más cosas');
  await menu.getByRole('button', { name: 'Añadir un enlace a «Más cosas»' }).click();
  await page.keyboard.type('Otra web');
  const group = menu.getByRole('group', { name: 'Grupo' });
  await group.getByLabel('Lleva a').selectOption({ label: 'Otra dirección' });
  await group.getByLabel('Dirección').fill('https://example.org/algo');
  const up = menu.getByRole('button', { name: 'Subir «Más cosas»' });
  await up.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('«Más cosas», ahora en el puesto 1 de 2.')).toBeAttached();
  await expect(up).toBeFocused();
  await expect(entries.first()).toContainText('Grupo');
  await menu.getByLabel('Botón naranja').selectOption({ label: 'Más cosas' });
  await expect(preview.getByText('example.org/algo')).toBeVisible();
  await expectAccessible(page);
  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);

  // A second version, without the group.
  await menu.getByRole('button', { name: 'Quitar «Más cosas»' }).click();
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();

  // Publicación, in a browser of its own: the draft, then the version before it.
  const other = await (await newContext()).newPage();
  await signedInStaff(other, ['publicacion']);
  await other.goto('/contenido/menu');
  await other.getByRole('button', { name: 'Publicar la última versión' }).click();
  await expect(other.getByText('Menú y pie publicados.')).toBeVisible();
  await expect(other.getByText(/^La web muestra la última versión, desde el /u)).toBeVisible();
  await other
    .getByRole('region', { name: 'Versiones' })
    .getByRole('listitem')
    .nth(1)
    .getByRole('link')
    .click();
  await expect(other.getByText('Más cosas')).toBeVisible();
  await expectAccessible(other);
  await other.getByRole('button', { name: 'Publicar esta versión' }).click();
  await expect(other.getByText('Menú y pie publicados.')).toBeVisible();
  await other.goto('/contenido/menu');
  await expect(other.getByText(/^La web muestra una versión anterior, desde el /u)).toBeVisible();
});

/** Avisos (content spec §3b): Publicación puts a line over the site's menu, changes it and ends it; Redacción reads. */
test('Publicación creates a notice, changes it and ends it; Redacción only reads them', async ({
  page,
  newContext,
}) => {
  test.setTimeout(60_000);
  await signedInStaff(page, ['publicacion']);
  await page.goto('/contenido/avisos');
  await expect(page.getByRole('heading', { level: 1, name: 'Avisos' })).toBeVisible();
  const adding = page.getByRole('region', { name: 'Nuevo aviso' });
  const text = `Protesta de prueba ${tag()}`;
  await adding.getByLabel('Texto').fill(text);
  await adding.getByLabel('Lleva a').selectOption({ label: 'Otra dirección' });
  await adding.getByLabel('Dirección').fill('http://example.org');
  await adding.getByRole('button', { name: 'Crear el aviso' }).click();
  await expect(adding.getByRole('alert')).toContainText('https://');
  await adding.getByLabel('Dirección').fill('https://example.org/protesta');
  await adding.getByLabel('Termina').fill('2020-01-01T10:00');
  await adding.getByRole('button', { name: 'Crear el aviso' }).click();
  await expect(adding.getByRole('alert')).toContainText('después de empezar');
  await adding.getByLabel('Termina').fill('');
  await expectAccessible(page);
  await adding.getByRole('button', { name: 'Crear el aviso' }).click();
  await expect(page.getByText('Aviso creado.')).toBeVisible();

  const listed = page.getByRole('region', { name: 'Todos los avisos' }).getByRole('listitem');
  const mine = listed.filter({ hasText: text });
  await expect(mine).toContainText('En la web');
  await expect(mine).toContainText('Lleva a https://example.org/protesta');

  await mine.getByRole('button', { name: `Cambiar «${text}»` }).click();
  const changed = `${text}, cambiada`;
  const form = listed.filter({ has: page.getByRole('button', { name: 'Guardar' }) });
  await expect(form.getByLabel('Texto')).toBeFocused();
  await form.getByLabel('Texto').fill(changed);
  await expectAccessible(page);
  await form.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Aviso guardado.')).toBeVisible();
  const now = listed.filter({ hasText: changed });

  const reader = await (await newContext()).newPage();
  await signedInStaff(reader, ['redaccion']);
  await reader.goto('/contenido/avisos');
  await expect(reader.getByText(changed)).toBeVisible();
  await expect(reader.getByText('Solo Publicación crea y termina avisos.')).toBeVisible();
  await expect(reader.getByRole('button', { name: /^(?:Cambiar|Terminar)/u })).toHaveCount(0);
  await expectAccessible(reader);

  await now.getByRole('button', { name: `Terminar ya «${changed}»` }).click();
  await now.getByRole('button', { name: 'Terminar ya', exact: true }).click();
  await expect(page.getByText('Aviso terminado.')).toBeVisible();
  await expect(now).toContainText('Terminado');
  await expect(now.getByRole('button')).toHaveCount(0);
});

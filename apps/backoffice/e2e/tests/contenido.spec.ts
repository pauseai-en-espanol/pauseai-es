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
  await page.getByRole('link', { name: 'Nueva página', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nueva página' })).toBeVisible();

  const path = `/prueba-${tag()}`;
  const title = `Página de prueba ${tag()}`;
  await page.getByLabel('Dirección en la web').fill(path);
  await page.getByLabel('Título', { exact: true }).fill(title);
  const body = page.getByLabel('Texto', { exact: true });
  await body.fill('Primer párrafo.\n\n<div class="info-box">Algo</div>');
  await expect(
    page.getByText(
      'Línea 3: lleva HTML, que la web no muestra. Usa Markdown o uno de los bloques.',
    ),
  ).toBeVisible();
  await body.fill(
    'Primer párrafo, a las 10:30.\n\n:::recuadro{titulo="¿Qué es la interpretabilidad?"}\nTexto del recuadro.\n:::\n\n# Qué pedimos\n\nAlgo.\n\n# Cómo ayudar\n\n::formulario-inscripcion',
  );
  const preview = page.getByRole('region', { name: 'Vista previa' });
  await expect(preview.getByRole('heading', { name: title })).toBeVisible();
  await expect(preview.getByText('¿Qué es la interpretabilidad?')).toBeVisible();
  await expect(preview.getByText('Primer párrafo, a las 10:30.')).toBeVisible();
  await expect(preview.getByText('Aquí va el formulario de inscripción.')).toBeVisible();
  await expectAccessible(page);
  // The whole page, within the site; what was written is still there on the way back.
  await page.getByRole('button', { name: 'Vista previa' }).click();
  const onSite = page.getByRole('group', { name: 'La página, dentro de la web' });
  await expect(onSite.getByRole('article').getByText('Texto del recuadro.')).toBeVisible();
  await expectAccessible(page);
  // Its index is beside the text on a computer's screen alone.
  const index = onSite.getByRole('navigation', { name: 'En esta página' });
  await expect(index.getByRole('listitem')).toHaveText(['Qué pedimos', 'Cómo ayudar']);
  await page.getByRole('button', { name: 'Móvil' }).click();
  await expect(onSite.getByRole('heading', { name: 'Cómo ayudar' })).toBeVisible();
  await expect(index).toHaveCount(0);
  await page.getByRole('button', { name: 'Ordenador' }).click();
  await page.getByRole('button', { name: 'Escribir' }).click();
  await expect(page.getByLabel('Dirección en la web')).toHaveValue(path);
  await page.getByRole('button', { name: 'Crear' }).click();

  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  const itemUrl = page.url();
  await expect(page.getByText('La web no la muestra.')).toBeVisible();
  await expect(page.getByText('Solo Publicación publica y retira.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Publicar la última versión' })).toHaveCount(0);

  // Neither the site nor an earlier version to compare with yet.
  await page.getByRole('button', { name: 'Cambios (0)' }).click();
  await expect(page.getByText('Es la única versión guardada')).toBeVisible();
  await expect(page.getByLabel('Comparar con')).toHaveCount(0);
  await page.getByRole('button', { name: 'Escribir' }).click();

  await page.getByLabel('Texto', { exact: true }).fill('Primer párrafo, corregido.');
  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);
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

/** A link to a part of another page is checked as it's written, and again where that part is (content spec §4). */
test('a link to a page’s heading says when it leads nowhere, in both pages', async ({ page }) => {
  await signedInStaff(page, ['redaccion']);
  const write = async (path: string, title: string, body: string) => {
    await page.goto('/contenido/nuevo');
    await page.getByLabel('Dirección en la web').fill(path);
    await page.getByLabel('Título', { exact: true }).fill(title);
    await page.getByLabel('Texto', { exact: true }).fill(body);
  };
  const create = async (title: string) => {
    await page.getByRole('button', { name: 'Crear' }).click();
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  };
  const warnings = page.getByRole('region', { name: 'Enlaces que conviene revisar' });
  const [there, here] = [`/destino-${tag()}`, `/origen-${tag()}`];
  const origin = `Origen ${tag()}`;
  await write(there, `Destino ${tag()}`, '# Los riesgos');
  await create('Destino');
  const target = page.url();

  await write(here, origin, `[Los riesgos](${there}#los-peligros)`);
  await expect(warnings).toContainText('no tiene ningún apartado con esa dirección');
  await page
    .getByLabel('Texto', { exact: true })
    .fill(`[Los riesgos](${there}#los-riesgos)\n\n[Correo](mailto:hola@ejemplo.test)`);
  await expect(warnings.getByRole('listitem')).toHaveText([
    `${there}#los-riesgos: todavía no está publicado. Publícalo antes que esto.`,
  ]);
  await expectAccessible(page);
  await create(origin);

  await page.goto(target);
  await expect(warnings).toHaveCount(0);
  await page.getByLabel('Texto', { exact: true }).fill('# Los peligros');
  await expect(warnings).toContainText(`${origin} enlaza al apartado «#los-riesgos»`);
  await expect(warnings.getByRole('link', { name: origin })).toBeVisible();
});

/** The content is its roles' alone (PLAN R105): an admin has none of it until they hold one of the two. */
test('a section’s pages are put in order in its preview, and saved with its text', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  const section = `/seccion-${tag()}`;
  const create = async (path: string, title: string, body: string) => {
    const answer = await page.request.post('/api/content', {
      headers: { origin: new URL(page.url()).origin },
      data: { kind: 'page', path, title, body, description: null, happenedOn: null, byline: null },
    });
    expect(answer.ok(), await answer.text()).toBe(true);
    return ((await answer.json()) as { id: string }).id;
  };
  const id = await create(section, 'Una sección', 'Antes.\n\n::subpaginas\n\nDespués.');
  await create(`${section}/uno`, 'Ámbito laboral', 'Texto.');
  await create(`${section}/dos`, 'Fake news', 'Texto.');
  await create(`${section}/tres`, 'La carrera', 'Texto.');

  await page.goto(`/contenido/${id}`);
  const body = page.getByLabel('Texto', { exact: true });
  const pages = page.getByRole('region', { name: 'Páginas de esta sección' });
  const titles = pages.getByRole('listitem');
  await expect(titles).toContainText(['Ámbito laboral', 'Fake news', 'La carrera']);
  await expect(titles.first()).toContainText('no sale todavía');
  const up = pages.getByRole('button', { name: 'Subir «La carrera»' });
  await up.focus();
  await page.keyboard.press('Enter');
  await expect(titles).toContainText(['Ámbito laboral', 'La carrera', 'Fake news']);
  await expect(up).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(titles).toContainText(['La carrera', 'Ámbito laboral', 'Fake news']);
  await expect(up).toBeFocused();
  await expect(up).toHaveAttribute('aria-disabled', 'true');
  await expect(pages.getByRole('status')).toHaveText('«La carrera», ahora en el puesto 1 de 3.');
  // At the top it goes no further.
  await page.keyboard.press('Enter');
  const down = pages.getByRole('button', { name: 'Bajar «Ámbito laboral»' });
  await down.click();
  await expect(titles).toContainText(['La carrera', 'Fake news', 'Ámbito laboral']);
  await expect(down).toBeFocused();
  // The rest of the text stays as it was.
  await expect(body).toHaveValue('Antes.\n\n::subpaginas{orden="tres, dos, uno"}\n\nDespués.');
  await expectAccessible(page);

  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  await page.reload();
  await expect(titles).toContainText(['La carrera', 'Fake news', 'Ámbito laboral']);
  // A version already saved is only read.
  await page
    .getByRole('region', { name: 'Versiones' })
    .getByRole('link', { name: /^Versión del/u })
    .first()
    .click();
  await expect(page.getByRole('heading', { level: 2, name: 'Una sección' })).toBeVisible();
  // As the site would show it: its pages aren't published, so they aren't there.
  const version = page.getByRole('article');
  await expect(version.getByText('Después.')).toBeVisible();
  await expect(version.getByText('La carrera')).toHaveCount(0);
  await expect(version.getByRole('button')).toHaveCount(0);
});

/** What a version not published yet would change (content spec §4), from the list to the word, before publishing it. */
test('the list leads to what a page would change on the site, saved or not', async ({ page }) => {
  await signedInStaff(page, ['publicacion']);
  const post = async (path: string, data: object) => {
    const answer = await page.request.post(path, {
      headers: { origin: new URL(page.url()).origin },
      data,
    });
    expect(answer.ok(), await answer.text()).toBe(true);
    return answer.status() === 204 ? {} : ((await answer.json()) as Record<string, string>);
  };
  const title = `Cambiante ${tag()}`;
  const fields = { title, description: null, happenedOn: null, byline: null };
  const body = '# Uno\n\nIgual.\n\n# Dos\n\nLa estafa fué detectada.';
  const path = `/cambia-${tag()}`;
  const { id, revisionId } = await post('/api/content', { kind: 'page', path, ...fields, body });
  await post(`/api/content/${id}/publish`, { revisionId });
  await post(`/api/content/${id}/revisions`, { ...fields, body: body.replace('fué', 'fue') });

  await page.goto('/contenido');
  await page
    .getByRole('row', { name: new RegExp(title, 'u') })
    .getByRole('link', { name: 'Publicada, con cambios sin publicar' })
    .click();
  // Over the page as it would be, and one after another.
  const changes = page.getByRole('region', { name: 'Cambios' });
  await expect(changes.getByRole('article')).toContainText('La estafa Se quita: fué');
  await expect(changes.getByRole('deletion')).toHaveText('Se quita: fué');
  await expect(changes.getByRole('insertion')).toHaveText('Se añade: fue');
  await expectAccessible(page);
  await changes.getByRole('button', { name: 'En una lista' }).click();
  await expect(changes.getByRole('article')).toHaveCount(0);
  await expect(changes.getByRole('listitem')).toHaveCount(1);
  await expect(changes.getByRole('listitem')).toContainText('En «Dos»');
  await expect(changes.getByRole('deletion')).toHaveText('Se quita: fué');
  await expect(changes.getByRole('insertion')).toHaveText('Se añade: fue');
  await expectAccessible(page);

  // What is written and not saved counts too, and survives looking at it.
  await page.getByRole('button', { name: 'Escribir' }).click();
  await page.getByLabel('Descripción', { exact: true }).fill('De qué va.');
  await page.getByRole('link', { name: 'Ver los cambios' }).click();
  await expect(page.getByRole('button', { name: 'Cambios (2)' })).toBeVisible();
  await expect(changes.getByRole('insertion').first()).toHaveText('Se añade: De qué va.');

  await page.goto(`/contenido/${id}?vista=cambios`);
  await page.getByRole('button', { name: 'Publicar la última versión' }).click();
  await expect(page.getByText('Publicada.', { exact: true })).toBeVisible();
  await expect(page.getByText('Nada: el texto es el mismo que muestra la web.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver los cambios' })).toHaveCount(0);

  // An earlier version says what publishing it again would undo.
  await page
    .getByRole('region', { name: 'Versiones' })
    .getByRole('link', { name: /^Versión del/u })
    .last()
    .click();
  await page.getByRole('button', { name: 'Cambios (1)' }).click();
  await expect(page.getByRole('insertion')).toHaveText('Se añade: fué');
  await expectAccessible(page);
});

/** What the assistant and people have saved, before the site shows any of it (content spec §4). */
test('a page the site doesn’t show is compared with the version before, or with any other', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  const fields = { title: `Borrador ${tag()}`, description: null, happenedOn: null, byline: null };
  const post = async (path: string, data: object) => {
    const answer = await page.request.post(path, {
      headers: { origin: new URL(page.url()).origin },
      data,
    });
    expect(answer.ok(), await answer.text()).toBe(true);
    return (await answer.json()) as Record<string, string>;
  };
  const path = `/borrador-${tag()}`;
  const { id } = await post('/api/content', { kind: 'page', path, ...fields, body: 'Uno solo.' });
  for (const body of ['Uno doble.', 'Uno triple.']) {
    await post(`/api/content/${id}/revisions`, { ...fields, body });
  }

  await page.goto(`/contenido/${id}?vista=cambios`);
  const changes = page.getByRole('region', { name: 'Cambios' });
  await expect(changes.getByText('Lo que cambia desde esa versión')).toBeVisible();
  await expect(changes.getByRole('deletion')).toHaveText('Se quita: doble');
  await expect(changes.getByRole('insertion')).toHaveText('Se añade: triple');

  const against = changes.getByLabel('Comparar con');
  await expect(against.getByRole('option')).toHaveCount(3);
  await against.selectOption({ index: 2 });
  await expect(changes.getByRole('deletion')).toHaveText('Se quita: solo');
  await against.selectOption({ index: 0 });
  await expect(
    changes.getByText('Nada: el texto es el mismo que el de esa versión.'),
  ).toBeVisible();

  // One that can't be read says so, and is read when asked again.
  await page.reload();
  await page.route('**/api/content/*/revisions/*', (route) => route.abort(), { times: 1 });
  await against.selectOption({ index: 2 });
  await expect(changes.getByText('No se ha podido leer esa versión.')).toBeVisible();
  await expectAccessible(page);
  await changes.getByRole('button', { name: 'Volver a intentarlo' }).click();
  await expect(changes.getByRole('deletion')).toHaveText('Se quita: solo');
});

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
  await page.getByLabel('Título', { exact: true }).fill(title);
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
  await adding.getByRole('combobox', { name: 'Lleva a' }).click();
  await adding.getByRole('option', { name: 'Otra dirección' }).click();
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

/**
 * Between saving a version and its screen having it, «Publicar la última versión» is still the one before's: it waits,
 * so nobody publishes the old text thinking it's the new one.
 */
test('a page just saved is published as it was saved, never as it was before', async ({ page }) => {
  await signedInStaff(page, ['redaccion', 'publicacion']);
  await page.goto('/contenido/nuevo');
  await page.getByLabel('Dirección en la web').fill(`/prueba-${tag()}`);
  await page.getByLabel('Título', { exact: true }).fill(`Página ${tag()}`);
  const body = page.getByLabel('Texto', { exact: true });
  await body.fill('Lo de antes.');
  await page.getByRole('button', { name: 'Crear' }).click();
  const button = page.getByRole('button', { name: 'Publicar la última versión' });
  await expect(button).toBeVisible();

  const published: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/publish')) {
      published.push(request.url());
    }
  });
  // The screen, slow to be read again.
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    (url) => url.searchParams.has('_rsc'),
    async (route) => {
      await held;
      await route.continue();
    },
  );
  await body.fill('Lo de ahora.');
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await button.dispatchEvent('click');
  release();
  await expect(button).toHaveAttribute('aria-disabled', 'false');
  expect(published).toEqual([]);
  await button.click();
  await expect(page.getByText(/^La web muestra la última versión, desde el /u)).toBeVisible();
});

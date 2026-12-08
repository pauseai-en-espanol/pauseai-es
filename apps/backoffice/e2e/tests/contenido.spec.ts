import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/**
 * Páginas y artículos (content spec, step C2): Redacción writes a page, seeing what the site would refuse and the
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
  await expect(page.getByRole('heading', { level: 1, name: 'Páginas y artículos' })).toBeVisible();
  await page.getByRole('link', { name: 'Nueva página o artículo' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Nueva página o artículo' }),
  ).toBeVisible();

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
  await expect(
    page.getByText('Solo Publicación y administración publican y retiran.'),
  ).toBeVisible();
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

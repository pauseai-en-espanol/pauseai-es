import type { Locator, Page } from '@playwright/test';

import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/** A picture as good as any: this browser's own screen. */
const picture = async (page: Page, name: string) => ({
  name,
  mimeType: 'image/png',
  buffer: await page.screenshot(),
});
const isDrawn = (image: Locator) =>
  image.evaluate((drawn) => (drawn as unknown as { naturalWidth: number }).naturalWidth > 0);

/**
 * Imágenes (content spec §3): Redacción adds pictures to the library, each with what is seen in it, says it better, puts
 * one in a page with its caption, straight from the page another, and deletes only what no page has.
 */
test('Redacción uploads pictures, puts them in a page, and deletes the one no page has', async ({
  page,
}) => {
  test.setTimeout(60_000);
  page.setDefaultTimeout(10_000);
  await signedInStaff(page, ['redaccion']);
  await page.getByRole('link', { name: 'Imágenes' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Imágenes' })).toBeVisible();

  const mine = tag();
  const [march, spare] = [`Una marcha ${mine}`, `Un cartel ${mine}`];
  await page
    .getByLabel('Subir imágenes')
    .and(page.locator('input'))
    .setInputFiles([
      await picture(page, 'marcha.png'),
      await picture(page, 'cartel.png'),
      { name: 'rota.png', mimeType: 'image/png', buffer: Buffer.from('no es una imagen') },
    ]);
  const waiting = page.getByRole('listitem').filter({ has: page.getByLabel('Qué se ve') });
  await expect(waiting).toHaveCount(3);
  await expect.poll(() => isDrawn(waiting.first().locator('img'))).toBe(true);
  await expectAccessible(page);

  // Not one is sent until each is described, or said to only decorate.
  await waiting.nth(0).getByLabel('Qué se ve').fill(march);
  await waiting.nth(1).getByLabel('Qué se ve').fill(spare);
  // Whose they are is written once for all of them, and an address goes with somebody's name.
  const name = `Persona de ejemplo ${mine}`;
  const credit = `Foto: ${name}`;
  await page.getByLabel('Su web o su perfil').fill('https://ejemplo.test/persona');
  await page.getByRole('button', { name: 'Subir las 3' }).click();
  await expect(page.getByLabel('De quién son')).toBeFocused();
  await expect(page.getByText('Escribe de quién es, o quita la dirección de abajo.')).toBeVisible();
  await expectAccessible(page);
  // The word before their name is chosen, a photo's to start (PLAN R124), and the form says how it will be read.
  await expect(page.getByLabel('Palabra delante')).toHaveValue('photo');
  await page.getByLabel('De quién son').fill(name);
  await expect(page.getByText(`se lee «${credit}».`)).toBeVisible();
  await page.getByRole('button', { name: 'Subir las 3' }).click();
  await expect(waiting.nth(2).getByLabel('Qué se ve')).toBeFocused();
  await expect(page.getByText('Escribe qué se ve en ella o marca que solo decora.')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Solo decora' }).nth(2).check();
  await page.getByRole('button', { name: 'Subir las 3' }).click();
  await expect(page.getByText('2 imágenes subidas.')).toBeVisible();
  await expect(page.getByText('Ese archivo no se puede leer como imagen.')).toBeVisible();
  await page.getByRole('button', { name: 'Quitar «rota.png»' }).click();

  await page.getByLabel('Buscar una imagen').fill(`${mine} cartel`);
  await expect(page.getByText('1 imagen', { exact: true })).toBeVisible();
  const card = (alt: string) => page.getByRole('article', { name: alt });
  await expect.poll(() => isDrawn(card(spare).locator('img'))).toBe(true);
  await card(spare).getByRole('button', { name: 'Cambiar qué se ve' }).click();
  await expect(card(spare).getByLabel('Qué se ve')).toBeFocused();
  await card(spare).getByLabel('Qué se ve').fill(`Una pancarta ${mine}`);
  await expect(card(spare).getByLabel('De quién es')).toHaveValue(name);
  await card(spare).getByLabel('De quién es').fill('otra persona');
  await card(spare).getByLabel('Palabra delante').selectOption({ label: 'Ilustración' });
  await card(spare).getByLabel('Su web o su perfil').fill('');
  await card(spare).getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Imagen cambiada.')).toBeVisible();
  await page.getByLabel('Buscar una imagen').fill(mine);
  await expect(
    card(`Una pancarta ${mine}`).getByText('Sale con «Ilustración: otra persona».'),
  ).toBeVisible();
  // And found by whose it is.
  await page.getByLabel('Buscar una imagen').fill(credit);
  await expect(page.getByText('1 imagen', { exact: true })).toBeVisible();
  await expect(card(march)).toBeVisible();
  await expectAccessible(page);

  // In a page: one of the library's, with its caption, where the cursor is.
  await page.goto('/contenido');
  await page.getByRole('link', { name: 'Nueva página' }).click();
  await page.getByRole('link', { name: 'Página', exact: true }).click();
  const title = `Página con fotos ${mine}`;
  await page.getByLabel('Dirección en la web').fill(`/fotos-${mine}`);
  await page.getByLabel('Título', { exact: true }).fill(title);
  const body = page.getByLabel('Texto', { exact: true });
  await body.fill('Primer párrafo.\n\nSegundo párrafo.');
  await body.evaluate((area) => {
    (area as unknown as { selectionStart: number; selectionEnd: number }).selectionEnd = 3;
  });
  await page.getByRole('button', { name: 'Poner una imagen' }).click();
  const dialog = page.getByRole('dialog', { name: 'Poner una imagen' });
  await expect(dialog.getByRole('heading', { name: 'Poner una imagen' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Poner una imagen' })).toBeFocused();
  await page.keyboard.press('Enter');
  await dialog.getByLabel('Buscar una imagen').fill(mine);
  await expect(dialog.getByRole('listitem')).toHaveCount(2);
  await expectAccessible(page);
  await dialog.getByRole('button', { name: march }).click();
  await expect(dialog.getByLabel('Qué se ve')).toHaveValue(march);
  await expect(dialog.getByText(`Sale con «${credit}».`)).toBeVisible();
  await dialog.getByLabel('Pie de foto').fill('Ante [el Congreso](https://ejemplo.test/).');
  await expectAccessible(page);
  await dialog.getByRole('button', { name: 'Ponerla en el texto' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(body).toBeFocused();
  await expect(body).toHaveValue(
    new RegExp(
      `^Primer párrafo\\.\\n\\n!\\[${march}\\]\\(imagen:[\\da-f-]{36} "Ante .*"\\)\\n\\nSegundo párrafo\\.$`,
      'u',
    ),
  );
  const preview = page.getByRole('region', { name: 'Vista previa' });
  await expect.poll(() => isDrawn(preview.getByRole('img', { name: march }))).toBe(true);
  await expect(preview.getByRole('link', { name: 'el Congreso' })).toBeVisible();
  // Under its caption, whose it is, without being written here.
  await expect(preview.getByRole('link', { name: credit })).toHaveAttribute(
    'href',
    'https://ejemplo.test/persona',
  );

  // And a new one, without leaving the page or losing what was written.
  await page.getByRole('button', { name: 'Poner una imagen' }).click();
  await dialog
    .getByLabel('Subir una nueva')
    .and(page.locator('input'))
    .setInputFiles(await picture(page, 'nueva.png'));
  await dialog.getByLabel('Qué se ve').fill(`Una foto nueva ${mine}`);
  await dialog.getByRole('button', { name: 'Subirla y ponerla en el texto' }).click();
  await expect
    .poll(() => isDrawn(preview.getByRole('img', { name: `Una foto nueva ${mine}` })))
    .toBe(true);
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();

  // The library says where each is; only what no page has is deleted.
  await page.goto('/contenido/imagenes');
  await page.getByLabel('Buscar una imagen').fill(mine);
  await expect(card(march).getByRole('link', { name: title })).toBeVisible();
  await expect(card(march).getByRole('button', { name: 'Borrar' })).toHaveCount(0);
  await card(`Una pancarta ${mine}`)
    .getByRole('button', { name: /^Borrar/u })
    .click();
  await page.getByRole('button', { name: 'Sí, borrarla' }).click();
  await expect(page.getByText('Imagen borrada.')).toBeVisible();
  await expect(card(`Una pancarta ${mine}`)).toHaveCount(0);
});

test('the home page’s quotes may have a face, chosen from the library or uploaded', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/portada');
  const panel = page.getByRole('complementary', { name: 'Bloques de la portada' });
  await panel.getByRole('button', { name: 'Añadir un bloque' }).click();
  await panel.getByRole('button', { name: /^Citas/u }).click();
  await panel
    .getByRole('button', { name: /sin escribir/u })
    .first()
    .click();
  await panel.getByRole('button', { name: 'Elegir una imagen' }).click();
  const dialog = page.getByRole('dialog', { name: 'Elegir una imagen' });
  await dialog
    .getByLabel('Subir una nueva')
    .and(page.locator('input'))
    .setInputFiles(await picture(page, 'cara.png'));
  await dialog.getByLabel('Qué se ve').fill(`Persona de ejemplo ${tag()}`);
  await dialog.getByRole('button', { name: 'Subirla y usarla' }).click();
  await expect(panel.getByRole('button', { name: 'Cambiarla' })).toBeVisible();
  await expect.poll(() => isDrawn(panel.locator('img'))).toBe(true);
  await expect.poll(() => isDrawn(page.locator('blockquote footer img').first())).toBe(true);
  await expectAccessible(page);
  await panel.getByRole('button', { name: 'Quitarla' }).click();
  await expect(page.locator('blockquote footer img')).toHaveCount(0);
});

import type { Locator } from '@playwright/test';

import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/** How far a layer is from its place, across it, in % of the scene. */
const offset = (layer: Locator): Promise<number> =>
  layer.evaluate((drawn) => {
    const [own, scene] = [drawn, drawn.parentElement ?? drawn].map((one) =>
      one.getBoundingClientRect(),
    );
    return own && scene ? Math.round(((own.left - scene.left) / scene.width) * 100) : Number.NaN;
  });

/**
 * A scene (content spec §4b): a drawing in layers that moves as whatever it's in goes by, the preview beside the text
 * or the page, and never by itself; still for whoever asks for less motion.
 */
test('a scene moves as the page goes by, and stays still for whoever asks for less motion', async ({
  page,
}) => {
  page.setDefaultTimeout(10_000);
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/imagenes');
  await page
    .getByLabel('Subir imágenes')
    .and(page.locator('input'))
    .setInputFiles([{ name: 'capa.png', mimeType: 'image/png', buffer: await page.screenshot() }]);
  await page.getByRole('checkbox', { name: 'Solo decora' }).check();
  const [added] = await Promise.all([
    page.waitForResponse((answer) => answer.request().method() === 'POST' && answer.ok()),
    page.getByRole('button', { name: 'Subir', exact: true }).click(),
  ]);
  const { id } = (await added.json()) as { id: string };

  await page.goto('/contenido/nuevo?tipo=pagina');
  await page.getByLabel('Dirección en la web').fill(`/escena-${tag()}`);
  await page.getByLabel('Título', { exact: true }).fill('Con una escena');
  const layer = (does: string) => `::capa{imagen="imagen:${id}"${does}}`;
  const text = (paragraphs: number) =>
    Array.from({ length: paragraphs }, (_, index) => `Párrafo ${index}.`).join('\n\n');
  const body = page.getByLabel('Texto', { exact: true });
  await body.fill(`${layer('')}\n\n${text(30)}`);
  await expect(page.getByText('Línea 1: «capa» solo va dentro de «escena».')).toBeVisible();
  const written = (paragraphs: number) =>
    [
      ':::escena{descripcion="Un dibujo que se mueve"}',
      layer(''),
      layer(' hace="entra" por="derecha" cuanto="40"'),
      ':::',
      '',
      text(paragraphs),
    ].join('\n');

  // Beside the text it goes by in its own box.
  const beside = page.getByRole('group', { name: 'Vista previa', exact: true });
  const scene = (within: Locator) => within.getByRole('img', { name: 'Un dibujo que se mueve' });
  const [still, moving] = [0, 1].map((at) => scene(beside).locator('img').nth(at)) as [
    Locator,
    Locator,
  ];
  // Where all of it fits nothing goes by, so it's whole; and it isn't once there is more, with nobody moving it yet.
  await page.setViewportSize({ width: 1280, height: 2600 });
  await body.fill(written(2));
  await expect(moving).toBeVisible();
  await expect.poll(() => offset(moving)).toBe(0);
  await body.fill(written(150));
  await expect.poll(() => offset(moving)).toBe(40);
  await page.setViewportSize({ width: 1280, height: 720 });
  await body.fill(written(30));
  await expect(beside.getByText('Párrafo 30.', { exact: true })).toHaveCount(0);
  await expect.poll(() => offset(moving)).toBe(40);
  expect(await offset(still)).toBe(0);
  await expectAccessible(page);
  await beside.evaluate((box) => {
    box.scrollTop = box.scrollHeight;
  });
  await expect.poll(() => offset(moving)).toBe(0);
  await beside.evaluate((box) => {
    box.scrollTop = 0;
  });
  await expect.poll(() => offset(moving)).toBe(40);

  // On a narrower screen that box is as tall as it needs, under the text, and it's the window that goes by.
  await page.setViewportSize({ width: 800, height: 720 });
  await page.getByRole('heading', { level: 1 }).scrollIntoViewIfNeeded();
  await expect.poll(() => offset(moving)).toBe(40);
  await beside.getByText('Párrafo 20.', { exact: true }).scrollIntoViewIfNeeded();
  await expect.poll(() => offset(moving)).toBe(0);
  await page.setViewportSize({ width: 1280, height: 720 });

  // The whole page goes by with the window, and the scene is over its text.
  await page.getByRole('button', { name: 'Vista previa' }).click();
  const onSite = page.getByRole('group', { name: 'La página, dentro de la web' });
  const drawn = scene(onSite).locator('img').nth(1);
  await page.getByRole('heading', { level: 1 }).scrollIntoViewIfNeeded();
  await expect.poll(() => offset(drawn)).toBe(40);
  await onSite.getByText('Párrafo 20.', { exact: true }).scrollIntoViewIfNeeded();
  await expect.poll(() => offset(drawn)).toBe(0);
  await page.getByRole('heading', { level: 1 }).scrollIntoViewIfNeeded();
  await expect.poll(() => offset(drawn)).toBe(40);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => offset(drawn)).toBe(0);
});

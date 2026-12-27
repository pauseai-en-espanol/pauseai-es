import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

/**
 * Menú y pie on a phone (content spec §3b): the site as a phone has it, and the panel along the window's foot, with what
 * it is about in sight above it. Nothing is saved: there is one menu for the whole site.
 */
test('an icon is added to the footer from a phone, in sight above its panel', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'the panel along a phone’s foot');
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/menu');
  await expect(page.getByRole('button', { name: 'Móvil' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Añadir un icono' }).tap();
  const panel = page.getByRole('dialog');
  const added = page
    .getByRole('navigation', { name: 'Iconos del pie' })
    .locator('[data-key]')
    .last();
  await expect(panel.getByLabel('Nombre', { exact: true })).toBeFocused();
  await expect(panel.getByText(/^\d+ iconos$/u)).toBeVisible();

  // The panel is as wide as the window and no wider, its icons whole; and what it's about isn't under it.
  const [box, grid, thing] = await Promise.all([
    panel.boundingBox(),
    panel.getByRole('radiogroup', { name: 'Icono', exact: true }).boundingBox(),
    added.boundingBox(),
  ]);
  const width = page.viewportSize()?.width ?? 0;
  expect(box?.width).toBeLessThanOrEqual(width);
  expect(grid?.height).toBeGreaterThan(150);
  expect((thing?.y ?? 0) + (thing?.height ?? 0)).toBeLessThanOrEqual(box?.y ?? 0);
  expect(thing?.y).toBeGreaterThanOrEqual(0);
  await expectAccessible(page);

  await panel.getByLabel('Buscar un icono').fill('camiseta');
  await panel.getByRole('radio', { name: 'Camiseta', exact: true }).check();
  await panel.getByLabel('Nombre', { exact: true }).fill('Tienda');
  await panel.getByLabel('Dirección').fill('https://example.org/tienda');
  await panel.getByRole('button', { name: 'Cerrar' }).tap();
  await expect(panel).toHaveCount(0);
  await expect(added).toHaveAccessibleName('Tienda');
  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
});

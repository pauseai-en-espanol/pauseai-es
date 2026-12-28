import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

/**
 * Portada on a phone (content spec §3c): the site as a phone has it, and what is open along the window's foot, with what
 * it's about in sight above it. Nothing is saved: there is one home page for the whole site.
 */
test('the home page is changed from a phone, each block in sight above its panel', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'the panel along a phone’s foot');
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/portada');
  await expect(page.getByRole('button', { name: 'Móvil' })).toHaveAttribute('aria-pressed', 'true');
  await page.waitForLoadState('networkidle');
  await expectAccessible(page);

  const panel = page.getByRole('complementary', { name: 'Bloques de la portada' });
  await panel.getByRole('button', { name: '+ Añadir un bloque' }).tap();
  await panel.getByRole('button', { name: /^Texto/u }).tap();
  await expect(panel.getByLabel('Texto', { exact: true })).toBeFocused();
  await panel.getByLabel('Título del bloque').fill('Desde el móvil');
  const block = page.locator('[data-block]').last();
  await expect(block.getByRole('heading', { name: 'Desde el móvil' })).toBeInViewport();
  const width = page.viewportSize()?.width ?? 0;
  // The page moves there smoothly: what counts is where it stops.
  await expect(async () => {
    const heading = await block.getByRole('heading', { name: 'Desde el móvil' }).boundingBox();
    const box = await panel.boundingBox();
    expect(box?.width).toBeLessThanOrEqual(width);
    expect((heading?.y ?? 0) + (heading?.height ?? 0)).toBeLessThanOrEqual(box?.y ?? 0);
    expect(heading?.y).toBeGreaterThanOrEqual(0);
  }).toPass({ timeout: 5000 });
  await expectAccessible(page);

  // Nothing is wider than the window, so the page never moves sideways.
  expect(await page.evaluate('document.documentElement.scrollWidth')).toBeLessThanOrEqual(width);
  await panel.getByRole('button', { name: '← Todos los bloques' }).tap();
  await expect(panel.locator('[data-pick]').last()).toBeFocused();
  await expect(page.getByText('Hay cambios sin guardar.')).toBeAttached();
});

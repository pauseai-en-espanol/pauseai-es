import { expectAccessible } from '../axe.js';
import { dropFeed, readFeed } from '../feeds.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/** Fuentes (content spec §3c): what the home page's news and events come from. */

test('Publicación renames a feed, keeps a thing of it off the site, reads it and takes it off', async ({
  page,
}) => {
  const mine = tag();
  const name = `Carta ${mine}`;
  const id = await readFeed(name, { titles: ['Entrega uno', 'Entrega dos'] });
  try {
    await signedInStaff(page, ['publicacion']);
    await page.getByRole('link', { name: 'Fuentes' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Fuentes' })).toBeVisible();
    const feed = page.getByRole('region', { name, exact: true });
    await expect(feed).toContainText('Al día');
    await expect(feed).toContainText('2 elementos');
    await expectAccessible(page);

    await feed.getByRole('button', { name: `Ver y cambiar «${name}»` }).click();
    await feed.getByRole('button', { name: 'Ocultar «Entrega uno»' }).click();
    await expect(page.getByText('Oculto: ya no sale en la web.')).toBeVisible();
    await expect(feed.getByRole('listitem').filter({ hasText: 'Entrega uno' })).toContainText(
      'oculto',
    );
    await expectAccessible(page);
    await feed.getByRole('button', { name: 'Mostrar «Entrega uno»' }).click();
    await expect(feed.getByRole('button', { name: 'Ocultar «Entrega uno»' })).toBeVisible();

    // Its address doesn't exist: what it had is still what the site shows.
    await feed.getByRole('button', { name: 'Leer ahora' }).click();
    await expect(feed.getByRole('alert').filter({ hasText: 'Esa web no responde.' })).toBeVisible();
    await expect(feed).toContainText('No se puede leer desde el');
    await expect(feed).toContainText('La web sigue con lo último que leyó.');
    await expect(feed.getByText('Entrega dos')).toBeVisible();
    await expectAccessible(page);

    await feed.getByLabel('Nombre que ve quien visita la web').fill(`Boletín ${mine}`);
    await feed.getByRole('button', { name: 'Cambiar el nombre' }).click();
    const renamed = page.getByRole('region', { name: `Boletín ${mine}`, exact: true });
    await expect(renamed).toBeVisible();
    await renamed.getByRole('button', { name: 'Quitar fuente' }).click();
    await renamed.getByRole('button', { name: 'Sí, quitarla' }).click();
    await expect(renamed).toHaveCount(0);
  } finally {
    await dropFeed(id);
  }
});

test('an address that isn’t one, or isn’t on the internet, is said to be so where it was typed', async ({
  page,
}) => {
  await signedInStaff(page, ['publicacion']);
  await page.goto('/contenido/fuentes');
  await page.getByRole('button', { name: '+ Añadir una fuente' }).click();
  const address = page.getByLabel('Pega la dirección');
  await expect(address).toBeFocused();
  for (const typed of ['', 'nada', 'https://localhost/feed']) {
    await address.fill(typed);
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await expect(address).toHaveAttribute('aria-invalid', 'true');
    await expect(address).toBeFocused();
  }
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('button', { name: '+ Añadir una fuente' })).toBeFocused();
});

test('Redacción sees the feeds, and changes nothing of them', async ({ page }) => {
  const name = `Carta ${tag()}`;
  const id = await readFeed(name, { titles: ['Entrega uno'] });
  try {
    await signedInStaff(page, ['redaccion']);
    await page.goto('/contenido/fuentes');
    await expect(page.getByText('Solo Publicación añade, cambia y quita fuentes.')).toBeVisible();
    await expect(page.getByRole('button', { name: '+ Añadir una fuente' })).toHaveCount(0);
    const feed = page.getByRole('region', { name, exact: true });
    await feed.getByRole('button', { name: `Ver «${name}»` }).click();
    await expect(feed.getByText('Entrega uno')).toBeVisible();
    await expect(feed.getByRole('button')).toHaveCount(1);
    await expectAccessible(page);
  } finally {
    await dropFeed(id);
  }
});

import type { Locator, Page } from '@playwright/test';

import { toolsWith } from '../assistant.js';
import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/**
 * Menú y pie (content spec §3b): the site's header and footer, edited where they are. There is one menu for the whole
 * site, so only the first test saves; the others work on things of their own and leave them unsaved.
 */

const site = (page: Page) => page.getByRole('group', { name: 'Cabecera y pie de la web' });
const menuOf = (page: Page) => site(page).getByRole('navigation', { name: 'Menú de la web' });
const footerOf = (page: Page) => site(page).locator('footer');
const panelOf = (page: Page, name: string) => page.getByRole('dialog', { name });

/** Adds a link to the menu, or a group with links to other sites; closes the panel after. */
const addLink = async (page: Page, name: string) => {
  await menuOf(page).getByRole('button', { name: 'Añadir al menú' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Un enlace/u })
    .click();
  await fillLink(page, name);
};
const fillLink = async (page: Page, name: string) => {
  const panel = page.getByRole('dialog');
  await expect(panel.getByLabel('Nombre', { exact: true })).toBeFocused();
  await page.keyboard.type(name);
  await panel.getByRole('combobox', { name: 'Lleva a' }).click();
  await panel.getByRole('option', { name: 'Otra dirección' }).click();
  await panel.getByLabel('Dirección').fill(`https://example.org/${encodeURIComponent(name)}`);
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
};
const addGroup = async (page: Page, name: string, links: readonly string[]) => {
  await menuOf(page).getByRole('button', { name: 'Añadir al menú' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Un grupo/u })
    .click();
  await expect(page.getByRole('dialog').getByLabel('Nombre', { exact: true })).toBeFocused();
  await page.keyboard.type(name);
  for (const link of links) {
    await menuOf(page)
      .getByRole('button', { name: `Añadir un enlace a «${name}»` })
      .click();
    await fillLink(page, link);
  }
};

/** The names in a list of the site's drawing, in order, without its «+». */
const namesIn = (list: Locator) =>
  list
    .locator(':scope > li')
    .locator('[data-key]')
    .evaluateAll((all) => all.map((one) => one.firstElementChild?.textContent ?? ''));
/** The links of a group of the menu's, open. */
const linksOf = async (page: Page, group: string) =>
  namesIn(menuOf(page).getByRole('button', { name: group, exact: true }).locator('xpath=../ul'));
/** This test's own entries of the menu, whatever others it has. */
const entriesOf = async (page: Page, mine: string) =>
  (
    await menuOf(page)
      .locator(':scope > ul > li > [data-key]')
      .evaluateAll((all) => all.map((one) => one.firstElementChild?.textContent ?? ''))
  ).filter((name) => name.endsWith(mine));

/** Drags with the mouse, as a hand does: off the thing, over each place, and to a point along the last one. */
const drag = async (
  page: Page,
  from: Locator,
  stops: readonly (readonly [Locator, number, number])[],
) => {
  const at = async (place: Locator, x: number, y: number) => {
    const box = await place.boundingBox();
    if (box === null) {
      throw new Error('Nothing to drag to there');
    }
    return [box.x + box.width * x, box.y + box.height * y] as const;
  };
  await from.evaluate((thing) => thing.scrollIntoView({ block: 'center' }));
  const [x, y] = await at(from, 0.5, 0.5);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 10, y + 5, { steps: 2 });
  for (const [place, across, down] of stops) {
    await expect(place).toBeVisible();
    const [left, top] = await at(place, across, down);
    await page.mouse.move(left, top, { steps: 6 });
    // The page follows the pointer once a frame.
    await page.evaluate(
      'new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))',
    );
  }
  await page.mouse.up();
};

test('Redacción prepares the menu and the footer on the site’s own drawing; Publicación publishes them, and an earlier version again', async ({
  page,
  newContext,
}) => {
  test.setTimeout(90_000);
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/nuevo');
  const path = `/prueba-${tag()}`;
  const title = `Página del menú ${tag()}`;
  await page.getByLabel('Dirección en la web').fill(path);
  await page.getByLabel('Título', { exact: true }).fill(title);
  await page.getByLabel('Texto', { exact: true }).fill('Texto.');
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();

  await page.getByRole('link', { name: 'Menú y pie' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Menú y pie' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Publicar' })).toHaveCount(0);
  await expectAccessible(page);

  // From an empty menu, whatever an earlier run left: removing a thing gives the focus to the one beside it.
  const things = site(page).locator('[data-key]');
  while ((await things.count()) > 0) {
    const before = await things.count();
    await things.first().click();
    await page.getByRole('dialog').getByRole('button', { name: 'Quitar' }).click();
    await expect.poll(() => things.count()).toBeLessThan(before);
  }

  // A thing just added isn't wrong until a save is tried, or it's left.
  const save = page.getByRole('button', { name: 'Guardar versión' });
  await menuOf(page).getByRole('button', { name: 'Añadir al menú' }).click();
  await expect(panelOf(page, 'Añadir al menú')).toBeFocused();
  await expectAccessible(page);
  await page.getByRole('button', { name: /^Un enlace/u }).click();
  const panel = page.getByRole('dialog');
  await expect(panel.getByLabel('Nombre', { exact: true })).toBeFocused();
  await expect(site(page).getByText('incompleto')).toHaveCount(0);
  await save.click();
  await expect(
    page.getByText('Antes de guardar, completa lo marcado como «incompleto».'),
  ).toBeVisible();
  await expect(site(page).getByText('incompleto')).toHaveCount(1);
  await expect(panel).toContainText('Elige una página, o escribe una dirección completa');
  await expectAccessible(page);

  // Its page names it; the page isn't published, so the site wouldn't show it, and a visitor doesn't see it.
  // Found by its address, with the keyboard; Escape closes the list, not the panel.
  const leadsTo = panel.getByRole('combobox', { name: 'Lleva a' });
  await leadsTo.click();
  await expect(panel.getByRole('option').nth(1)).toBeVisible();
  await expectAccessible(page);
  await page.keyboard.press('Escape');
  await expect(panel.getByRole('option')).toHaveCount(0);
  await expect(panel).toBeVisible();
  await page.keyboard.type(path.slice(1));
  await expect(panel.getByRole('option')).toHaveCount(2);
  await expect(panel.getByRole('option').first()).toContainText(`${path}, sin publicar`);
  await page.keyboard.press('Enter');
  await expect(leadsTo).toHaveValue(`${title} (${path})`);
  await expect(panel.getByLabel('Nombre', { exact: true })).toHaveValue(title);
  await expect(menuOf(page).getByRole('button', { name: title })).toContainText('no sale todavía');
  await expect(panel).toContainText('Esa página no está publicada');
  await page.keyboard.press('Escape');
  await expect(menuOf(page).getByRole('button', { name: title })).toBeFocused();
  await page.getByLabel('Ver como visitante').check();
  await expect(site(page).getByText(title)).toHaveCount(0);
  await expectAccessible(page);
  await page.getByLabel('Ver como visitante').uncheck();

  // A group that stands out, moved to the front with the keyboard, which keeps the focus.
  await addGroup(page, 'Más cosas', ['Otra web']);
  await menuOf(page).getByRole('button', { name: 'Más cosas', exact: true }).click();
  const group = panelOf(page, 'Grupo del menú: Más cosas');
  await group.getByLabel('Destacado').check();
  const before = group.getByRole('button', { name: 'Mover antes' });
  await before.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('«Más cosas», ahora en el puesto 1 de 2.')).toBeAttached();
  await expect(before).toBeFocused();
  await expect(before).toHaveAttribute('aria-disabled', 'true');
  await expectAccessible(page);
  await page.keyboard.press('Escape');

  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
  await save.click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);
  await expect(page.getByText('Solo Publicación publica el menú y el pie.')).toBeVisible();

  // A second version, without the group; undone and done again first.
  await menuOf(page).getByRole('button', { name: 'Más cosas', exact: true }).click();
  await group.getByRole('button', { name: 'Quitar' }).click();
  await expect(menuOf(page).getByRole('button', { name: title })).toBeFocused();
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);
  await menuOf(page).getByRole('button', { name: 'Más cosas', exact: true }).click();
  await group.getByRole('button', { name: 'Quitar' }).click();
  await save.click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();

  // Publicación, in a browser of its own: the latest, then the version before it.
  const other = await (await newContext()).newPage();
  await signedInStaff(other, ['publicacion']);
  await other.goto('/contenido/menu');
  await other.getByRole('button', { name: 'Publicar' }).click();
  await expect(other.getByText('Menú y pie publicados.')).toBeVisible();
  await expect(other.getByText(/^La web muestra esta versión desde el /u)).toBeVisible();
  await expect(other.getByRole('button', { name: 'Publicar' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await other
    .getByRole('region', { name: 'Versiones' })
    .getByRole('listitem')
    .nth(1)
    .getByRole('link')
    .click();
  await site(other).getByRole('button', { name: 'Más cosas' }).click();
  await expect(site(other).getByRole('link', { name: 'Otra web' })).toBeVisible();
  await expect(
    other
      .getByRole('region', { name: 'Adónde lleva cada enlace' })
      .getByText('https://example.org/Otra%20web'),
  ).toBeVisible();
  await expectAccessible(other);
  await other.getByRole('button', { name: 'Publicar esta versión' }).click();
  await expect(other.getByText('Menú y pie publicados.')).toBeVisible();
  await other.goto('/contenido/menu');
  await expect(other.getByText(/la web muestra una versión anterior, desde el /u)).toBeVisible();

  // What publishing the latest would change is said, over the editor and under it: the group goes, with its links.
  await other.getByRole('link', { name: 'Ver qué cambia' }).click();
  const changes = other.getByRole('region', { name: 'Qué cambia al publicarla' });
  await expect(changes.getByRole('heading')).toBeInViewport();
  await expect(changes.getByRole('deletion').first()).toContainText('Más cosas (grupo)');
  await expect(changes.getByRole('insertion')).toHaveCount(0);
  await expectAccessible(other);

  // A writing assistant drafts it (ADR-0008): it says so, with the address that changes whole, and the site's is as it was.
  await other.goto('/ajustes');
  const settings = other.getByRole('region', { name: 'Asistente de escritura' });
  await settings.getByLabel('Nombre de la clave').fill('Claude de ejemplo');
  await settings.getByRole('button', { name: 'Crear una clave' }).click();
  const command = await settings.getByText(/^claude mcp add /u).innerText();
  const call = toolsWith(/Bearer (asistente_[\w-]{43})"$/u.exec(command)?.[1] ?? '');
  const [about = '', whole = ''] = (await call('read_menu', {})).content;
  const { draft_revision: base } = JSON.parse(about) as { draft_revision: string };
  const document = JSON.parse(whole) as { menu: Record<string, unknown>[] };
  const address = `https://example.org/asistente-${tag()}`;
  const saved = await call('save_menu', {
    document: { ...document, menu: [...document.menu, { label: 'De un asistente', url: address }] },
    base_revision: base,
  });
  const { review_at: review } = JSON.parse(saved.text) as { review_at: string };
  await other.goto(review);
  await expect(other.getByText(/^El borrador lo guardó .+ con su asistente\./u)).toBeVisible();
  await expect(changes.getByRole('insertion')).toHaveText([
    `Se añade: De un asistente → ${address}`,
  ]);
  await expect(other.getByText(/la web muestra una versión anterior, desde el /u)).toBeVisible();
  await expect(
    other.getByRole('region', { name: 'Versiones' }).getByRole('listitem').first(),
  ).toContainText('con su asistente');
});

test('a link is dragged within a group, to another, out to the menu and into the footer', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await signedInStaff(page, ['redaccion']);
  // Tall enough for the footer to be clear of the foot, where the page goes along with what is dragged.
  await page.setViewportSize({ width: 1280, height: 1200 });
  await page.goto('/contenido/menu');
  const mine = tag();
  const [one, two, loose] = [`Uno ${mine}`, `Dos ${mine}`, `Suelto ${mine}`];
  await addGroup(page, one, ['Alfa', 'Beta', 'Gama']);
  await addGroup(page, two, ['Delta']);
  await addLink(page, loose);
  const button = (name: string) => menuOf(page).getByRole('button', { name, exact: true });

  // Within its group, after the last.
  await button(one).click();
  await page.keyboard.press('Escape');
  await drag(page, button('Alfa'), [[button('Gama'), 0.5, 0.8]]);
  expect(await linksOf(page, one)).toEqual(['Beta', 'Gama', 'Alfa']);
  await expect(page.getByText('«Alfa», ahora en el puesto 3 de 3.')).toBeAttached();
  // The drag isn't a press too: nothing opens.
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(button('Alfa')).toBeFocused();

  // To the other group, which opens as it's held over, before what it has.
  await drag(page, button('Gama'), [
    [button(two), 0.5, 0.5],
    [button('Delta'), 0.5, 0.2],
  ]);
  expect(await linksOf(page, two)).toEqual(['Gama', 'Delta']);

  // Out to the menu, before a group; and the menu's own link into a group, by its «+».
  await drag(page, button('Gama'), [[button(one), 0.1, 0.5]]);
  expect(await entriesOf(page, mine)).toEqual([one, two, loose]);
  await expect(
    menuOf(page).locator(':scope > ul > li > [data-key]', { hasText: 'Gama' }),
  ).toBeVisible();
  await drag(page, button(loose), [
    [button(one), 0.5, 0.5],
    [menuOf(page).getByRole('button', { name: `Añadir un enlace a «${one}»` }), 0.5, 0.5],
  ]);
  expect(await linksOf(page, one)).toEqual(['Beta', 'Alfa', loose]);
  expect(await entriesOf(page, mine)).toEqual([one, two]);

  // A group beside another, never into it.
  await drag(page, button(two), [[button(one), 0.4, 0.5]]);
  expect(await entriesOf(page, mine)).toEqual([two, one]);

  // Escape leaves everything as it was.
  await button(one).click();
  await page.keyboard.press('Escape');
  const beta = await button('Beta').boundingBox();
  await page.mouse.move((beta?.x ?? 0) + 20, (beta?.y ?? 0) + 20);
  await page.mouse.down();
  await page.mouse.move((beta?.x ?? 0) + 24, (beta?.y ?? 0) + 110, { steps: 6 });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  expect(await linksOf(page, one)).toEqual(['Beta', 'Alfa', loose]);

  // Nor does it close the group before the drag has begun, or press the link once the button is let go.
  const press = async (isBegun: boolean) => {
    const place = await button('Beta').boundingBox();
    const [x, y] = [(place?.x ?? 0) + 20, (place?.y ?? 0) + 15];
    await page.mouse.move(x, y);
    await page.mouse.down();
    if (isBegun) {
      await page.mouse.move(x + 12, y + 8, { steps: 3 });
      await expect(page.locator('[data-dragged]')).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-dragged]')).toHaveCount(0);
    await page.mouse.move(x + 16, y + 10, { steps: 2 });
    // As long as a hand takes to let go.
    await page.evaluate('new Promise((done) => setTimeout(done, 100))');
    await page.mouse.up();
    expect(await linksOf(page, one)).toEqual(['Beta', 'Alfa', loose]);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  };
  await press(false);
  await press(true);
  // The next press is one again.
  await button('Beta').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');

  // Into the footer, a new column's: anywhere in the column.
  await footerOf(page).getByRole('button', { name: 'Añadir una columna' }).click();
  await page.keyboard.type(`Pie ${mine}`);
  await page.keyboard.press('Escape');
  const column = footerOf(page).getByRole('region', { name: `Pie ${mine}` });
  await drag(page, button('Beta'), [[column, 0.8, 0.9]]);
  await expect(column.getByRole('button', { name: 'Beta' })).toBeVisible();
  await expectAccessible(page);

  // From the top of a short window, the page goes along with the pointer held at its foot.
  await page.setViewportSize({ width: 1280, height: 480 });
  await page.evaluate('scrollTo(0, 0)');
  await button(one).click();
  await page.keyboard.press('Escape');
  const alfa = await button('Alfa').boundingBox();
  await expect(column).not.toBeInViewport();
  await page.mouse.move((alfa?.x ?? 0) + 20, (alfa?.y ?? 0) + 20);
  await page.mouse.down();
  await page.mouse.move((alfa?.x ?? 0) + 20, 470, { steps: 4 });
  await expect(column.getByRole('button', { name: 'Beta' })).toBeInViewport();
  await page.mouse.move(640, 240, { steps: 2 });
  const beside = await column.getByRole('button', { name: 'Beta' }).boundingBox();
  await page.mouse.move((beside?.x ?? 0) + 5, (beside?.y ?? 0) + 3, { steps: 2 });
  await page.evaluate('new Promise((done) => setTimeout(done, 60))');
  await page.mouse.up();
  await expect(column.locator('[data-key]')).toHaveText([`Pie ${mine}`, 'Alfa', 'Beta']);

  // Each of those is one step back.
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(column.getByRole('button', { name: 'Beta' })).toHaveCount(0);
});

test('without dragging, a link goes to another list from its panel, on a phone’s view too', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/menu');
  const mine = tag();
  await addGroup(page, `Uno ${mine}`, ['Alfa', 'Beta']);
  await addLink(page, `Suelto ${mine}`);
  await page.getByRole('button', { name: 'Móvil' }).click();
  await menuOf(page)
    .getByRole('button', { name: `Suelto ${mine}` })
    .click();
  const panel = page.getByRole('dialog');
  await panel.getByLabel('Está en').focus();
  await panel.getByLabel('Está en').selectOption({ label: `Menú, grupo «Uno ${mine}»` });
  await expect(
    page.getByText(`«Suelto ${mine}», ahora en el puesto 3 de 3. Menú, grupo «Uno ${mine}».`),
  ).toBeAttached();
  await expect(panel.getByLabel('Está en')).toBeFocused();
  await panel.getByRole('button', { name: 'Mover antes' }).click();
  await expect(page.getByText(`«Suelto ${mine}», ahora en el puesto 2 de 3.`)).toBeAttached();
  await expectAccessible(page);
  // In that view its links are in sight, to drag as well.
  await page.keyboard.press('Escape');
  const button = (name: string) => menuOf(page).getByRole('button', { name, exact: true });
  await drag(page, button('Beta'), [[button('Alfa'), 0.5, 0.2]]);
  await expect(page.getByText('«Beta», ahora en el puesto 1 de 3.')).toBeAttached();
});

test('a link of a group says what is there under its name, which it keeps out of the group for when it’s back', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/menu');
  const mine = tag();
  const group = `Uno ${mine}`;
  await addGroup(page, group, ['Alfa']);
  const alfa = menuOf(page).getByRole('button', { name: /^Alfa/u });
  await alfa.click();
  const panel = page.getByRole('dialog');
  const says = panel.getByLabel('Descripción corta');
  await says.fill('Lo primero de todo');
  await expect(alfa).toHaveText('AlfaLo primero de todo');
  await expectAccessible(page);
  // Alone in the menu there's no room for it; back in the group, it's as it was.
  await panel.getByLabel('Está en').selectOption({ label: 'El menú' });
  await expect(says).toHaveCount(0);
  await expect(alfa).toHaveText('Alfa');
  await panel.getByLabel('Está en').selectOption({ label: `Menú, grupo «${group}»` });
  await expect(says).toHaveValue('Lo primero de todo');
  await page.keyboard.press('Escape');

  // As a visitor finds it: on a computer, and not in a phone's one list.
  await page.getByLabel('Ver como visitante').check();
  await menuOf(page).getByRole('button', { name: group }).click();
  await expect(menuOf(page).getByRole('link', { name: 'Alfa' })).toContainText(
    'Lo primero de todo',
  );
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Móvil' }).click();
  await expect(menuOf(page).getByRole('link', { name: 'Alfa' })).toHaveText('Alfa');
});

test('an icon is chosen from the whole catalogue, looked for in Spanish, and may be repeated', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  await page.goto('/contenido/menu');
  const icons = footerOf(page).getByRole('navigation', { name: 'Iconos del pie' });
  const had = await icons.locator('[data-key]').count();
  for (const [name, url] of [
    ['WhatsApp', 'https://chat.example.org/uno'],
    ['', '+34 900 00 00 00'],
  ] as const) {
    await icons.getByRole('button', { name: 'Añadir un icono' }).click();
    const panel = page.getByRole('dialog');
    const choices = panel.getByRole('radiogroup', { name: 'Icono', exact: true });
    await expect(panel.getByRole('status').filter({ hasText: /^2\d{3} iconos$/u })).toBeVisible();
    if (name === '') {
      // The rest of the catalogue is drawn as it's scrolled.
      const drawn = await choices.getByRole('radio').count();
      await choices.evaluate((grid) => grid.scrollTo({ top: grid.scrollHeight }));
      await expect.poll(() => choices.getByRole('radio').count()).toBeGreaterThan(drawn);
      await panel.getByLabel('Buscar un icono').fill('zzzz');
      await expect(panel).toContainText('Ningún icono con esas palabras');
      await panel.getByLabel('Buscar un icono').fill('telefono');
      await choices.getByRole('radio', { name: 'Teléfono', exact: true }).check();
      // A drawing's name isn't where it leads: that one is written.
      await expect(panel.getByLabel('Nombre', { exact: true })).toHaveValue('');
      await panel.getByLabel('Nombre', { exact: true }).fill('Llámanos');
    } else {
      await panel.getByText('Marcas', { exact: true }).click();
      await panel.getByLabel('Buscar un icono').fill('mensajes');
      await choices.getByRole('radio', { name, exact: true }).check();
      await expect(panel.getByLabel('Nombre', { exact: true })).toHaveValue(name);
      await expectAccessible(page);
    }
    await panel.getByLabel('Dirección').fill(url);
    await expect(panel.getByText('⚠')).toHaveCount(0);
    await page.keyboard.press('Escape');
  }
  await expect(icons.locator('[data-key]')).toHaveCount(had + 2);
  await expect(icons.getByRole('button', { name: /incompleto/u })).toHaveCount(0);

  // Dragged to the front, and seen as a visitor would.
  await drag(page, icons.getByRole('button', { name: 'Llámanos' }), [
    [icons.locator('[data-key]').first(), 0.1, 0.5],
  ]);
  await expect(icons.locator('[data-key]').first()).toHaveAccessibleName('Llámanos');
  await page.getByLabel('Ver como visitante').check();
  await expect(icons.getByRole('link', { name: 'Llámanos' })).toHaveAttribute(
    'href',
    'tel:+34900000000',
  );
});

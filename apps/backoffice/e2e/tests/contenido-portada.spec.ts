import type { Locator, Page } from '@playwright/test';

import { expectAccessible } from '../axe.js';
import { dropFeed, readFeed } from '../feeds.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/**
 * Portada (content spec §3c): the site's home page, edited where it is. There is one for the whole site, so only the
 * first test saves; the others leave what they do unsaved.
 */

const site = (page: Page) => page.getByRole('group', { name: 'La página, dentro de la web' });
const panelOf = (page: Page) => page.getByRole('complementary', { name: 'Bloques de la portada' });
const rows = (page: Page) => panelOf(page).locator('[data-pick]');
/** The blocks' kinds, in the list's order and in the page's. */
const listed = (page: Page) =>
  rows(page).evaluateAll((all) => all.map((one) => one.getAttribute('data-pick')));
const drawn = (page: Page) =>
  site(page)
    .locator('[data-block]')
    .evaluateAll((all) => all.map((one) => one.getAttribute('data-block')));

const open = async (page: Page) => {
  await page.goto('/contenido/portada');
  await expect(page.getByRole('heading', { level: 1, name: 'Portada' })).toBeVisible();
  await page.waitForLoadState('networkidle');
};
/** Adds a block at the end from the panel, and leaves it open. */
const add = async (page: Page, kind: string) => {
  await panelOf(page).getByRole('button', { name: '+ Añadir un bloque' }).click();
  await panelOf(page)
    .getByRole('button', { name: new RegExp(`^${kind}`, 'u') })
    .click();
  await expect(panelOf(page).getByRole('heading', { level: 2, name: kind })).toBeVisible();
};
/** The page's own «+», and what opens beside the one pressed. */
const pluses = (page: Page) => site(page).getByRole('button', { name: 'Añadir un bloque aquí' });
const choice = (page: Page) => page.getByRole('dialog', { name: '¿Qué añades aquí?' });
const back = (page: Page) => panelOf(page).getByRole('button', { name: '← Todos los bloques' });

test('Redacción changes the home page on the site’s own drawing; Publicación publishes it, and an earlier version again', async ({
  page,
  newContext,
}) => {
  test.setTimeout(90_000);
  await signedInStaff(page, ['redaccion']);
  await page.getByRole('link', { name: 'Portada' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Portada' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Publicar' })).toHaveCount(0);
  await page.waitForLoadState('networkidle');
  await expectAccessible(page);

  // The page's title is pressed where it is, and written in the panel.
  const mine = tag();
  await site(page).locator('[data-block="bloque-0"] [data-at="title"]').click();
  const panel = panelOf(page);
  const title = panel.getByLabel('Título', { exact: true });
  await expect(title).toBeFocused();
  await title.fill(`Portada de prueba ${mine}`);
  await expect(
    site(page).getByRole('heading', { level: 2, name: `Portada de prueba ${mine}` }),
  ).toBeVisible();
  await expectAccessible(page);
  // The first block is the site's title: it isn't hidden, nor taken out.
  await expect(panel.getByRole('button', { name: 'Quitar bloque' })).toHaveCount(0);

  // A block right under it. What isn't written yet isn't wrong until a save is tried.
  await pluses(page).first().click();
  await expectAccessible(page);
  await choice(page)
    .getByRole('button', { name: /^Texto/u })
    .click();
  const body = panel.getByLabel('Texto', { exact: true });
  await expect(body).toBeFocused();
  await expect(panel.getByText('Falta por escribir.')).toHaveCount(0);
  const save = page.getByRole('button', { name: 'Guardar versión' });
  await save.click();
  await expect(page.getByText('Antes de guardar, completa lo que falta.')).toBeVisible();
  await expect(body).toBeFocused();
  await expect(body).toHaveAccessibleDescription(/Falta por escribir\./u);
  await expectAccessible(page);
  await body.fill('Un párrafo con **negrita**.');
  await panel.getByLabel('Título del bloque').fill(`Texto ${mine}`);
  await expect(site(page).locator('strong', { hasText: 'negrita' })).toBeVisible();

  // From the list: moved with the keyboard, which keeps the focus; hidden, it isn't on the site.
  await page.keyboard.press('Escape');
  await expect(rows(page).nth(1)).toBeFocused();
  const down = panel.getByRole('button', { name: `Bajar Texto: Texto ${mine}` });
  const added = await rows(page).nth(1).getAttribute('data-pick');
  if ((await rows(page).count()) > 2) {
    await down.focus();
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await listed(page)).indexOf(added)).toBe(2);
    await expect(down).toBeFocused();
    expect(await drawn(page)).toEqual(await listed(page));
  }
  await panel.getByRole('button', { name: `Ocultar Texto: Texto ${mine}` }).click();
  await expect(rows(page).filter({ hasText: `Texto ${mine}` })).toContainText('oculto');
  await expectAccessible(page);
  await page.getByLabel('Ver como visitante').check();
  await expect(site(page).getByText(`Portada de prueba ${mine}`)).toBeVisible();
  await expect(site(page).getByText(`Texto ${mine}`)).toHaveCount(0);
  await expectAccessible(page);
  await page.getByLabel('Ver como visitante').uncheck();
  await panel.getByRole('button', { name: `Volver a mostrar Texto: Texto ${mine}` }).click();

  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
  await save.click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);
  await expect(page.getByText('Solo Publicación publica la portada.')).toBeVisible();

  // A second version, without the block; undone and done again first.
  const take = async () => {
    await rows(page)
      .filter({ hasText: `Texto ${mine}` })
      .click();
    await panel.getByRole('button', { name: 'Quitar bloque' }).click();
    await expect(site(page).getByText(`Texto ${mine}`)).toHaveCount(0);
  };
  await take();
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(site(page).getByText(`Texto ${mine}`)).toBeVisible();
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);
  await take();
  await save.click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();

  // Publicación, in a browser of its own: the latest, then the version before it.
  const other = await (await newContext()).newPage();
  await signedInStaff(other, ['publicacion']);
  await open(other);
  await other.getByRole('button', { name: 'Publicar' }).click();
  await expect(other.getByText('Portada publicada.')).toBeVisible();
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
  await expect(other.getByRole('heading', { name: `Texto ${mine}` })).toBeVisible();
  await expectAccessible(other);
  await other.getByRole('button', { name: 'Publicar esta versión' }).click();
  await expect(other.getByText('Portada publicada.')).toBeVisible();
  await open(other);
  await expect(other.getByText(/la web muestra una versión anterior, desde el /u)).toBeVisible();

  // What publishing the latest would change is said: the block goes.
  const changes = other.getByRole('region', { name: 'Qué cambia al publicarla' });
  await expect(changes.getByRole('deletion')).toContainText([`Texto: Texto ${mine}`]);
  await expect(changes.getByRole('insertion')).toHaveCount(0);

  // Right after a save, until the page has been read again, the version before it isn't there to publish.
  const publish = other.getByRole('button', { name: 'Publicar' });
  await expect(publish).toHaveAttribute('aria-disabled', 'false');
  await site(other).locator('[data-block="bloque-0"] [data-at="title"]').click();
  await panelOf(other).getByLabel('Título', { exact: true }).fill(`Portada de prueba ${mine} bis`);
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await other.route(/\/contenido\/portada\?_rsc=/u, async (route) => {
    await held;
    await route.continue();
  });
  await other.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(other.getByText('Versión guardada.')).toBeVisible();
  await expect(other.getByText('Hay cambios sin guardar.')).toHaveCount(0);
  await expect(publish).toHaveAttribute('aria-disabled', 'true');
  release();
  await expect(publish).toHaveAttribute('aria-disabled', 'false');
});

/** Drags with the mouse, as a hand does: off the thing, and to a point down the other one. */
const drag = async (page: Page, from: Locator, to: Locator, down: number) => {
  const middle = async (place: Locator, y: number) => {
    const box = await place.boundingBox();
    if (box === null) {
      throw new Error('Nothing to drag there');
    }
    return [box.x + 40, box.y + box.height * y] as const;
  };
  await page.mouse.move(...(await middle(from, 0.5)));
  await page.mouse.down();
  const [x, y] = await middle(from, 0.5);
  await page.mouse.move(x + 6, y + 6, { steps: 2 });
  await page.mouse.move(...(await middle(to, down)), { steps: 8 });
  await page.evaluate(
    'new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))',
  );
  await page.mouse.up();
};

test('a block is dragged in the list to its place, never before the page’s title, in one step back', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  await page.setViewportSize({ width: 1280, height: 1400 });
  await open(page);
  await add(page, 'Texto');
  await back(page).click();
  await add(page, 'Citas');
  await back(page).click();
  // Read once it's there, which isn't at once: a click doesn't wait for what it draws.
  await expect(rows(page).last()).toBeVisible();
  const [text, quotes] = (await listed(page)).slice(-2);
  const row = (key: string | null | undefined) => panelOf(page).locator(`[data-pick="${key}"]`);

  await drag(page, row(quotes), row(text), 0.2);
  await expect.poll(async () => (await listed(page)).slice(-2)).toEqual([quotes, text]);
  expect((await drawn(page)).slice(-2)).toEqual([quotes, text]);
  // The drag isn't a press too: the list is still there.
  await expect(row(quotes)).toBeFocused();

  await drag(page, row(quotes), row('bloque-0'), 0.1);
  expect((await listed(page))[0]).toBe('bloque-0');
  await drag(page, row(quotes), row('bloque-0'), 0.9);
  await expect.poll(async () => (await listed(page)).indexOf(quotes ?? '')).toBe(1);

  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect.poll(async () => (await listed(page)).slice(-2)).toEqual([quotes, text]);
});

test('a block of feeds: which ones, how many, in what order and in how many columns', async ({
  page,
}) => {
  test.setTimeout(60_000);
  const mine = tag();
  const [letter, videos, events] = [`Carta ${mine}`, `Vídeos ${mine}`, `Agenda ${mine}`];
  const feeds = await Promise.all([
    readFeed(letter, { titles: ['Carta uno', 'Carta dos', 'Carta tres'] }),
    readFeed(videos, { titles: ['Vídeo uno', 'Vídeo dos'] }),
    readFeed(events, { kind: 'luma', titles: ['Encuentro uno', 'Encuentro dos'] }),
  ]);
  try {
    await signedInStaff(page, ['redaccion']);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await open(page);
    await add(page, 'Novedades');
    const panel = panelOf(page);
    const block = site(page).locator('[data-block]').last();

    // Only these two, whatever else there is.
    const sources = panel.getByRole('group', { name: 'De dónde sale' });
    await expect(sources.getByText(events)).toHaveCount(0);
    for (const one of await sources.getByRole('checkbox').all()) {
      await one.uncheck();
    }
    await expect(block).toContainText('Elige al menos una fuente.');
    await sources.getByLabel(letter).check();
    await sources.getByLabel(videos).check();

    // One of each in turns, or the latest wherever they are from.
    const titles = block.getByRole('listitem').getByRole('heading');
    await expect(titles).toHaveCount(5);
    await expect(block.getByRole('list', { name: 'Últimas noticias' })).toBeVisible();
    await expect(titles.nth(0)).toHaveText(/uno$/u);
    await expect(titles.nth(4)).toHaveText('Carta tres');
    await panel.getByText('Las últimas', { exact: true }).click();
    await expect(panel.getByRole('radio', { name: 'Las últimas' })).toBeChecked();

    const fewer = panel.getByRole('button', { name: 'Menos: Cuántas se ven' });
    await fewer.click();
    await fewer.click();
    await expect(titles).toHaveCount(4);
    const across = () =>
      titles.evaluateAll(
        (all) =>
          new Set(all.map((one) => Math.round(one.closest('li')?.getBoundingClientRect().top ?? 0)))
            .size,
      );
    await panel.getByText('Cuadrícula', { exact: true }).click();
    await expect.poll(across).toBe(2);
    await panel.getByRole('button', { name: 'Más: Cuántas columnas' }).click();
    await expect.poll(across).toBe(1);
    await expectAccessible(page);

    // The carousel moves by its arrows, at its ends, and by the keyboard.
    await panel.getByText('Carrusel', { exact: true }).click();
    await panel.getByRole('button', { name: 'Menos: Cuántas columnas' }).click();
    await panel.getByRole('button', { name: 'Menos: Cuántas columnas' }).click();
    const strip = block.getByRole('list', { name: 'Últimas noticias' });
    const before = block.getByRole('button', { name: 'Ver los anteriores' });
    await expect(before).toHaveAttribute('aria-disabled', 'true');
    await block.getByRole('button', { name: 'Ver los siguientes' }).click();
    await expect.poll(() => strip.evaluate((list) => list.scrollLeft)).toBeGreaterThan(0);
    await expect(before).toHaveAttribute('aria-disabled', 'false');
    await expectAccessible(page);

    // Where to see the rest is beside the title, where there's room, and otherwise under what it's the rest of.
    const isAbove = () =>
      block.evaluate((one) => {
        const [more, list] = ['[data-more]', '[data-things]'].map((part) =>
          one.querySelector(part)?.getBoundingClientRect(),
        );
        return more !== undefined && list !== undefined && more.bottom <= list.top;
      });
    await page.setViewportSize({ width: 1800, height: 1000 });
    await expect.poll(isAbove).toBe(true);
    await page.getByRole('button', { name: 'Móvil' }).click();
    await expect.poll(isAbove).toBe(false);
    await page.getByRole('button', { name: 'Ordenador' }).click();
    await page.setViewportSize({ width: 1440, height: 1000 });

    // Events: those to come, from calendars alone.
    await back(page).click();
    await add(page, 'Eventos');
    await expect(sources.getByLabel(events)).toBeChecked();
    await expect(sources.getByText(letter)).toHaveCount(0);
    for (const one of await sources.getByRole('checkbox').all()) {
      await one.uncheck();
    }
    await sources.getByLabel(events).check();
    await expect(
      site(page).locator('[data-block]').last().getByRole('listitem').getByRole('heading'),
    ).toHaveText(['Encuentro uno', 'Encuentro dos']);
    await expectAccessible(page);
  } finally {
    await Promise.all(feeds.map(dropFeed));
  }
});

test('a «+» of the page opens what to add beside it, wherever on the page it is', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const plus = pluses(page);
  const count = await plus.count();
  expect(count).toBeGreaterThan(2);
  for (const at of [0, 1, count - 1]) {
    const one = plus.nth(at);
    await one.evaluate((button) => button.scrollIntoView({ block: 'center' }));
    await one.click();
    await expect(choice(page)).toBeInViewport({ ratio: 1 });
    await expect(choice(page).getByRole('button', { name: /^Fotos de fondo/u })).toBeFocused();
    await expect(one).toHaveAttribute('aria-expanded', 'true');
    // Beside it, and not over it.
    const [box, own] = [await choice(page).boundingBox(), await one.boundingBox()];
    const [right, foot] = [(own?.x ?? 0) + (own?.width ?? 0), (own?.y ?? 0) + (own?.height ?? 0)];
    const across = Math.max((box?.x ?? 0) - right, 0);
    const down = Math.max((box?.y ?? 0) - foot, (own?.y ?? 0) - (box?.y ?? 0) - (box?.height ?? 0));
    expect(Math.max(across, down)).toBeGreaterThan(0);
    expect(Math.max(across, down)).toBeLessThan(24);
    // Escape closes it, and the focus is where it was.
    await page.keyboard.press('Escape');
    await expect(choice(page)).toHaveCount(0);
    await expect(one).toBeFocused();
  }

  // Pressing it again closes it too, and so does whatever else is pressed or has the focus.
  const last = plus.last();
  await last.click();
  await last.click();
  await expect(choice(page)).toHaveCount(0);
  await last.click();
  await panelOf(page).getByRole('heading', { level: 2 }).click();
  await expect(choice(page)).toHaveCount(0);
  // The foot of the sections' list, where nothing takes the focus.
  await last.click();
  await expect(choice(page)).toBeVisible();
  await page.mouse.click(60, 880);
  await expect(choice(page)).toHaveCount(0);
  await last.click();
  await choice(page).getByRole('button').last().press('Tab');
  await expect(choice(page)).toHaveCount(0);
  await expect(last).toHaveAttribute('aria-expanded', 'false');

  // What is chosen goes there.
  const before = await listed(page);
  await plus.nth(1).click();
  await choice(page)
    .getByRole('button', { name: /^Cifras/u })
    .click();
  await expect(choice(page)).toHaveCount(0);
  await expect(panelOf(page).getByRole('heading', { level: 2, name: 'Cifras' })).toBeVisible();
  await back(page).click();
  const after = await listed(page);
  expect(after).toHaveLength(before.length + 1);
  expect(after[2]).toMatch(/^nuevo-/u);

  // Undone while another is about to go there, there's nowhere for it: it closes.
  await plus.nth(1).click();
  await page.keyboard.press('ControlOrMeta+z');
  await expect(choice(page)).toHaveCount(0);
  await expect.poll(() => listed(page)).toEqual(before);
});

test('a percentage is drawn as people, of ten, unless it’s asked not to be or it’s another figure', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  await open(page);
  await add(page, 'Cifras');
  const panel = panelOf(page);
  const people = site(page).locator('[data-block]').last().locator('[data-people]');
  await expect(people).toHaveCount(0);

  await panel.locator('[data-item="stats.0"]').click();
  const figure = panel.getByLabel('La cifra');
  await figure.fill('86 %');
  await expect(people).toHaveAttribute('data-people', '86');
  await panel.getByLabel('De qué').fill('de ejemplo');
  await expectAccessible(page);

  await panel.getByLabel('Dibujar los porcentajes').uncheck();
  await expect(people).toHaveCount(0);
  await panel.getByLabel('Dibujar los porcentajes').check();
  await expect(people).toHaveCount(1);
  await figure.fill('3 de 4');
  await expect(people).toHaveCount(0);
});

test('the outlets go by in one line, until they’re stopped or someone is at them, and each may be got to', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await open(page);
  await add(page, 'Prensa');
  const panel = panelOf(page);
  const mine = tag();
  const names = ['uno', 'dos', 'tres', 'cuatro', 'cinco'].map(
    (one) => `El periódico de ejemplo ${mine} ${one}`,
  );
  // The same being edited or visited.
  const block = site(page).locator('section', { hasText: mine });
  const places = () =>
    block
      .getByRole('listitem')
      .evaluateAll((all) => all.map((one) => Math.round(one.getBoundingClientRect().left)));

  // While they fit, there's nothing to stop.
  for (const [index, name] of names.entries()) {
    if (index === 0) {
      await panel.locator('[data-item="outlets.0"]').click();
    } else {
      await panel.getByRole('button', { name: '+ Medio' }).click();
    }
    await panel.getByLabel('Nombre', { exact: true }).fill(name);
    await panel.getByLabel('Dirección del artículo').fill('https://periodico.ejemplo.test/uno');
    if (index === 0) {
      await expect(block.getByRole('listitem')).toHaveCount(1);
      await expect(block.getByRole('button', { name: /la fila$/u })).toHaveCount(0);
    }
  }
  await expect(block.getByRole('listitem')).toHaveCount(names.length);
  const tops = await block
    .getByRole('listitem')
    .evaluateAll((all) => new Set(all.map((one) => one.getBoundingClientRect().top)).size);
  expect(tops).toBe(1);

  // Still while they're written, and on their way for a visitor.
  const play = block.getByRole('button', { name: 'Mover la fila' });
  const stop = block.getByRole('button', { name: 'Parar la fila' });
  await expect(play).toBeVisible();
  const written = await places();
  await page.waitForTimeout(500);
  expect(await places()).toEqual(written);
  await page.getByLabel('Ver como visitante').check();
  await expect(stop).toBeVisible();
  await expect.poll(places).not.toEqual(written);

  // Dragged, it follows the mouse; under it, it waits.
  const line = block.getByRole('list');
  await line.scrollIntoViewIfNeeded();
  const box = await line.boundingBox();
  const [x, y] = [(box?.x ?? 0) + 400, (box?.y ?? 0) + (box?.height ?? 0) / 2];
  await page.mouse.move(x, y);
  await expect
    .poll(async () => {
      const before = await places();
      await page.waitForTimeout(300);
      return JSON.stringify(await places()) === JSON.stringify(before);
    })
    .toBe(true);
  const [from = 0] = await places();
  await page.mouse.down();
  await page.mouse.move(x - 50, y, { steps: 5 });
  await page.waitForTimeout(150);
  const [to = 0] = await places();
  expect(Math.abs(to - (from - 50))).toBeLessThanOrEqual(2);
  await page.mouse.up();

  await stop.click();
  await expect(play).toBeVisible();
  await page.mouse.move(x, 0);
  await expectAccessible(page);

  // The keyboard brings each into sight.
  for (const name of names) {
    await page.keyboard.press('Tab');
    const link = block.getByRole('link', { name });
    await expect(link).toBeFocused();
    const [all, one] = [await line.boundingBox(), await link.boundingBox()];
    expect(one?.x).toBeGreaterThanOrEqual(all?.x ?? 0);
    expect((one?.x ?? 0) + (one?.width ?? 0)).toBeLessThanOrEqual(
      (all?.x ?? 0) + (all?.width ?? 0),
    );
  }

  // Whoever asked for less motion has them all in sight.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(block.getByRole('button', { name: /la fila$/u })).toHaveCount(0);
  await expect(line).toHaveCSS('flex-wrap', 'wrap');
});

test('at the page’s foot, what is pressed opens in sight, the panel whole', async ({ page }) => {
  await signedInStaff(page, ['redaccion']);
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const words = site(page).locator('[data-block]').last().locator('[data-at]').first();
  await words.evaluate((one) => one.scrollIntoView({ block: 'center' }));
  await words.click();
  await expect(panelOf(page).locator(':focus')).toBeInViewport({ ratio: 1 });
  // The whole panel is clear of the toolbar, which stays over whatever goes by.
  const [box, state] = [
    await panelOf(page).boundingBox(),
    await page.locator('#portada-estado').boundingBox(),
  ];
  expect(box?.y).toBeGreaterThan((state?.y ?? 0) + (state?.height ?? 0));
});

test('photos go behind the blocks chosen, pass by themselves and stop when asked', async ({
  page,
}) => {
  test.setTimeout(90_000);
  const mine = tag();
  await signedInStaff(page, ['redaccion']);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await open(page);
  const panel = panelOf(page);
  await pluses(page).first().click();
  await choice(page)
    .getByRole('button', { name: /^Fotos de fondo/u })
    .click();

  // Behind the block above, which stays the page's title; one more, and back, by the list's arrows.
  await expect(panel.getByLabel('Desde')).toHaveValue('bloque-0');
  await expect(panel.getByLabel('Hasta')).toHaveValue('bloque-0');
  await back(page).click();
  const over = panel.getByRole('list', { name: 'Sobre las fotos' }).locator('[data-pick]');
  await expect(over).toHaveCount(1);
  await add(page, 'Texto');
  await panel.getByLabel('Texto', { exact: true }).fill(`Un texto ${mine}`);
  await back(page).click();
  const text = (await listed(page)).at(-1);
  const up = panel.locator(`[data-key="${text}"] [data-step="-1"]`);
  while ((await over.count()) < 2) {
    const before = (await listed(page)).indexOf(text ?? '');
    await up.focus();
    await page.keyboard.press('Enter');
    await expect
      .poll(
        async () => (await listed(page)).indexOf(text ?? '') < before || (await over.count()) > 1,
      )
      .toBe(true);
    // Into another list or not, the focus stays on its arrow.
    await expect(up).toBeFocused();
  }
  expect(await over.last().getAttribute('data-pick')).toBe(text);
  await expect(site(page).locator(`[data-photos] [data-block="${text}"]`)).toBeVisible();
  await expect(up).toHaveAttribute('aria-disabled', 'true');
  await expectAccessible(page);

  // What is missing is said once a save is tried, and its field has the focus.
  const photos = panel.locator('[data-pick]', { hasText: 'Fotos de fondo' });
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  const choose = panel.getByRole('button', { name: 'Elegir una imagen' });
  await expect(choose).toBeFocused();
  await expect(choose).toHaveAccessibleDescription(/Falta por escribir\./u);

  const names = [`Una marcha ${mine}`, `Un cartel ${mine}`];
  for (const [index, name] of names.entries()) {
    if (index > 0) {
      await panel.getByRole('button', { name: '+ Foto' }).click();
    }
    await choose.click();
    const dialog = page.getByRole('dialog', { name: 'Elegir una imagen' });
    await dialog
      .getByLabel('Subir una nueva')
      .and(page.locator('input'))
      .setInputFiles({
        name: 'foto.png',
        mimeType: 'image/png',
        buffer: await page.screenshot(),
      });
    await dialog.getByLabel('Qué se ve').fill(name);
    const credit = `Persona de ejemplo ${index + 1}`;
    await dialog.getByLabel('De quién es').fill(credit);
    await dialog.getByRole('button', { name: 'Subirla y usarla' }).click();
    await expect(panel.getByRole('button', { name: 'Cambiarla' })).toBeVisible();
    await expect(panel.getByText(`Sale con «Foto: ${credit}».`)).toBeVisible();
  }
  // The one being changed is the one in sight, and the part of it chosen.
  await expect(site(page).getByText('Foto: Persona de ejemplo 2')).toBeVisible();
  await panel.getByLabel('Qué parte se ve, de arriba abajo').fill('0');
  await expect(site(page).getByAltText(names[1] ?? '')).toHaveCSS('object-position', '50% 0%');
  await expectAccessible(page);

  // As a visitor: they pass, and stop when told to.
  for (let seconds = 7; seconds > 4; seconds -= 1) {
    await panel.getByRole('button', { name: 'Menos: Segundos cada foto' }).click();
  }
  await expect(panel.getByRole('button', { name: 'Menos: Segundos cada foto' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await page.getByLabel('Ver como visitante').check();
  const first = site(page).getByText('Foto: Persona de ejemplo 1');
  await expect(first).toBeVisible();
  await expect(site(page).getByText('Foto: Persona de ejemplo 2')).toBeVisible({ timeout: 10_000 });
  await site(page).getByRole('button', { name: 'Parar las fotos' }).click();
  await expect(site(page).getByRole('button', { name: 'Pasar las fotos' })).toBeVisible();
  await site(page).getByRole('button', { name: 'Foto siguiente' }).click();
  await expect(first).toBeVisible();
  await page.waitForTimeout(5000);
  await expect(first).toBeVisible();
  await expectAccessible(page);

  // Whoever asked for less motion sees one, and may see the rest.
  await page.getByLabel('Ver como visitante').uncheck();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByLabel('Ver como visitante').check();
  await expect(site(page).getByRole('button', { name: 'Pasar las fotos' })).toBeVisible();
  await page.getByLabel('Ver como visitante').uncheck();

  // Behind nothing; and hidden, what was over them stays.
  await photos.click();
  await panel.getByLabel('Desde').selectOption({ label: 'Nada: las fotos solas' });
  await expect(site(page).locator('[data-photos] [data-block]')).toHaveCount(0);
  await panel.getByLabel('Desde').selectOption('bloque-0');
  await expect(site(page).locator('[data-photos] [data-block="bloque-0"]')).toBeVisible();
  await panel.getByRole('button', { name: 'Ocultar', exact: true }).click();
  await expect(site(page).getByText(/^Fotos ocultas:/u)).toBeVisible();
  await expect(site(page).locator('[data-block="bloque-0"]')).toBeVisible();
  await expectAccessible(page);
  await panel.getByRole('button', { name: 'Quitar bloque' }).click();
  await expect(photos).toHaveCount(0);
  await expect(site(page).locator('[data-block="bloque-0"]')).toBeVisible();
});

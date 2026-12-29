import type { Page } from '@playwright/test';

import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

/** A page of its own, saved, whose editor is open. */
const writtenPage = async (page: Page, body: string) => {
  const title = `Página de prueba ${tag()}`;
  const path = `/prueba-${tag()}`;
  await page.goto('/contenido/nuevo?tipo=pagina');
  await page.getByLabel('Dirección en la web').fill(path);
  await page.getByLabel('Título', { exact: true }).fill(title);
  await page.getByLabel('Texto', { exact: true }).fill(body);
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  return { title, path };
};

/** What is selected in the text, as someone would with the mouse. */
const select = (page: Page, words: string) =>
  page.getByLabel('Texto', { exact: true }).evaluate((element, looked) => {
    const area = element as unknown as {
      value: string;
      focus: () => void;
      setSelectionRange: (start: number, end: number) => void;
    };
    const start = area.value.indexOf(looked);
    area.focus();
    area.setSelectionRange(start, start + looked.length);
  }, words);

/**
 * The buttons over a page's text (content spec §4): each does what it says to what is selected, asks for what it needs,
 * leaves the cursor where writing goes on, and is undone with the keyboard as what is typed.
 */
test('the buttons over a text give it its format', async ({ page }) => {
  test.setTimeout(30_000);
  await signedInStaff(page, ['redaccion']);
  const { title, path } = await writtenPage(
    page,
    'Pedimos una pausa ya.\n\nEl tratado\n\nLo dice la propuesta.\n\n# Cómo sería el tratado\n\nAsí.',
  );
  const body = page.getByLabel('Texto', { exact: true });
  const bar = page.getByRole('group', { name: 'Formato de «Texto»' });

  await select(page, 'pausa');
  await bar.getByRole('button', { name: 'Negrita' }).click();
  await expect(body).toHaveValue(/^Pedimos una \*\*pausa\*\* ya\./u);
  await expect(body).toBeFocused();
  await page.keyboard.press('ControlOrMeta+z');
  await expect(body).toHaveValue(/^Pedimos una pausa ya\./u);
  await select(page, 'pausa');
  await page.keyboard.press('Control+b');
  await expect(body).toHaveValue(/^Pedimos una \*\*pausa\*\* ya\./u);

  await select(page, 'El tratado');
  await bar.getByRole('button', { name: 'Subapartado' }).click();
  await expect(body).toHaveValue(/\n## El tratado\n/u);

  // A link to a part of a page, found by its title.
  await select(page, 'la propuesta');
  await bar.getByRole('button', { name: 'Enlace' }).click();
  const link = page.getByRole('dialog', { name: 'Poner un enlace' });
  await expect(link.getByLabel('Texto del enlace')).toHaveValue('la propuesta');
  await link.getByRole('button', { name: 'Ponerlo en el texto' }).click();
  await expect(link.getByText('Elige adónde lleva.')).toBeVisible();
  await expectAccessible(page);
  await link.getByRole('combobox', { name: 'Lleva a' }).fill(title);
  await page.getByRole('option', { name: title }).click();
  await link.getByLabel('Apartado de la página').selectOption('Cómo sería el tratado');
  await link.getByRole('button', { name: 'Ponerlo en el texto' }).click();
  await expect(link).toHaveCount(0);
  await expect(body).toHaveValue(/Lo dice \[la propuesta\]\(#como-seria-el-tratado\)\./u);
  await expect(body).toBeFocused();

  // Another site's, with the https nobody types.
  await select(page, 'Así');
  await bar.getByRole('button', { name: 'Enlace' }).click();
  await link.getByRole('combobox', { name: 'Lleva a' }).click();
  await page.getByRole('option', { name: 'Otra dirección' }).click();
  await link.getByLabel('Dirección', { exact: true }).fill('ejemplo.test/a');
  await page.keyboard.press('Enter');
  await expect(body).toHaveValue(/\[Así\]\(https:\/\/ejemplo\.test\/a\)\.$/u);

  // The blocks, which are shown at once as the site would.
  await page.keyboard.press('End');
  await bar.getByRole('button', { name: 'Recuadro' }).click();
  const box = page.getByRole('dialog', { name: 'Poner un recuadro' });
  await box.getByRole('button', { name: 'Ponerlo en el texto' }).click();
  await expect(box.getByText('Escribe el texto.')).toBeVisible();
  await box.getByLabel('Título (opcional)').fill('Qué es «alinear»');
  await box.getByLabel('Texto', { exact: true }).fill('Que haga lo que queremos.');
  await box.getByRole('button', { name: 'Ponerlo en el texto' }).click();
  await bar.getByRole('button', { name: 'Cita' }).click();
  const quote = page.getByRole('dialog', { name: 'Poner una cita' });
  await quote.getByLabel('Qué dice').fill('Hay que parar.');
  await quote.getByLabel('Quién lo dice, o de dónde sale (opcional)').fill('Persona de ejemplo');
  await quote.getByRole('button', { name: 'Ponerlo en el texto' }).click();
  await bar.getByRole('button', { name: 'Vídeo' }).click();
  const video = page.getByRole('dialog', { name: 'Poner un vídeo' });
  await video.getByLabel('Dirección del vídeo en YouTube').fill('https://ejemplo.test/video');
  await video.getByRole('button', { name: 'Ponerlo en el texto' }).click();
  await expect(video.getByText('Esa no es la dirección de un vídeo de YouTube.')).toBeVisible();
  await video.getByLabel('Dirección del vídeo en YouTube').fill('https://youtu.be/dQw4w9WgXcQ');
  await video.getByRole('button', { name: 'Ponerlo en el texto' }).click();
  await expect(body).toHaveValue(
    /\n\n:::recuadro\{titulo="Qué es «alinear»"\}\nQue haga lo que queremos\.\n:::\n\n:::cita\{fuente="Persona de ejemplo"\}\nHay que parar\.\n:::\n\n::video\{youtube="dQw4w9WgXcQ"\}$/u,
  );
  const preview = page.getByRole('region', { name: 'Vista previa' });
  await expect(preview.getByText('Que haga lo que queremos.')).toBeVisible();
  await expect(preview.getByText('Hay que parar.')).toBeVisible();
  await expectAccessible(page);

  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  expect(path).toMatch(/^\/prueba-/u);
});

/**
 * What isn't saved is asked about before it's lost: following a link, going back, reloading or closing; and nothing is
 * asked once it's saved, nor of what doesn't leave the page.
 */
test('leaving a page with unsaved changes asks first', async ({ page }) => {
  test.setTimeout(30_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  await page.goto('/contenido');
  await writtenPage(page, 'Un texto.');
  const url = page.url();
  const body = page.getByLabel('Texto', { exact: true });
  const pages = page.getByRole('link', { name: '← Páginas' });
  let asked: string[] = [];
  let answer: 'accept' | 'dismiss' = 'dismiss';
  page.on('dialog', (dialog) => {
    asked.push(dialog.type());
    void dialog[answer]();
  });

  await body.fill('Un texto. Sin guardar.');
  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
  // Not what stays here.
  await page.getByRole('button', { name: 'Cambios (1)' }).click();
  await page.getByRole('button', { name: 'Escribir' }).click();
  expect(asked).toEqual([]);

  await pages.click();
  await expect.poll(() => asked).toEqual(['confirm']);
  await page.evaluate('history.back()');
  await expect.poll(() => asked.length).toBeGreaterThan(1);
  await expect(page).toHaveURL(`${url}?vista=texto`);
  await expect(body).toHaveValue('Un texto. Sin guardar.');

  asked = [];
  await page.close({ runBeforeUnload: true });
  await expect.poll(() => asked).toEqual(['beforeunload']);
  await expect(body).toHaveValue('Un texto. Sin guardar.');

  // Saved, it's nobody's to ask.
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);
  asked = [];

  // Another view of the same page isn't leaving it, though a link leads there.
  await page.getByRole('button', { name: 'Publicar la última versión' }).click();
  await expect(page.getByText('Publicada.', { exact: true })).toBeVisible();
  await body.fill('Un texto. Guardado después.');
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);
  await body.fill('Un texto. Sin guardar otra vez.');
  await page.getByRole('link', { name: 'Ver los cambios' }).click();
  await expect(page.getByRole('button', { name: 'Cambios (1)' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: 'Escribir' }).click();
  await expect(body).toHaveValue('Un texto. Sin guardar otra vez.');
  await body.fill('Un texto. Guardado después.');
  expect(asked).toEqual([]);

  await pages.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Páginas' })).toBeVisible();
  expect(asked).toEqual([]);

  // A new one is unsaved from its first word, and going back to choose what it is loses it too.
  await page.getByRole('link', { name: 'Nueva página' }).click();
  await page.getByRole('link', { name: 'Página', exact: true }).click();
  await page.getByLabel('Título', { exact: true }).pressSequentially('A medias');
  await page.evaluate('history.back()');
  await expect.poll(() => asked).toEqual(['confirm']);
  await expect(page.getByLabel('Título', { exact: true })).toHaveValue('A medias');
  asked = [];
  const sections = page.getByRole('navigation', { name: 'Secciones' });
  await sections.getByRole('link', { name: 'Avisos' }).click();
  await expect.poll(() => asked).toEqual(['confirm']);
  answer = 'accept';
  await sections.getByRole('link', { name: 'Avisos' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Avisos' })).toBeVisible();

  // The home page and the menu ask the same.
  answer = 'dismiss';
  await sections.getByRole('link', { name: 'Portada' }).click();
  await page.locator('[data-block="bloque-0"] [data-at="title"]').click();
  await page.getByLabel('Título', { exact: true }).fill('Otra portada');
  asked = [];
  await sections.getByRole('link', { name: 'Avisos' }).click();
  await expect.poll(() => asked).toEqual(['confirm']);
  await expect(page.getByLabel('Título', { exact: true })).toHaveValue('Otra portada');
  answer = 'accept';
  await sections.getByRole('link', { name: 'Menú y pie' }).click();
  await page.getByRole('button', { name: 'Añadir al menú' }).click();
  await page.getByRole('button', { name: /^Un enlace/u }).click();
  asked = [];
  await sections.getByRole('link', { name: 'Avisos' }).click();
  await expect.poll(() => asked).toEqual(['confirm']);
});

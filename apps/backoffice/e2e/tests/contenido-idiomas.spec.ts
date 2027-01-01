import type { Page } from '@playwright/test';

import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

const PARAGRAPH = 'Pedimos una pausa mundial, hasta que se sepa hacerla segura.';
const LAST = 'Los centros de datos son pocos y fáciles de encontrar.';

/** Publishes the version just saved, once the screen has read it. */
const publish = async (page: Page) => {
  const button = page.getByRole('button', { name: 'Publicar la última versión' });
  await expect(page.getByRole('region', { name: 'En la web' })).toContainText(
    /no la muestra|La última no está publicada/u,
  );
  await button.click();
  await expect(page.getByText(/^La web muestra la última versión, desde el /u)).toBeVisible();
};

/**
 * The site's languages (ADR-0005 of the repository): a page is translated over its Spanish text, at an address and with
 * a publication of its own; once the Spanish changes, both the list and the translation say so, with what changed,
 * until someone says the translation has it.
 */
test('a page is translated, and said to be behind when its Spanish changes', async ({ page }) => {
  test.setTimeout(90_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const mark = tag();
  const [title, translated] = [`Nuestra propuesta ${mark}`, `La nostra proposta ${mark}`];
  await page.goto('/contenido/nuevo');
  await page.getByLabel('Dirección en la web').fill(`/propuesta-${mark}`);
  await page.getByLabel('Título', { exact: true }).fill(title);
  const body = page.getByLabel('Texto', { exact: true });
  await body.fill(`${PARAGRAPH}\n\n# Cómo se vigila\n\n${LAST}`);
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await publish(page);
  const original = page.url();

  // It starts with the Spanish, which stays beside it, and says what is still in it.
  await page.getByRole('link', { name: 'Traducir al catalán / valenciano' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Traducir al catalán / valenciano' }),
  ).toBeVisible();
  await expect(body).toHaveValue(new RegExp(PARAGRAPH, 'u'));
  const still = page.getByRole('region', { name: 'Todavía en español' });
  await expect(still).toContainText('Hay 2 párrafos iguales que en el original:');
  await expect(page.getByLabel('Cómo se ha escrito')).toHaveCount(0);
  await expect(page.getByText('Mostrar la descripción bajo el título')).toHaveCount(0);
  await expectAccessible(page);
  await page.getByLabel('Título', { exact: true }).fill(translated);
  const address = page.getByLabel('Dirección en la web');
  await expect(address).toHaveValue(`/ca/la-nostra-proposta-${mark}`);
  await body.fill(`Demanem una pausa mundial.\n\n# Com es vigila\n\n${LAST}`);
  await expect(still).toContainText('Hay un párrafo igual que en el original:');
  await expect(page.getByRole('region', { name: 'En español' }).getByText(PARAGRAPH)).toBeVisible();

  // How it was translated is for whoever did to say; and its address is its language's.
  const create = page.getByRole('button', { name: 'Crear' });
  await create.click();
  const alert = page.getByRole('alert');
  await expect(alert.filter({ hasText: 'Elige cómo se ha traducido.' })).toBeVisible();
  await page.getByLabel('Cómo se ha traducido').selectOption({ label: 'Traducido por humanos' });
  await address.fill(`/proposta-${mark}`);
  await create.click();
  await expect(alert.filter({ hasText: 'empieza por la de su idioma' })).toBeVisible();
  await address.fill(`/ca/proposta-${mark}`);
  await create.click();
  await expect(page.getByRole('heading', { level: 1, name: translated })).toBeVisible();
  const translation = page.url();
  await publish(page);

  // The Spanish changes: what it leaves behind is said before it's published, and where it is after.
  await page.getByRole('link', { name: `← ${title}` }).click();
  const languages = page.getByRole('region', { name: 'Idiomas' });
  await expect(languages.getByRole('listitem').first()).toContainText(`${translated} · publicada`);
  await body.fill(
    `${PARAGRAPH.replace('segura', 'segura para todos')}\n\n# Cómo se vigila\n\n${LAST}`,
  );
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(
    page.getByText('habrá que actualizar su traducción al catalán / valenciano.'),
  ).toBeVisible();
  await publish(page);
  await expect(languages.getByRole('listitem').first()).toContainText('por actualizar');
  await page.goto('/contenido');
  await expect(page.getByText(/^Traducciones por actualizar \(\d+\):/u)).toContainText(translated);
  // A translation has no row of its own: it's in its page's.
  await expect(page.getByRole('row', { name: new RegExp(title, 'u') })).toContainText(
    'por actualizar',
  );
  await expect(page.getByRole('rowheader', { name: translated })).toHaveCount(0);
  await expectAccessible(page);

  // A word put right in Catalan is no answer to it; saying that it has the change is.
  await page.goto(translation);
  const behind = page.getByRole('region', { name: 'El texto en español ha cambiado' });
  await expect(behind).toContainText('para todos');
  await expect(behind).not.toContainText('fáciles de encontrar');
  await expectAccessible(page);
  await body.fill('Demanem una pausa mundial ja.');
  const save = page.getByRole('button', { name: 'Guardar versión' });
  await save.click();
  await expect(page.getByRole('region', { name: 'Versiones' }).getByRole('listitem')).toHaveCount(
    2,
  );
  await expect(behind).toBeVisible();
  await page.getByLabel('La traducción ya recoge estos cambios').check();
  await save.click();
  await expect(behind).toHaveCount(0);
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);
  await page.goto(original);
  await expect(languages.getByRole('listitem').first()).not.toContainText('por actualizar');
});

test('a question is translated with what it answers, and stays under its theme', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const mark = tag();
  await page.goto('/contenido/nuevo');
  await page.getByLabel('Dirección en la web').fill(`/dudas-${mark}`);
  await page.getByLabel('Título', { exact: true }).fill(`Dudas ${mark}`);
  await page.getByLabel('Texto', { exact: true }).fill('::subpaginas{como="preguntas"}');
  await page.getByRole('button', { name: 'Crear' }).click();
  const themes = page.getByRole('region', { name: 'Páginas de esta sección' });
  await themes.getByLabel('Añadir un tema').fill(`Tema ${mark}`);
  await themes.getByRole('button', { name: 'Añadir', exact: true }).click();
  await themes.getByRole('link', { name: 'Nueva página en esta sección' }).click();
  const question = `¿Una pregunta ${mark}?`;
  await page.getByLabel('Dirección en la web').fill(`/dudas-${mark}/una`);
  await page.getByLabel('Pregunta').fill(question);
  await page.getByLabel('Cómo se suele decir').fill('Bastaría con desenchufarla.');
  await page
    .getByLabel('Respuesta corta', { exact: true })
    .fill('No basta con eso, por desgracia.');
  await page
    .getByRole('combobox', { name: 'Tema', exact: true })
    .selectOption({ label: `Tema ${mark}` });
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: question })).toBeVisible();
  const original = page.url();

  await page.getByRole('link', { name: 'Traducir al gallego' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Traducir al gallego' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Tema', exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Cómo se suele decir')).toHaveValue('Bastaría con desenchufarla.');
  await expectAccessible(page);
  const inGalician = `Unha dúbida ${mark}?`;
  await page.getByLabel('Pregunta').fill(inGalician);
  await page.getByLabel('Cómo se suele decir').fill('Abondaría con desenchufala.');
  await page.getByLabel('Respuesta corta', { exact: true }).fill('Non abonda con iso.');
  await page.getByLabel('Cómo se ha traducido').selectOption({ label: 'Traducido con IA' });
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: inGalician })).toBeVisible();
  await expect(page.getByText(`/gl/unha-dubida-${mark}`).first()).toBeVisible();
  await expect(page.getByText('Hay cambios sin guardar.')).toHaveCount(0);

  // It's in its question's row, in its section, and not one more question there.
  await page.goto(original);
  await page.getByRole('link', { name: `← Dudas ${mark}` }).click();
  await themes.getByText('1 página').click();
  await expect(
    themes.getByRole('row', { name: new RegExp(question.slice(1, -1), 'u') }),
  ).toContainText('sin publicar');
  await expect(themes.getByRole('rowheader')).toHaveCount(1);
});

test('the site is offered in a language once Publicación says so, which Redacción only reads', async ({
  page,
  browser,
}) => {
  await signedInStaff(page, ['redaccion', 'publicacion']);
  await page.goto('/contenido');
  await page.getByRole('link', { name: 'Idiomas de la web' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Idiomas de la web' })).toBeVisible();
  const basque = page.getByRole('row', { name: /^euskera/iu });
  await expect(basque).toContainText('No se ofrece');
  await expect(basque).toContainText(/\d+ de \d+/u);
  await expectAccessible(page);
  await basque.getByRole('button', { name: 'Ofrecer la web en euskera' }).click();
  await expect(basque).toContainText('Se ofrece');
  await expect(page.getByText('La web ya se ofrece en euskera.')).toBeVisible();
  // What is still in Spanish is said where the Spanish is changed, and leads to where it's translated.
  await page.goto('/contenido/menu');
  await page
    .getByText('Textos del menú, la portada o los avisos por traducir:')
    .getByRole('link', { name: 'euskera' })
    .click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Menú, portada y avisos en euskera' }),
  ).toBeVisible();
  await expect(page.getByText('La web no se ofrece todavía')).toHaveCount(0);
  await page.getByRole('link', { name: '← Idiomas de la web' }).click();

  const reader = await (await browser.newContext()).newPage();
  await signedInStaff(reader, ['redaccion']);
  await reader.goto('/contenido/idiomas');
  await expect(reader.getByRole('row', { name: /^euskera/iu })).toContainText('Se ofrece');
  await expect(reader.getByRole('button', { name: /Ofrecer|Quitar/u })).toHaveCount(0);
  await expect(reader.getByText('Solo Publicación decide')).toBeVisible();

  await basque.getByRole('button', { name: 'Quitar de la web el euskera' }).click();
  await expect(basque).toContainText('No se ofrece');
});

/**
 * What the site says besides its pages (ADR-0005 of the repository, point 6): each text in Spanish beside its
 * translation, which Redacción saves and Publicación makes the site's.
 */
test('a notice is translated beside its Spanish, saved for whoever goes on, and published', async ({
  page,
  browser,
}) => {
  test.setTimeout(90_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const notice = `Protesta de prueba ${tag()}`;
  await page.goto('/contenido/avisos');
  const adding = page.getByRole('region', { name: 'Nuevo aviso' });
  await adding.getByLabel('Texto').fill(notice);
  await adding.getByLabel('Empieza').fill('2099-01-01T10:00');
  await adding.getByRole('button', { name: 'Crear el aviso' }).click();
  await expect(page.getByText('Aviso creado.')).toBeVisible();

  await page.goto('/contenido/idiomas');
  await page.getByRole('link', { name: /^Menú, portada y avisos en gallego: \d+ de \d+/u }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Menú, portada y avisos en gallego' }),
  ).toBeVisible();
  await expect(page.getByText('La web no se ofrece todavía en gallego')).toBeVisible();
  const notices = page.getByRole('region', { name: 'Avisos' });
  const mine = notices.getByRole('listitem').filter({ hasText: notice });
  const field = notices.getByLabel(notice, { exact: true });
  await expect(mine).toContainText('Falta');
  await expect(mine).toContainText('La web aún no lo dice en español.');
  await expectAccessible(page);

  // The same in both, at a press, and then put into Galician.
  await mine.getByRole('button', { name: `Se dice igual que en español: ${notice}` }).click();
  await expect(field).toHaveValue(notice);
  await expect(mine).toContainText('Sin publicar');
  await field.fill(`${notice} (gl)`);
  await page.getByRole('button', { name: 'Guardar borrador' }).click();
  await expect(page.getByText('Borrador guardado.')).toBeVisible();
  await page.reload();
  await expect(field).toHaveValue(`${notice} (gl)`);
  await expect(mine).toContainText('Sin publicar');

  // Someone who only writes goes on from there, and publishes nothing; whoever had it open loses nobody's words.
  const reader = await (await browser.newContext()).newPage();
  await signedInStaff(reader, ['redaccion']);
  await reader.goto('/contenido/idiomas/gl');
  await expect(reader.getByRole('button', { name: 'Publicar' })).toHaveCount(0);
  await reader.getByLabel(notice, { exact: true }).fill(`${notice}, en galego`);
  await reader.getByRole('button', { name: 'Guardar borrador' }).click();
  await expect(reader.getByText('Borrador guardado.')).toBeVisible();
  await field.fill('Outra cousa');
  await page.getByRole('button', { name: 'Guardar borrador' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Alguien ha cambiado' })).toBeVisible();
  await expect(field).toHaveValue('Outra cousa');

  await field.fill(`${notice} (gl)`);
  await page.reload();
  await expect(field).toHaveValue(`${notice}, en galego`);
  await page.getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByText('Publicado: la web ya lo dice así.')).toBeVisible();
  await expect(mine).toContainText('Publicado');
  await page.getByLabel('Ver solo los que faltan').check();
  await expect(mine).toHaveCount(0);

  // On a phone, a text over its field, and nothing wider than the screen.
  await page.setViewportSize({ width: 360, height: 740 });
  await page.getByLabel('Ver solo los que faltan').uncheck();
  await expect(field).toBeVisible();
  expect(
    await page.evaluate(
      'document.documentElement.scrollWidth - document.documentElement.clientWidth',
    ),
  ).toBeLessThanOrEqual(0);
  await expectAccessible(page);
});

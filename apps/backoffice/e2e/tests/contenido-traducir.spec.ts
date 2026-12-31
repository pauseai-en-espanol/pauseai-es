import type { Page } from '@playwright/test';

import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

/**
 * «Traducir con IA» (ADR-0009), with a stand-in for Claude that says each line again with « (ia)» after it
 * (fake-claude.ts): it fills what whoever translates then reads, corrects and saves, and saves nothing.
 */

const tag = () => crypto.randomUUID().slice(0, 8);

const publish = async (page: Page) => {
  await page.getByRole('button', { name: 'Publicar la última versión' }).click();
  await expect(page.getByText(/^La web muestra la última versión, desde el /u)).toBeVisible();
};

test('a page is translated with AI, brought up to date and undone, and saved only by a person', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const mark = tag();
  const title = page.getByLabel('Título', { exact: true });
  const body = page.getByLabel('Texto', { exact: true });
  await page.goto('/contenido/nuevo');
  await page.getByLabel('Dirección en la web').fill(`/tratado-${mark}`);
  await title.fill(`El tratado ${mark}`);
  await body.fill('Pedimos una pausa.\n\n::video{youtube="dQw4w9WgXcQ"}');
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: `El tratado ${mark}` })).toBeVisible();
  await publish(page);
  const original = page.url();

  await page.getByRole('link', { name: 'Traducir al catalán / valenciano' }).click();
  const whole = page.getByRole('region', { name: 'Traducir con IA' });
  await expect(whole).toContainText('No guarda nada.');
  await whole.getByRole('button', { name: 'Traducir con IA' }).click();
  await expect(whole.getByRole('status')).toHaveText(/^Traduciendo…/u);
  await expect(whole.getByRole('status')).toHaveText(/^Traducido con IA, sin guardar\./u);
  await expect(title).toHaveValue(`El tratado ${mark} (ia)`);
  await expect(body).toHaveValue('Pedimos una pausa. (ia)\n\n::video{youtube="dQw4w9WgXcQ"}');
  await expect(page.getByLabel('Dirección en la web')).toHaveValue(`/ca/el-tratado-${mark}-ia`);
  await expect(page.getByLabel('Cómo se ha traducido')).toHaveValue('ai');
  await expectAccessible(page);

  // It goes back to what there was, and a whole one asks first where something is written.
  await whole.getByRole('button', { name: 'Deshacer' }).click();
  await expect(title).toHaveValue(`El tratado ${mark}`);
  await expect(page.getByLabel('Cómo se ha traducido')).toHaveValue('');
  await title.fill('El tractat');
  await whole.getByRole('button', { name: 'Traducir con IA' }).click();
  await expect(whole).toContainText('sustituye todo lo que hay escrito');
  await expectAccessible(page);
  await whole.getByRole('button', { name: 'Cancelar' }).click();
  await expect(title).toHaveValue('El tractat');
  await body.fill('Demanem una pausa.\n\n::video{youtube="dQw4w9WgXcQ"}');
  await page.getByLabel('Cómo se ha traducido').selectOption({ label: 'Traducido por humanos' });
  await page.getByLabel('Dirección en la web').fill(`/ca/tractat-${mark}`);
  await page.getByRole('button', { name: 'Crear' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'El tractat' })).toBeVisible();
  const translation = page.url();

  // The Spanish changes: only what follows from it does, and it's saved as having it.
  await page.goto(original);
  await body.fill('Pedimos una pausa ya.\n\n::video{youtube="dQw4w9WgXcQ"}');
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByText('Versión guardada.')).toBeVisible();
  await publish(page);
  await page.goto(translation);
  const update = page.getByRole('region', { name: 'Poner al día con IA' });
  await update.getByRole('button', { name: 'Poner al día con IA' }).click();
  await expect(body).toHaveValue('Demanem una pausa. (al día)\n\n::video{youtube="dQw4w9WgXcQ"}');
  await expect(title).toHaveValue('El tractat');
  await expect(page.getByLabel('La traducción ya recoge estos cambios')).toBeChecked();
  await expect(page.getByText('Hay cambios sin guardar.')).toBeVisible();
  await page.getByRole('button', { name: 'Guardar versión' }).click();
  await expect(page.getByRole('region', { name: 'El texto en español ha cambiado' })).toHaveCount(
    0,
  );
});

test('what the site says besides its pages is filled where it’s empty', async ({ page }) => {
  await signedInStaff(page, ['redaccion', 'publicacion']);
  const [one, other] = [`Aviso de prueba ${tag()}`, `Aviso de prueba ${tag()}`];
  await page.goto('/contenido/avisos');
  const adding = page.getByRole('region', { name: 'Nuevo aviso' });
  for (const notice of [one, other]) {
    await adding.getByLabel('Texto').fill(notice);
    await adding.getByLabel('Empieza').fill('2099-01-01T10:00');
    await adding.getByRole('button', { name: 'Crear el aviso' }).click();
    await expect(page.getByRole('main').getByText(notice)).toBeVisible();
  }
  await page.goto('/contenido/idiomas/eu');
  const field = page.getByLabel(one, { exact: true });
  await field.fill('Nirea');
  await page.getByRole('button', { name: 'Traducir con IA lo que falta' }).click();
  await expect(
    page.getByText(/^(\d+ textos traducidos|1 texto traducido) con IA, sin guardar\./u),
  ).toBeVisible();
  await expect(page.getByText('No falta ninguno.')).toBeVisible();
  await expect(field).toHaveValue('Nirea');
  await expect(page.getByLabel(other, { exact: true })).toHaveValue(`${other} (ia)`);
  await expect(page.getByRole('button', { name: 'Traducir con IA lo que falta' })).toHaveCount(0);
  await expectAccessible(page);
});

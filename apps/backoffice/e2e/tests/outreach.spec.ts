import { expectAccessible } from '../axe.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

const tag = () => crypto.randomUUID().slice(0, 8);

test('Siguiente: take the next target, open the letter in my own mail, and record that it went', async ({
  page,
}) => {
  await signedInStaff(page, ['outreach']);
  const origin = new URL(page.url()).origin;
  const post = async (method: 'POST' | 'PUT', url: string, data: object) => {
    const response = await page.request.fetch(url, { method, headers: { origin }, data });
    expect(response.status(), url).toBeLessThan(300);
    return response.status() === 204 ? {} : ((await response.json()) as { id?: string });
  };
  const name = `Carta de prueba ${tag()}`;
  const { id: campaign } = await post('POST', '/api/outreach/campaigns', {
    slug: `prueba-${tag()}`,
    name,
    signature: 'Equipo de ejemplo',
    status: 'active',
  });
  await post('PUT', `/api/outreach/campaigns/${campaign}/template`, {
    subject: 'Para {{org}}',
    body: '{{saludo}}\n\nUn párrafo de ejemplo con una cifra inventada.\n\n{{firma}}',
    sources: ['https://ejemplo.test/carta'],
  });
  const { id: organisationId } = await post('POST', '/api/outreach/organisations', {
    name: `Asociación de prueba ${tag()}`,
    kind: 'association',
  });
  const person = `Berta Prueba ${tag()}`;
  const { id: contact } = await post('POST', '/api/outreach/contacts', {
    organisationId,
    personName: person,
    emails: [`berta.${tag()}@ejemplo.test`],
  });
  await post('POST', `/api/outreach/campaigns/${campaign}/targets`, { contactIds: [contact] });

  await page.goto(`/siguiente?campana=${campaign}`);
  await expect(page.getByRole('heading', { name: person })).toBeVisible();
  await expect(page.getByText(`Estimado/a ${person}:`, { exact: false })).toBeVisible();
  // Nobody's yet: it is taken before anything can be sent.
  await expect(page.getByRole('link', { name: 'Abrir en mi correo' })).toHaveCount(0);
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Me lo quedo' }).click();
  const mail = page.getByRole('link', { name: 'Abrir en mi correo' });
  await expect(mail).toHaveAttribute('href', /^mailto:berta\.[\da-f]{8}@ejemplo\.test\?subject=/u);
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Sí, enviada' }).click();
  await expect(page.getByText('No te queda nadie a quien escribir ahora mismo.')).toBeVisible();

  await page.goto(`/contactos/${contact}`);
  await expect(page.getByRole('link', { name })).toBeVisible();
  await expectAccessible(page);
});

/** PLAN R99: a contact needn't be at an organisation, but is never nobody. */
test('a contact at no organisation: added by name alone, never as nobody', async ({ page }) => {
  await signedInStaff(page, ['outreach']);
  await page.goto('/contactos#nuevo');
  const form = page.locator('#nuevo');
  const person = form.getByRole('textbox', { name: 'Persona', exact: true });
  const create = form.getByRole('button', { name: 'Crear el contacto' });

  await create.click();
  await expect(
    form.getByText('Falta a quién: el nombre de la persona, la organización o las dos cosas.'),
  ).toBeVisible();
  await expect(person).toHaveAttribute('aria-invalid', 'true');

  const name = `Prueba Persona ${tag()}`;
  await person.fill(name);
  await form.getByRole('textbox', { name: 'Cargo', exact: true }).fill('Periodista por su cuenta');
  await create.click();
  await expect(page).toHaveURL(/\/contactos\/[0-9a-f-]{36}$/u);
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await expect(page.getByText('Periodista por su cuenta', { exact: true }).first()).toBeVisible();
  await expectAccessible(page);
});

/** PLAN R101: the organisation comes from the directory, or joins it there; any number of emails, phones and webs. */
test('a contact at an organisation the directory lacks, with two emails', async ({ page }) => {
  await signedInStaff(page, ['outreach']);
  await page.goto('/contactos#nuevo');
  const form = page.locator('#nuevo');
  const org = `Prueba Medio ${tag()}`;
  const organisation = form.getByRole('combobox', { name: 'Organización', exact: true });
  await organisation.selectOption({ label: 'Otra…' });
  const create = form.getByRole('button', { name: 'Crear el contacto' });
  // "Otra…" with no name is nobody's organisation.
  await create.click();
  await expect(form.getByText('Escribe el nombre de la organización nueva.')).toBeVisible();
  await form.getByRole('textbox', { name: 'Nombre de la organización' }).fill(org);
  await form.getByRole('textbox', { name: 'Persona', exact: true }).fill('Prueba Periodista');
  const first = `redaccion.${tag()}@ejemplo.test`;
  const second = `prueba.${tag()}@ejemplo.test`;
  await form.getByRole('textbox', { name: 'Correo 1' }).fill(first);
  await form.getByRole('button', { name: 'Añadir otro correo' }).click();
  await expect(form.getByRole('textbox', { name: 'Correo 2' })).toBeFocused();
  await page.keyboard.type(second);
  // Their profiles (PLAN R123): a link says its network by itself; a user name doesn't, and the form says so.
  const user = `prueba.${tag()}`;
  await form
    .getByRole('textbox', { name: 'Usuario o enlace 1' })
    .fill(`https://instagram.com/${user}?hl=es`);
  const network = form.getByRole('combobox', { name: 'Red 1' });
  await expect(network).toHaveValue('instagram');
  await expect(network).toBeDisabled();
  await form.getByRole('button', { name: 'Añadir otra red' }).click();
  await expect(form.getByRole('textbox', { name: 'Usuario o enlace 2' })).toBeFocused();
  await page.keyboard.type(user);
  await expectAccessible(page);
  await create.click();
  await expect(form.getByText(/Revisa las redes sociales/u)).toBeVisible();
  await form.getByRole('combobox', { name: 'Red 2' }).selectOption({ label: 'LinkedIn' });
  // LinkedIn's names have no dots.
  await create.click();
  await expect(form.getByText(/Revisa las redes sociales/u)).toBeVisible();
  await form.getByRole('combobox', { name: 'Red 2' }).selectOption({ label: 'Threads' });
  await create.click();

  await expect(page).toHaveURL(/\/contactos\/[0-9a-f-]{36}$/u);
  await expect(page.getByRole('heading', { level: 1, name: 'Prueba Periodista' })).toBeVisible();
  const details = page.getByRole('region', { name: 'Cómo escribirle' });
  await expect(details.getByRole('listitem')).toHaveText([
    first,
    second,
    `@${user} · Instagram`,
    `@${user} · Threads`,
  ]);
  await expect(details.getByRole('link', { name: `@${user}` }).first()).toHaveAttribute(
    'href',
    `https://instagram.com/${user}`,
  );
  // Edited, they come back as they were typed; saved untouched, nothing changes; one taken away is gone.
  await page.getByRole('button', { name: 'Editar los datos' }).click();
  await expect(page.getByRole('textbox', { name: 'Usuario o enlace 2' })).toHaveValue(`@${user}`);
  await expect(page.getByRole('combobox', { name: 'Red 2' })).toHaveValue('threads');
  await page.getByRole('button', { name: 'Quitar la red 1' }).click();
  await page.getByRole('button', { name: 'Guardar los datos' }).click();
  await expect(page.getByText('Datos guardados.')).toBeVisible();
  await expect(details.getByRole('listitem')).toHaveText([first, second, `@${user} · Threads`]);
  await page.getByRole('link', { name: org }).click();
  await expect(page.getByRole('heading', { level: 1, name: org })).toBeVisible();
});

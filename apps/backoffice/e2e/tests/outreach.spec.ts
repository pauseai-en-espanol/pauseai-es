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
  await post('PUT', `/api/outreach/campaigns/${campaign}/templates/A`, {
    subject: 'Para {{org}}',
    body: '{{saludo}}\n\n{{anchor}}\n\n{{firma}}',
    sources: ['https://ejemplo.test/carta'],
  });
  await post('PUT', `/api/outreach/campaigns/${campaign}/anchors/empleo`, {
    label: 'Empleo',
    text: 'Un párrafo de ejemplo con una cifra inventada.',
    sources: ['https://ejemplo.test/cifra'],
  });
  const person = `Berta Prueba ${tag()}`;
  const { id: contact } = await post('POST', '/api/outreach/contacts', {
    orgDisplay: `Asociación de prueba ${tag()}`,
    personName: person,
    email: `berta.${tag()}@ejemplo.test`,
    tier: 'A',
    anchor: 'empleo',
    reason: 'Preside una asociación de ejemplo',
    sources: ['https://ejemplo.test/fuente'],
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
  await expect(page.getByText('Organización, como sale en el listado')).toHaveCount(0);
  await expectAccessible(page);
});

import { expectAccessible } from '../axe.js';
import { mailFor } from '../mail.js';
import { uniqueName } from '../names.js';
import { FORMS_URL } from '../servers.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

/**
 * Correos (member emails spec, step E2): an admin picks people in Personas, writes an email for them, sees who will get
 * it and who won't and why, sends themselves a test, presses send, and stops it; then records, on a person's page, that
 * someone doesn't want these emails. Fictional people, in a province of this run's own.
 */
test('an admin writes an email for some people, tests it, sends it and stops it', async ({
  page,
}) => {
  const admin = await signedInStaff(page, ['admin']);
  const province = `Provincia ${uniqueName()}`;
  const origin = new URL(page.url()).origin;
  const add = async (name: string, email?: string) => {
    const response = await page.request.post('/api/intake', {
      headers: { origin },
      data: { name, province, decision: 'new', ...(email ? { email } : {}) },
    });
    expect(response.status()).toBe(201);
    return ((await response.json()) as { personId: string }).personId;
  };
  const first = uniqueName();
  const firstId = await add(first, `${crypto.randomUUID()}@ejemplo.test`);
  await add(uniqueName(), `${crypto.randomUUID()}@ejemplo.test`);
  await add(uniqueName());

  await page.goto(`/personas?provincia=${encodeURIComponent(province)}`);
  await page.getByRole('link', { name: 'Escribir un correo a estas personas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nuevo correo' })).toBeVisible();
  await expect(page.getByText(`Provincia o región: ${province}`)).toBeVisible();

  await page.getByLabel('Asunto').fill('Reunión de bienvenida');
  const body = page.getByLabel('Mensaje', { exact: true });
  await body.fill('Hola, {name}: el jueves os esperamos.');
  await expect(page.getByText('{name} no es un marcador: solo vale {nombre}.')).toBeVisible();
  await body.fill('Hola, {nombre}: el jueves os esperamos en la reunión de bienvenida.');
  await expect(
    page.getByText(/Hola, Persona: el jueves os esperamos en la reunión de bienvenida\./u),
  ).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Guardar el borrador' }).click();

  await expect(page).toHaveURL(/\/correos\/[0-9a-f-]{36}$/u);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Reunión de bienvenida' }),
  ).toBeVisible();
  await expect(page.getByText('Lo recibirán 2 personas.')).toBeVisible();
  await expect(page.getByText('Sin correo: 1')).toBeVisible();
  await expect(page.getByRole('link', { name: first })).toBeVisible();
  await expectAccessible(page);

  await page.getByRole('button', { name: 'Enviarme una prueba' }).click();
  await expect(page.getByText('Prueba enviada a tu dirección.')).toBeVisible();
  const [trial] = await mailFor(admin.email);
  expect(trial?.headers.subject).toBe('[Prueba] Reunión de bienvenida');
  expect(trial?.text).toContain(`Hola, ${admin.name}: el jueves`);
  expect(trial?.text).toContain(`${FORMS_URL}/baja?t=prueba`);
  expect(trial?.headers['list-unsubscribe']).toBe(`<${FORMS_URL}/baja/confirmar?t=prueba>`);
  expect(trial?.headers['list-unsubscribe-post']).toBe('List-Unsubscribe=One-Click');

  await page.getByRole('button', { name: 'Enviar a 2 personas' }).click();
  const asking = page.getByRole('group', { name: 'Enviar a 2 personas' });
  await expect(asking.getByText(/^¿Enviar «Reunión de bienvenida» a 2 personas\?/u)).toBeVisible();
  await asking.getByRole('button', { name: 'Enviar a 2 personas' }).click();
  await expect(page.getByText('Enviándose.')).toBeVisible();
  await expect(page.getByText(/^Enviándose · 0 de 2 enviados$/u)).toBeVisible();
  await expect(page.getByText(`${first}: En cola`)).toBeVisible();

  await page.getByRole('button', { name: 'Detener' }).click();
  await page
    .getByRole('group', { name: 'Detener' })
    .getByRole('button', { name: 'Detener' })
    .click();
  await expect(page.getByText('Envío detenido.')).toBeVisible();
  await expect(page.getByText(`${first}: No enviado: se detuvo`)).toBeVisible();
  await expectAccessible(page);

  await page.goto('/correos');
  await expect(page.getByRole('link', { name: 'Reunión de bienvenida' }).first()).toBeVisible();

  // At their request, a person says no to these emails.
  await page.goto(`/personas/${firstId}`);
  await expect(page.getByText('Recibe los correos de la asociación.')).toBeVisible();
  await page.getByRole('button', { name: 'Ha pedido no recibir correos' }).click();
  await page
    .getByRole('group', { name: 'Ha pedido no recibir correos' })
    .getByRole('button', { name: 'Anotarlo' })
    .click();
  await expect(
    page.getByText(/^No quiere correos de la asociación desde el .+ \(lo anotó el equipo\)\.$/u),
  ).toBeVisible();
});

test('Correos is for admins: onboarding learns who writes them', async ({ page }) => {
  await signedInStaff(page, ['onboarding']);
  await page.goto('/correos');
  await expect(
    page.getByText('Los correos a la comunidad los escribe y los envía administración.'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Correos' })).toHaveCount(0);
});

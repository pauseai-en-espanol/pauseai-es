import { expectAccessible } from '../axe.js';
import { mailFor } from '../mail.js';
import { uniqueName } from '../names.js';
import { FORMS_URL } from '../servers.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

/**
 * Correos (member emails spec, steps E2 to E4): an admin picks people in Personas, writes an email for them, sees who
 * will get it and who won't and why, sends themselves a test and presses send; it goes out, each to its person, and
 * their history says so; one says no from the link at its end, the other by a mail provider's one-click post; then, at
 * the first's request, the admin records on their page that they want them again. "Detener" is the API's tests' (here
 * the email has gone before it could be pressed). Fictional people, in a province of their own.
 */
test('an admin writes an email for some people, tests it and sends it, and it goes out', async ({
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
  const firstEmail = `${crypto.randomUUID()}@ejemplo.test`;
  const firstId = await add(first, firstEmail);
  const second = uniqueName();
  const secondEmail = `${crypto.randomUUID()}@ejemplo.test`;
  const secondId = await add(second, secondEmail);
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

  // Delivery starts with the press (step E3): both go out, each to its person, with a link that says no for them.
  await expect(async () => {
    await page.reload();
    await expect(page.getByText(/^Enviado · 2 de 2 enviados$/u)).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });
  await expect(page.getByText(new RegExp(`^${first}: Enviado el `, 'u'))).toBeVisible();
  const [email] = await mailFor(firstEmail);
  expect(email?.headers.subject).toBe('Reunión de bienvenida');
  expect(email?.text).toContain(`Hola, ${first}: el jueves`);
  expect(email?.text).toMatch(new RegExp(`${FORMS_URL}/baja\\?t=[A-Za-z0-9_-]{43}`, 'u'));
  expect(email?.headers['list-unsubscribe-post']).toBe('List-Unsubscribe=One-Click');
  await expectAccessible(page);

  await page.goto('/correos');
  await expect(page.getByRole('link', { name: 'Reunión de bienvenida' }).first()).toBeVisible();

  // Their history says so.
  await page.goto(`/personas/${firstId}`);
  await expect(page.getByText('Correo a la comunidad: «Reunión de bienvenida»')).toBeVisible();

  // The link at its end (step E4): the page asks, and only its button says no.
  const link =
    new RegExp(`${FORMS_URL}/baja\\?t=[A-Za-z0-9_-]{43}`, 'u').exec(email?.text ?? '')?.[0] ?? '';
  await page.goto(link);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Correos de la asociación' }),
  ).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Dejar de recibirlos' }).click();
  await expect(page.getByText('Hecho: no te escribiremos más correos como ese.')).toBeVisible();
  // A mail provider's one-click post (RFC 8058), for the other.
  const [other] = await mailFor(secondEmail);
  const oneClick = (other?.headers['list-unsubscribe'] ?? '').slice(1, -1);
  expect(oneClick).toMatch(new RegExp(`^${FORMS_URL}/baja/confirmar\\?t=`, 'u'));
  expect(
    (await page.request.post(oneClick, { form: { 'List-Unsubscribe': 'One-Click' } })).status(),
  ).toBe(200);
  await page.goto(`/personas/${secondId}`);
  await expect(
    page.getByText(
      /^No quiere correos de la asociación desde el .+ \(desde el enlace de un correo\)\.$/u,
    ),
  ).toBeVisible();
  await page.goto(`/personas/${firstId}`);
  await expect(
    page.getByText(
      /^No quiere correos de la asociación desde el .+ \(desde el enlace de un correo\)\.$/u,
    ),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Ha pedido volver a recibirlos' }).click();
  await page
    .getByRole('group', { name: 'Ha pedido volver a recibirlos' })
    .getByRole('button', { name: 'Anotarlo' })
    .click();
  await expect(page.getByText('Recibe los correos de la asociación.')).toBeVisible();
});

test('Correos is for admins: onboarding learns who writes them', async ({ page }) => {
  await signedInStaff(page, ['onboarding']);
  await page.goto('/correos');
  await expect(
    page.getByText('Los correos a la comunidad los escribe y los envía administración.'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Correos' })).toHaveCount(0);
});

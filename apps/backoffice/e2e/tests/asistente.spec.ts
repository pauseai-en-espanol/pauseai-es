import { expectAccessible } from '../axe.js';
import { STAFF_URL } from '../servers.js';
import { signedInStaff } from '../staff.js';
import { expect, test } from '../test.js';

/**
 * The writing assistant (ADR-0008), end to end: Redacción makes a key in Ajustes, a program uses it to add a picture and
 * save a page's draft with it, which the staff app says of both, and the key revoked opens nothing. The
 * program is this test itself, asking as one would: over HTTP, with the key and no browser.
 */
test('Redacción connects a writing assistant, reads the draft it saves, and revokes its key', async ({
  page,
}) => {
  await signedInStaff(page, ['redaccion']);
  await page.goto('/ajustes');
  const section = page.getByRole('region', { name: 'Asistente de escritura' });
  await expect(section.getByText('Aún no has conectado ningún asistente.')).toBeVisible();
  await section.getByLabel('Nombre de la clave').fill('Claude de ejemplo');
  await section.getByRole('button', { name: 'Crear una clave' }).click();

  const shown = section.getByRole('group', { name: /^Copia la clave ahora/u });
  await expect(shown).toBeFocused();
  const command = await shown.getByText(/^claude mcp add /u).innerText();
  const key = /Bearer (asistente_[\w-]{43})"$/u.exec(command)?.[1] ?? '';
  expect(command).toContain(` ${STAFF_URL}/api/mcp `);
  await expect(shown.getByText(key, { exact: true })).toBeVisible();
  await expectAccessible(page);

  /** What a tool answers, called with the key. */
  const call = async (name: string, args: Record<string, unknown>) => {
    const response = await fetch(`${STAFF_URL}/api/mcp`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${key}`,
        accept: 'application/json, text/event-stream',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name, arguments: args },
      }),
    });
    if (!response.ok) {
      return { status: response.status, text: '' };
    }
    // A client of the protocol's older versions is answered with a stream of one message.
    const message = /^data: (.+)$/mu.exec(await response.text())?.[1] ?? '';
    const { result } = JSON.parse(message) as { result: { content: { text: string }[] } };
    return { status: response.status, text: result.content[0]?.text ?? '' };
  };

  // A picture goes to an address of its own, as `curl --upload-file` sends it.
  const mine = crypto.randomUUID().slice(0, 8);
  const seen = `Una pancarta ${mine}`;
  const { upload_url: address } = JSON.parse((await call('add_image', { alt: seen })).text) as {
    upload_url: string;
  };
  const sent = await fetch(address, {
    method: 'PUT',
    body: new Uint8Array(await page.screenshot()),
  });
  expect(sent.status).toBe(201);
  const { markdown } = (await sent.json()) as { markdown: string };

  const path = `/prueba-${mine}`;
  const answer = await call('save_draft', {
    path,
    title: 'Página de un asistente',
    description: 'Una descripción de prueba.',
    body: `Escrita por un programa.\n\n${markdown}\n\n:::recuadro\nUn recuadro.\n:::`,
    base_revision: null,
  });
  expect(answer.status).toBe(200);
  const { review_at: review } = JSON.parse(answer.text) as { review_at: string };

  // Put away, the key is never shown again.
  await section.getByRole('button', { name: 'Ya la he copiado' }).click();
  await expect(page.getByText(key)).toHaveCount(0);
  await page.reload();
  const list = section.getByRole('list', { name: 'Tus claves' });
  await expect(list.getByText('Claude de ejemplo', { exact: true })).toBeVisible();
  await expect(list.getByText(/usada por última vez el .* · caduca el /u)).toBeVisible();
  await expect(page.getByText(key)).toHaveCount(0);
  await expectAccessible(page);

  // The draft, where the assistant says it is: written with it, and not on the site.
  await page.goto(review);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Página de un asistente' }),
  ).toBeVisible();
  await expect(page.getByText('La web no la muestra.')).toBeVisible();
  await expect
    .poll(() =>
      page
        .getByRole('img', { name: seen })
        .evaluate((drawn) => (drawn as unknown as { naturalWidth: number }).naturalWidth > 0),
    )
    .toBe(true);
  const version = page.getByRole('region', { name: 'Versiones' }).getByRole('listitem');
  await expect(version).toContainText('con su asistente');
  await version.getByRole('link').click();
  await expect(page.getByText('con su asistente')).toBeVisible();
  await expectAccessible(page);

  await page.goto('/contenido/imagenes');
  await expect(page.getByRole('article', { name: seen })).toContainText('con su asistente');

  await page.goto('/ajustes');
  await list.getByRole('button', { name: 'Revocar la clave «Claude de ejemplo»' }).click();
  await section.getByRole('button', { name: 'Sí, continuar' }).click();
  await expect(section.getByText('Aún no has conectado ningún asistente.')).toBeVisible();
  expect((await call('list_pages', {})).status).toBe(401);
});

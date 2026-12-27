import type { ShownEntry } from '@backoffice/domain/navigation';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const usePathname = vi.hoisted(() => vi.fn(() => '/'));
vi.mock('next/navigation', () => ({ usePathname }));

const { Footer } = await import('./Footer');
const { Header } = await import('./Header');
const { Notice } = await import('./Notice');

const entries = (count: number): ShownEntry[] =>
  Array.from({ length: count }, (_, index) => ({
    label: `Una sección ${index}`,
    href: `/seccion-${index}`,
    highlighted: false,
  }));
const header = (menu: ShownEntry[]) => renderToStaticMarkup(createElement(Header, { menu }));

describe('the menu and the footer, as the backoffice has them', () => {
  it('draws links and groups, on a computer and on a phone', () => {
    const html = header([
      { label: 'La pausa', href: '/pausa', highlighted: false },
      {
        label: 'Actúa',
        links: [{ label: 'Dona', href: 'https://example.org/dona' }],
        highlighted: true,
      },
    ]);
    expect(html.match(/href="\/pausa"/gu)).toHaveLength(2);
    expect(html.match(/href="https:\/\/example.org\/dona"/gu)).toHaveLength(2);
    expect(html).toContain('Actúa</summary>');
  });

  it('puts in one line only a menu that fits, and draws none when there’s nothing in it', () => {
    expect(header(entries(3))).toContain('hide');
    expect(header(entries(10))).toContain('class="d_none"');
    expect(header(entries(3))).not.toContain('class="d_none"');
    expect(header([])).not.toContain('<nav');
  });

  it('draws the footer’s button only when there’s one', () => {
    const footer = (button: { label: string; href: string } | null) =>
      renderToStaticMarkup(
        createElement(Footer, {
          footer: {
            button,
            columns: [{ label: 'Legal', links: [{ label: 'Aviso legal', href: '/legal' }] }],
          },
          channels: [{ channel: 'bluesky', url: 'https://example.org/azul' }],
        }),
      );
    expect(footer({ label: 'Únete', href: '/inscripcion' })).toContain('href="/inscripcion"');
    expect(footer(null)).not.toContain('Únete');
    expect(footer(null)).toContain('aria-label="Bluesky"');
    expect(footer(null)).toContain('href="/legal"');
  });
});

describe('the notice over the header', () => {
  const notice = {
    id: '0190f8c4-0000-7000-8000-000000000001',
    text: 'Protesta de ejemplo',
    href: '/protesta',
  };
  const drawn = (shown: typeof notice | undefined) =>
    renderToStaticMarkup(createElement(Notice, { notice: shown }));

  it('is drawn with the page, its link and a button that closes it', () => {
    const html = drawn(notice);
    expect(html).toContain('<a');
    expect(html).toContain('href="/protesta"');
    expect(html).toContain('Protesta de ejemplo');
    expect(html).toContain('aria-label="Cerrar el aviso"');
    expect(html).toContain(`data-aviso="${notice.id}"`);
  });

  it('isn’t drawn on the page it leads to, nor when there’s none', () => {
    usePathname.mockReturnValueOnce('/protesta');
    expect(drawn(notice)).toBe('');
    expect(drawn(undefined)).toBe('');
  });

  it('never puts the notice’s words in the script', () => {
    const [, script] = drawn({ ...notice, text: '</script><b>x' }).split('<script>');
    expect(script).not.toContain('<b>');
  });
});

import { describe, expect, it } from 'vitest';

import { plainText } from './content.js';
import { byTheme, searchQuestions, textProblems, THEME } from './section-pages.js';

const question = (
  title: string,
  over: Partial<Parameters<typeof searchQuestions>[0][number]> = {},
) => ({
  title,
  description: null,
  theme: 'Capacidades y control',
  claim: null,
  answer: null,
  keywords: null,
  ...over,
});

describe('what a page’s short texts may have (content spec §3d)', () => {
  it('is Markdown without blocks, in the answer and in the sources, where it has them', () => {
    expect(textProblems({ answer: null, sources: null })).toEqual({});
    expect(textProblems({ answer: 'Con **un** [enlace](/propuesta).', sources: null })).toEqual({});
    expect(
      textProblems({
        answer: 'Uno.\n\n::subpaginas',
        sources: ':::cita\nDos.\n:::\n\n<b>tres</b>',
      }),
    ).toEqual({
      answer: [{ kind: 'blockHere', line: 3, name: 'subpaginas' }],
      sources: [
        { kind: 'blockHere', line: 1, name: 'cita' },
        { kind: 'html', line: 5 },
        { kind: 'html', line: 5 },
      ],
    });
  });

  it('is under a theme with a name of a line', () => {
    for (const name of ['E', 'Europa', 'Uno, dos y «tres»', 'a'.repeat(60)]) {
      expect(THEME.test(name), name).toBe(true);
    }
    for (const name of ['', ' Europa', 'Europa ', 'Uno\ndos', 'a'.repeat(61)]) {
      expect(THEME.test(name), name).toBe(false);
    }
  });
});

describe('a section’s pages by theme', () => {
  const page = (title: string, theme: string | null, position: number | null) => ({
    title,
    theme,
    position,
  });

  it('go in their section’s order, and each theme’s in the order they come', () => {
    const pages = [
      page('¿Otra?', 'Ámbitos', 2),
      page('¿Ninguno?', null, null),
      page('¿Uno?', 'Europa', 2),
      page('¿Zeta?', 'Urgencia', 1),
      page('¿Ámbar?', 'Urgencia', 1),
    ];
    expect(
      byTheme(pages).map(({ theme, pages: own }) => [theme, ...own.map((one) => one.title)]),
    ).toEqual([
      ['Urgencia', '¿Zeta?', '¿Ámbar?'],
      ['Ámbitos', '¿Otra?'],
      ['Europa', '¿Uno?'],
      [null, '¿Ninguno?'],
    ]);
  });

  it('are all together where there are no themes', () => {
    expect(byTheme([page('Una', null, null), page('Otra', null, null)])).toEqual([
      { theme: null, pages: [page('Una', null, null), page('Otra', null, null)] },
    ]);
    expect(byTheme([])).toEqual([]);
  });
});

describe('looking for a question', () => {
  const off = question('¿Bastaría con apagarla?', {
    claim: 'Bastaría con desenchufarla si se vuelve peligrosa.',
    keywords: 'interruptor botón',
    answer: 'Nadie puede apagar internet.',
  });
  const jobs = question('¿No nos hemos adaptado siempre?', {
    theme: 'Impactos y beneficios',
    keywords: 'empleo trabajo',
    answer: 'El ritmo no tiene precedentes. Un botón no basta.',
  });
  const look = (query: string) => searchQuestions([jobs, off], query)?.map(({ title }) => title);

  it('needs no accents or capitals, and takes a plural or the start of a word', () => {
    expect(look('BOTON')).toEqual([off.title, jobs.title]);
    expect(look('empleos')).toEqual([jobs.title]);
    expect(look('desench')).toEqual([off.title]);
    expect(look('interruptores')).toEqual([off.title]);
    expect(look('impacto')).toEqual([jobs.title]);
  });

  it('puts first what has it in the question or its search words, before the answer', () => {
    expect(searchQuestions([jobs, off], 'botón')?.[0]).toBe(off);
  });

  it('wants every word, and settles for some when none has them all', () => {
    expect(look('botón internet')).toEqual([off.title]);
    expect(look('empleo internet')).toEqual([jobs.title, off.title]);
    expect(look('dinosaurios')).toEqual([]);
  });

  it('leaves out the words that say nothing, unless there are no others', () => {
    expect(look('la IA y el empleo')).toEqual([jobs.title]);
    expect(look('no')).toEqual([jobs.title]);
    expect(look('  ¿? ')).toBeUndefined();
  });
});

describe('a body’s words alone', () => {
  it('are in a line, without its marks', () => {
    expect(plainText('# Uno\n\nDos **tres**\ncuatro [cinco](/x).\n\n- Seis\n- `siete`')).toBe(
      'Uno Dos tres cuatro cinco. Seis siete',
    );
  });
});

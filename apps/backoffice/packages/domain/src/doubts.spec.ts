import { describe, expect, it } from 'vitest';

import { plainText } from './content.js';
import { byTheme, doubtProblems, searchDoubts, THEME } from './doubts.js';

const doubt = (
  title: string,
  over: Partial<Parameters<typeof searchDoubts>[0][number] & { position: number }> = {},
) => ({
  title,
  theme: 'Capacidades y control',
  position: 0,
  claim: null,
  answer: '',
  keywords: null,
  ...over,
});

describe('what a doubt’s texts may have (content spec §3d)', () => {
  it('is Markdown without blocks, in the answer and in the sources', () => {
    expect(doubtProblems({ answer: 'Con **un** [enlace](/propuesta).', sources: null })).toEqual(
      {},
    );
    expect(
      doubtProblems({ answer: 'Uno.\n\n::dudas', sources: ':::cita\nDos.\n:::\n\n<b>tres</b>' }),
    ).toEqual({
      answer: [{ kind: 'blockHere', line: 3, name: 'dudas' }],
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

describe('the doubts by theme', () => {
  it('go in their page’s order, those in the same place and each question by its letters', () => {
    const doubts = [
      doubt('¿Otra?', { theme: 'Ámbitos', position: 2 }),
      doubt('¿Uno?', { theme: 'Europa', position: 2 }),
      doubt('¿Zeta?', { theme: 'Urgencia', position: 1 }),
      doubt('¿Ámbar?', { theme: 'Urgencia', position: 1 }),
      doubt('Beta', { theme: 'Urgencia', position: 1 }),
    ];
    expect(
      byTheme(doubts).map(({ theme, doubts: own }) => [theme, ...own.map((one) => one.title)]),
    ).toEqual([
      ['Urgencia', '¿Ámbar?', 'Beta', '¿Zeta?'],
      ['Ámbitos', '¿Otra?'],
      ['Europa', '¿Uno?'],
    ]);
    expect(byTheme([])).toEqual([]);
  });
});

describe('looking for a doubt', () => {
  const off = doubt('¿Bastaría con apagarla?', {
    claim: 'Bastaría con desenchufarla si se vuelve peligrosa.',
    keywords: 'interruptor botón',
    answer: 'Nadie puede apagar internet.',
  });
  const jobs = doubt('¿No nos hemos adaptado siempre?', {
    theme: 'Impactos y beneficios',
    keywords: 'empleo trabajo',
    answer: 'El ritmo no tiene precedentes. Un botón no basta.',
  });
  const look = (query: string) => searchDoubts([jobs, off], query)?.map(({ title }) => title);

  it('needs no accents or capitals, and takes a plural or the start of a word', () => {
    expect(look('BOTON')).toEqual([off.title, jobs.title]);
    expect(look('empleos')).toEqual([jobs.title]);
    expect(look('desench')).toEqual([off.title]);
    expect(look('interruptores')).toEqual([off.title]);
    expect(look('impacto')).toEqual([jobs.title]);
  });

  it('puts first what has it in the question or its search words, before the answer', () => {
    expect(searchDoubts([jobs, off], 'botón')?.[0]).toBe(off);
  });

  it('wants every word, and settles for some when no doubt has them all', () => {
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

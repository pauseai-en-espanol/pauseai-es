import { describe, expect, it } from 'vitest';

import { plainText } from './content.js';
import { byTheme, doubtProblems, searchDoubts, THEME } from './doubts.js';

const doubt = (title: string, over: Partial<Parameters<typeof searchDoubts>[0][number]> = {}) => ({
  title,
  theme: 'Capacidades y control',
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

  it('is under a theme the explorer’s block can name beside others', () => {
    for (const name of ['Europa', 'Reglas y empresas', 'a'.repeat(60)]) {
      expect(THEME.test(name), name).toBe(true);
    }
    for (const name of ['', ' Europa', 'Europa ', 'Uno, dos', 'Un "tema"', 'a'.repeat(61)]) {
      expect(THEME.test(name), name).toBe(false);
    }
  });
});

describe('the doubts by theme', () => {
  const doubts = [
    doubt('¿Zeta?', { theme: 'Urgencia' }),
    doubt('¿Ámbar?', { theme: 'Urgencia' }),
    doubt('Beta', { theme: 'Urgencia' }),
    doubt('¿Uno?', { theme: 'Europa' }),
    doubt('¿Otra?', { theme: 'Ámbitos' }),
  ];
  const shown = (order?: string) =>
    byTheme(doubts, order).map(({ theme, doubts: own }) => [theme, ...own.map((one) => one.title)]);

  it('go in the order given, the themes it doesn’t name after, and each question by its letters', () => {
    expect(shown('Urgencia, Europa')).toEqual([
      ['Urgencia', '¿Ámbar?', 'Beta', '¿Zeta?'],
      ['Europa', '¿Uno?'],
      ['Ámbitos', '¿Otra?'],
    ]);
    expect(shown('Nadie,Europa').map(([theme]) => theme)).toEqual([
      'Europa',
      'Ámbitos',
      'Urgencia',
    ]);
    expect(shown().map(([theme]) => theme)).toEqual(['Ámbitos', 'Europa', 'Urgencia']);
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

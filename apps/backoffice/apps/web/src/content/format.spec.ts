import { contentProblems, parseContent } from '@backoffice/domain/content';
import { describe, expect, it } from 'vitest';

import {
  blockAt,
  boldAt,
  boxMarkdown,
  difference,
  headingAt,
  hrefOf,
  linkAt,
  quoteMarkdown,
  type Selected,
  videoIdOf,
  videoMarkdown,
} from './format';

/** What a button does to a text whose selection is within `‹` and `›`, or its cursor at `|`; written the same way. */
const after = (written: string, act: (selected: Selected) => Selected): string => {
  const cursor = written.indexOf('|');
  const start = cursor === -1 ? written.indexOf('‹') : cursor;
  const end = cursor === -1 ? written.indexOf('›') - 1 : cursor;
  const to = act({ text: written.replace(/[‹›|]/gu, ''), start, end });
  const chosen = to.text.slice(to.start, to.end);
  return to.text.slice(0, to.start) + (chosen === '' ? '|' : `‹${chosen}›`) + to.text.slice(to.end);
};

describe('bold', () => {
  it('is put on what is selected, and taken off again', () => {
    expect(after('Una ‹pausa› ya.', boldAt)).toBe('Una ‹**pausa**› ya.');
    expect(after('Una ‹**pausa**› ya.', boldAt)).toBe('Una ‹pausa› ya.');
    expect(after('Una **‹pausa›** ya.', boldAt)).toBe('Una ‹pausa› ya.');
  });

  it('leaves the cursor within it, with nothing selected', () => {
    expect(after('Una |', boldAt)).toBe('Una **|**');
  });

  it('leaves out the spaces around the words, which would undo it', () => {
    expect(after('Una‹ pausa › ya.', boldAt)).toBe('Una‹ **pausa** › ya.');
  });

  it('is each line’s own, after its list’s mark', () => {
    expect(after('‹- Uno\n- Dos\n\n1. Tres›', boldAt)).toBe(
      '‹- **Uno**\n- **Dos**\n\n1. **Tres**›',
    );
    expect(after('‹- **Uno**\n- **Dos**›', boldAt)).toBe('‹- Uno\n- Dos›');
    expect(after('‹- **Uno**\n- Dos›', boldAt)).toBe('‹- **Uno**\n- **Dos**›');
  });

  it('takes in what was already in bold within it', () => {
    expect(after('‹Una **pausa** ya.›', boldAt)).toBe('‹**Una pausa ya.**›');
    expect(after('‹**Una** pausa **ya**›', boldAt)).toBe('‹**Una pausa ya**›');
  });
});

describe('a heading', () => {
  it('is the whole line the cursor is in, of the level asked, or a paragraph again', () => {
    expect(after('Uno.\nEl tra|tado\nDos.', (to) => headingAt(to, 1))).toBe(
      'Uno.\n# El tratado|\nDos.',
    );
    expect(after('# El tra|tado', (to) => headingAt(to, 2))).toBe('## El tratado|');
    expect(after('## El tra|tado', (to) => headingAt(to, 2))).toBe('El tratado|');
    expect(after('|', (to) => headingAt(to, 1))).toBe('# |');
  });
});

describe('a link', () => {
  const link = (words: string, href: string) => (to: Selected) => linkAt(to, { words, href });

  it('takes the place of what is selected', () => {
    expect(after('Lee ‹esto›.', link('esto', '/propuesta'))).toBe('Lee [esto](/propuesta)|.');
  });

  it('keeps its words and its address whole, whatever they have', () => {
    expect(after('|', link('Actas [2026]\nde junio', 'https://ejemplo.test/a_(b)'))).toBe(
      String.raw`[Actas \[2026\] de junio](https://ejemplo.test/a_%28b%29)|`,
    );
  });
});

describe('a block', () => {
  it('takes the place of what is selected, a blank line on each side, or goes where the cursor is', () => {
    expect(after('Uno.\n\n‹Dos.›\n\nTres.', (to) => blockAt(to, '::x'))).toBe(
      'Uno.\n\n::x|\n\nTres.',
    );
    expect(after('‹Dos.›', (to) => blockAt(to, '::x'))).toBe('::x|');
    expect(after('Uno.|', (to) => blockAt(to, '::x'))).toBe('Uno.\n\n::x|');
  });

  it('is one the site takes, whatever is written in it', () => {
    const inside = boxMarkdown('', 'Dentro.');
    for (const block of [
      boxMarkdown('Qué es «alinear» & "por qué" {1}', 'Un texto.\n\nY otro.'),
      boxMarkdown('', 'Un texto.'),
      boxMarkdown('Fuera', inside),
      quoteMarkdown('Stuart "S." Russell', 'Una cita.'),
      videoMarkdown('dQw4w9WgXcQ'),
    ]) {
      expect(contentProblems(block), block).toEqual([]);
    }
  });

  it('keeps its title as it was written', () => {
    for (const title of [
      '"Alinear"',
      'Qué es «alinear» & {1}',
      'I+D &quot;',
      String.raw`Una \ y ]`,
    ]) {
      const [block] = parseContent(boxMarkdown(title, 'Un texto.')).children;
      expect(block).toMatchObject({ name: 'recuadro', attributes: { titulo: title } });
    }
  });

  it('says its title or its source only where there is one', () => {
    expect(boxMarkdown(' ', ' Un texto.\n')).toBe(':::recuadro\nUn texto.\n:::');
    expect(quoteMarkdown('Ana', 'Una cita.')).toBe(':::cita{fuente="Ana"}\nUna cita.\n:::');
    expect(boxMarkdown('A', ':::cita\nUna cita.\n:::')).toBe(
      '::::recuadro{titulo="A"}\n:::cita\nUna cita.\n:::\n::::',
    );
  });
});

describe('a video’s address', () => {
  it('is any YouTube gives', () => {
    for (const address of [
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s',
      'https://youtu.be/dQw4w9WgXcQ?si=abc',
      'youtube.com/shorts/dQw4w9WgXcQ',
      'https://m.youtube.com/live/dQw4w9WgXcQ',
      ' dQw4w9WgXcQ ',
    ]) {
      expect(videoIdOf(address), address).toBe('dQw4w9WgXcQ');
    }
  });

  it('is nobody else’s, nor a channel’s', () => {
    for (const address of [
      '',
      'https://vimeo.com/12345678901',
      'https://ejemplo.test/watch?v=dQw4w9WgXcQ',
      'https://www.youtube.com/@PauseAI',
    ]) {
      expect(videoIdOf(address), address).toBeUndefined();
    }
  });
});

describe('another site’s address', () => {
  it('may lack its https, and be an email', () => {
    expect(hrefOf(' https://ejemplo.test/a?b=c#d ')).toBe('https://ejemplo.test/a?b=c#d');
    expect(hrefOf('ejemplo.test/a')).toBe('https://ejemplo.test/a');
    expect(hrefOf('mailto:hola@ejemplo.test')).toBe('mailto:hola@ejemplo.test');
  });

  it('is nothing that isn’t one', () => {
    for (const address of ['', 'hola', 'https://', 'una frase', 'javascript:alert(1)']) {
      expect(hrefOf(address), address).toBeUndefined();
    }
  });
});

describe('what is typed for a text to be another', () => {
  it('is the least of it', () => {
    expect(difference('Una pausa ya.', 'Una **pausa** ya.')).toEqual({
      from: 4,
      to: 9,
      typed: '**pausa**',
    });
    expect(difference('aa', 'aaa')).toEqual({ from: 2, to: 2, typed: 'a' });
    expect(difference('Una **pausa**', 'Una pausa')).toEqual({ from: 4, to: 13, typed: 'pausa' });
    expect(difference('igual', 'igual')).toEqual({ from: 5, to: 5, typed: '' });
  });
});

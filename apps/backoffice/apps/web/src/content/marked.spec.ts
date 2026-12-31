import type { BodyNode } from '@pauseai-es/site-ui/Body';

import { describe, expect, it } from 'vitest';

import { hasUnseenChanges, markedBody } from './marked';

const SIGNS = { added: '+', changed: '~', removed: '-' } as const;
const IN = { strong: '**', emphasis: '_' } as const;
/** A marked body as it reads: [-what goes-], [+what comes+], and a block that changes between [~ and ~]. */
const read = (node: BodyNode): string => {
  const inside = (node.children ?? []).map(read).join('');
  if (node.mark) {
    const sign = SIGNS[node.mark.kind];
    return `[${sign}${node.mark.was ? `(${node.mark.was}) ` : ''}${inside}${sign}]`;
  }
  switch (node.type) {
    case 'root':
      return (node.children ?? []).map(read).join('|');
    case 'text':
      return node.value ?? '';
    case 'link':
      return `<${node.url} ${inside}>`;
    case 'strong':
    case 'emphasis':
      return `${IN[node.type]}${inside}${IN[node.type]}`;
    case 'heading':
      return `${'#'.repeat(node.depth ?? 1)} ${inside}`;
    case 'listItem':
      return `· ${inside}`;
    case 'tableRow':
      return `/${(node.children ?? []).map(read).join('/')}/`;
    case 'paragraph':
    case 'tableCell':
      return inside;
    default:
      return `${node.name ?? node.type}(${inside}${node.value ?? ''})`;
  }
};
const marked = (before: string, after: string) => read(markedBody(before, after).body);

describe('a body with what changes marked in its place', () => {
  it('is the body as it is where nothing does', () => {
    const body = '# Uno\n\nTexto con **negrita** y [enlace](/pausa).\n\n- a\n- b';
    expect(marked(body, body)).toBe('# Uno|Texto con **negrita** y </pausa enlace>.|list(· a· b)');
  });

  it('marks the words of a paragraph, and whole ones that come or go, together', () => {
    expect(marked('La estafa fué detectada.', 'La estafa fue detectada.')).toBe(
      '[~La estafa [-fué-][+fue+] detectada.~]',
    );
    expect(marked('Igual.\n\nEsto sobra.\n\nY esto.', 'Igual.\n\n# Nuevo\n\nOtra cosa aquí.')).toBe(
      'Igual.|[-Esto sobra.Y esto.-]|[+# NuevoOtra cosa aquí.+]',
    );
  });

  it('keeps bold and links around the words that change in them', () => {
    expect(marked('Lee **la gran propuesta** ya.', 'Lee **la propuesta** ya.')).toBe(
      '[~Lee **la [-gran-] propuesta** ya.~]',
    );
    expect(marked('Mira [la web vieja](/pausa).', 'Mira [la web nueva](/pausa).')).toBe(
      '[~Mira </pausa la web [-vieja-][+nueva+]>.~]',
    );
    expect(marked('Una palabra suya.', 'Una **palabra** suya.')).toBe(
      '[~Una [-palabra-]**[+palabra+]** suya.~]',
    );
  });

  it('says where a link leads when that is what changes, since its words don’t', () => {
    expect(marked('Lee [la propuesta](/proposal) ya.', 'Lee [la propuesta](/propuesta) ya.')).toBe(
      '[~Lee </proposal [-la propuesta (/proposal)-]></propuesta [+la propuesta (/propuesta)+]> ya.~]',
    );
    expect(marked('Lee la propuesta ya.', 'Lee [la propuesta](/propuesta) ya.')).toBe(
      '[~Lee [-la propuesta-]</propuesta [+la propuesta (/propuesta)+]> ya.~]',
    );
    // A link that is new has words that are new too.
    expect(marked('Lee la propuesta.', 'Lee la propuesta y [la pausa](/pausa).')).not.toContain(
      '(/pausa)',
    );
  });

  it('marks a list within its items, whatever their numbers', () => {
    expect(marked('- uno dos\n- tres', '- uno cinco\n- tres\n- cuatro')).toBe(
      '[~list(· uno [-dos-][+cinco+]· tres· [+cuatro+])~]',
    );
    expect(marked('1. uno\n2. dos', '1. cero\n2. uno\n3. dos')).toBe(
      '[~list(· [+cero+]· uno· dos)~]',
    );
  });

  it('marks a box and a table within them', () => {
    const box = (text: string, title = 'Título') => `:::recuadro{titulo="${title}"}\n${text}\n:::`;
    expect(marked(box('Uno dos tres.'), box('Uno dos cuatro.'))).toBe(
      '[~recuadro(Uno dos [-tres-][+cuatro+].)~]',
    );
    expect(marked(box('Uno dos.'), box('Uno dos.', 'Otro título'))).toBe(
      '[~(:::recuadro{titulo="Título"}) recuadro(Uno dos.)~]',
    );
    const table = (rows: string) => `| a | b |\n| - | - |\n${rows}`;
    expect(marked(table('| 1 | dos |'), table('| 1 | tres |\n| 4 | 5 |'))).toBe(
      '[~table(/a/b//1/[-dos-][+tres+]//[+4+]/[+5+]/)~]',
    );
  });

  it('says how a block was written when it’s of another kind with the same words', () => {
    expect(marked('# Las fuentes', '## Las fuentes')).toBe('[~(# Las fuentes) ## Las fuentes~]');
    const video = (id: string) => `::video{youtube="${id}"}`;
    expect(marked(video('dQw4w9WgXcQ'), video('dQw4w9WgXcR'))).toBe(
      '[~(::video{youtube="dQw4w9WgXcQ"}) video()~]',
    );
    expect(marked('Las fuentes de esto', '# Las fuentes de esto')).toBe(
      '[-Las fuentes de esto-]|[+# Las fuentes de esto+]',
    );
  });

  it('says what is said of a picture where that is what changes, and draws another whole', () => {
    const picture = (said: string, last = 1) =>
      `![${said.split('|')[0]}](imagen:0193b3c2-0000-7000-8000-00000000000${last}${said.includes('|') ? ` "${said.split('|')[1]}"` : ''})`;
    expect(marked(picture('Una foto'), picture('Una marcha'))).toBe(
      '[~(«Una foto» → «Una marcha») image()~]',
    );
    expect(marked(picture('Una foto'), picture('Una foto|De alguien'))).toBe(
      '[~(— → «De alguien») image()~]',
    );
    expect(marked(picture('Una foto', 1), picture('Una foto', 2))).toBe('[-image()-]|[+image()+]');
    expect(marked(`Mira ${picture('Una', 1)}`, `Mira ${picture('Una', 2)}`)).toBe(
      '[~Mira [-image()-][+image()+]~]',
    );
    expect(marked('Igual.', `Igual.\n\n${picture('Una')}`)).toBe('Igual.|[+image()+]');
  });

  it('marks the layer of a scene that does something else', () => {
    const scene = (does: string) =>
      `:::escena{descripcion="Un dibujo"}\n::capa{imagen="imagen:0193b3c2-0000-7000-8000-000000000001"}\n::capa{imagen="imagen:0193b3c2-0000-7000-8000-000000000002" hace="${does}"}\n:::`;
    expect(marked(scene('entra'), scene('entra'))).toBe('escena(capa()capa())');
    expect(marked(scene('entra'), scene('sale'))).toBe(
      '[~escena(capa()[~(::capa{imagen="imagen:0193b3c2-0000-7000-8000-000000000002" hace="entra"}) capa()~])~]',
    );
  });

  it('keeps what is printed as it was written, a time in a text', () => {
    expect(marked('A las 10:30 en punto.', 'A las 10:45 en punto.')).toBe(
      '[~A las 10:[-30-][+45+] en punto.~]',
    );
  });

  it('gives back the text of each version', () => {
    const before = '# Uno\n\nUn *texto* con [enlace](/a) y **más**.\n\n> Cita vieja\n\nAdiós.';
    const after = '# Una\n\nEl *texto* con [enlaces](/b).\n\n> Cita nueva\n\nHola a todo el mundo.';
    const without = (node: BodyNode, kind: string): string =>
      node.mark?.kind === kind
        ? ''
        : (node.value ?? (node.children ?? []).map((child) => without(child, kind)).join(''));
    const { body } = markedBody(before, after);
    const plain = (text: string) => without(markedBody(text, text).body, '');
    const read = (text: string) => text.replace(/ \(\/[ab]\)/u, '').replace(/\s+/gu, ' ');
    expect(read(without(body, 'removed'))).toBe(plain(after));
    expect(read(without(body, 'added')).replace(' .', '.')).toBe(plain(before));
  });
});

describe('what the page doesn’t show', () => {
  const page = { title: 'A', description: null, body: 'Una **palabra** más.' };
  const doubt = {
    theme: 'T',
    themeId: 't',
    claim: null,
    answer: 'Sí.',
    sources: null,
    keywords: 'una',
  };

  it('is said: the same text written another way, and what a doubt is found by', () => {
    expect(hasUnseenChanges(page, page)).toBe(false);
    expect(hasUnseenChanges(page, { ...page, body: 'Una palabra más.' })).toBe(false);
    expect(hasUnseenChanges(page, { ...page, body: 'Una __palabra__ más.' })).toBe(true);
    // The page doesn't mark what changes in how it was made.
    const authorship = { written: 'people', translated: null } as const;
    expect(hasUnseenChanges(page, { ...page, authorship })).toBe(true);
    expect(hasUnseenChanges({ ...page, authorship }, { ...page, authorship })).toBe(false);
    // The page doesn't show its own cover.
    expect(hasUnseenChanges(page, { ...page, cover: { id: 'a', x: 50, y: 50 } })).toBe(true);
    const asked = { ...page, doubt };
    expect(hasUnseenChanges(asked, { ...page, doubt: { ...doubt, keywords: 'otra' } })).toBe(true);
    expect(hasUnseenChanges(asked, { ...page, doubt: { ...doubt, answer: 'No.' } })).toBe(false);
  });
});

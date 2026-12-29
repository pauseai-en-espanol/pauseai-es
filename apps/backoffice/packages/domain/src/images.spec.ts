import { describe, expect, it } from 'vitest';

import { contentProblems, parseContent } from './content.js';
import {
  creditFrom,
  imageIdOf,
  imageMarkdown,
  imagesIn,
  imagesNamedIn,
  MAX_IMAGE_CREDIT,
  widthsOf,
} from './images.js';

const ONE = '0193b3c2-0000-7000-8000-000000000001';
const OTHER = '0193b3c2-0000-7000-8000-000000000002';

/** The first picture of a text, as the site reads it. */
const read = (markdown: string) => {
  const [paragraph] = parseContent(markdown).children;
  const image = paragraph?.type === 'paragraph' ? paragraph.children[0] : undefined;
  return image?.type === 'image'
    ? { url: image.url, alt: image.alt, title: image.title ?? null }
    : undefined;
};

describe('the widths a picture is drawn in', () => {
  it('are those under its own, and its own, never wider', () => {
    expect(widthsOf(2400)).toEqual([480, 960, 1600, 2400]);
    expect(widthsOf(1200)).toEqual([480, 960, 1200]);
    expect(widthsOf(960)).toEqual([480, 960]);
    expect(widthsOf(200)).toEqual([200]);
  });
});

describe('the pictures a text has', () => {
  it('are found wherever they are, each once, and not where there’s only their name', () => {
    const body = `![Una](imagen:${ONE})\n\n:::recuadro\n- ![Otra](imagen:${OTHER}) y ![una](imagen:${ONE})\n:::\n\n\`imagen:${ONE}\``;
    expect(imagesIn(body)).toEqual([ONE, OTHER]);
    const scene = `:::escena{descripcion="x"}\n::capa{imagen="imagen:${OTHER}"}\n::capa{imagen="imagen:${ONE}" hace="entra"}\n:::`;
    expect(imagesIn(scene)).toEqual([OTHER, ONE]);
    expect(imagesIn('![Fuera](https://ejemplo.test/a.png)')).toEqual([]);
    expect(imagesNamedIn(JSON.stringify({ a: `imagen:${ONE}`, b: body }))).toEqual([ONE, OTHER]);
  });

  it('are named by their id alone', () => {
    expect(imageIdOf(`imagen:${ONE}`)).toBe(ONE);
    expect(imageIdOf('imagen:otra')).toBeUndefined();
    expect(imageIdOf(null)).toBeUndefined();
  });
});

describe('whose a picture is', () => {
  const url = 'https://ejemplo.test/persona';

  it('is its words on a line, with an address or not; without either, it isn’t said', () => {
    expect(creditFrom('  Foto:\n Persona de ejemplo ', '')).toEqual({
      text: 'Foto: Persona de ejemplo',
      url: null,
    });
    expect(creditFrom('Foto: una', ` ${url} `)).toEqual({ text: 'Foto: una', url });
    expect(creditFrom(' ', ' ')).toBeNull();
  });

  it('says which field can’t be kept', () => {
    expect(creditFrom('a'.repeat(MAX_IMAGE_CREDIT + 1), '')).toBe('credit');
    expect(creditFrom('', url)).toBe('credit');
    for (const wrong of ['http://ejemplo.test', 'ejemplo.test', 'javascript:alert(1)']) {
      expect(creditFrom('Foto: una', wrong)).toBe('creditUrl');
    }
    expect(creditFrom('Foto: una', `${url}/${'a'.repeat(500)}`)).toBe('creditUrl');
  });
});

describe('a picture as it’s written', () => {
  it('reads back as it was given, whatever its words', () => {
    for (const [alt, caption] of [
      ['Una manifestación', ''],
      ['Una [pancarta] con *letras* y `código`', 'Foto: «ejemplo», "CC BY" & otros \\'],
      ['', 'Solo el pie'],
      ['Dos\nlíneas', 'Y\n\notras'],
      ['<b>', '&amp;'],
    ] as const) {
      const written = imageMarkdown({ id: ONE, alt, caption });
      expect(contentProblems(written)).toEqual([]);
      expect(read(written)).toEqual({
        url: `imagen:${ONE}`,
        alt: alt.replaceAll(/\s+/gu, ' '),
        title: caption === '' ? null : caption.replaceAll(/\s+/gu, ' '),
      });
    }
  });
});

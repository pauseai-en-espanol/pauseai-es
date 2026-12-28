import { CONTENT_BLOCKS, contentProblems } from '@backoffice/domain/content';
import { describe, expect, it } from 'vitest';

import { WRITING_GUIDE } from './guide.js';
import { describeProblems } from './tools.js';

describe('the writing guide', () => {
  it('shows every block of the site, with every one of its attributes', () => {
    for (const [name, { form, attributes }] of Object.entries(CONTENT_BLOCKS)) {
      const marker = `${form === 'container' ? ':::' : '::'}${name}`;
      const line = WRITING_GUIDE.split('\n').find(
        (written) => written === marker || written.startsWith(`${marker}{`),
      );
      expect(line, name).toBeDefined();
      for (const [attribute, { retired = false }] of Object.entries(attributes)) {
        expect(line?.includes(`${attribute}="`), `${name}, ${attribute}`).toBe(!retired);
      }
    }
  });

  it('is written as it asks: its examples would be saved', () => {
    expect(contentProblems(WRITING_GUIDE)).toEqual([]);
  });
});

describe('what is wrong with a body', () => {
  it('is said line by line', () => {
    const body = [
      '<b>negrita</b>',
      '![foto](https://ejemplo.test/a.png)',
      '::mapa',
      ':::video',
      ':::',
      '::video',
    ].join('\n\n');
    const lines = describeProblems(contentProblems(body)).split('\n');
    expect(lines.map((line) => /^- Line (\d+): /u.exec(line)?.[1])).toEqual(
      contentProblems(body).map(({ line }) => String(line)),
    );
    for (const part of ['HTML', 'list_images', '"mapa"', '"video" is written', '"youtube"']) {
      expect(lines.join('\n')).toContain(part);
    }
  });
});

import { describe, expect, it } from 'vitest';

import { plainText, shortened } from './text.js';

describe('plainText', () => {
  it('keeps the words of what a feed writes in HTML, and nothing else of it', () => {
    expect(plainText('<p>Los pol&#237;ticos</p><p>dicen <b>que</b> s&iacute;</p>', 100)).toBe(
      'Los políticos dicen que sí',
    );
    expect(plainText('Uno<script>alert(1)</script> dos', 100)).toBe('Uno dos');
    expect(plainText('  2 &lt; 3 \n y ya ', 100)).toBe('2 < 3 y ya');
  });
});

describe('shortened', () => {
  it('leaves whole words, and says it left something out', () => {
    expect(shortened('Una frase corta', 15)).toBe('Una frase corta');
    expect(shortened('Una frase, no tan corta', 14)).toBe('Una frase, no…');
    expect(shortened('Una frase, no tan corta', 12)).toBe('Una frase…');
    expect(shortened('x'.repeat(20), 10)).toBe(`${'x'.repeat(9)}…`);
  });
});

import { describe, expect, it } from 'vitest';

import { pageOf } from './asked-page';

const HERE = 'https://backoffice.example.org/contenido/una?vista=texto#editar';

describe('the page an address opens', () => {
  it('is the same for another part of it', () => {
    expect(pageOf('#versiones', HERE)).toBe(pageOf(HERE, HERE));
    expect(pageOf('/contenido/una?vista=texto', HERE)).toBe('/contenido/una?vista=texto');
  });

  it('is another by its path or by what is asked of it', () => {
    expect(pageOf('/contenido', HERE)).toBe('/contenido?');
    expect(pageOf('?vista=cambios#editar', HERE)).toBe('/contenido/una?vista=cambios');
  });

  it('is written one way, whatever way it was', () => {
    expect(pageOf('/personas?q=a%20b', HERE)).toBe(pageOf('/personas?q=a+b', HERE));
  });
});

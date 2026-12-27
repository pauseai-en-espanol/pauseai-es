import { iconWords } from '@backoffice/i18n/icons';
import { iconNames } from '@pauseai-es/site-ui/icons';
import { describe, expect, it } from 'vitest';

import { iconCatalogue, searchIcons } from './icon-catalogue';

const catalogue = iconCatalogue({ outline: '{name} (contorno)', square: '{name} (cuadrado)' });
const found = (query: string, style: Parameters<typeof searchIcons>[2] = 'all') =>
  searchIcons(catalogue, query, style).map(({ icon }) => icon);

describe('the icons to choose from', () => {
  it('has the whole catalogue, every icon with a name of its own', () => {
    expect(catalogue.map(({ icon }) => icon).toSorted()).toEqual(iconNames.toSorted());
    const names = catalogue.map(({ name }) => name);
    expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
  });

  it('calls every drawing something in Spanish, and nothing the catalogue doesn’t have', () => {
    const drawings = iconNames
      .filter((icon) => icon.startsWith('solid/'))
      .map((icon) => icon.slice(6));
    expect(drawings.filter((id) => !(id in iconWords.drawings))).toEqual([]);
    expect(Object.keys(iconWords.drawings).filter((id) => !drawings.includes(id))).toEqual([]);
    const brands = Object.keys(iconWords.brands).filter(
      (id) => !iconNames.includes(`brands/${id}`),
    );
    expect(brands).toEqual([]);
  });

  it('starts with the ones a footer has', () => {
    expect(found('').slice(0, 3)).toEqual(['solid/envelope', 'solid/phone', 'brands/whatsapp']);
    expect(found('', 'brands')[0]).toBe('brands/whatsapp');
    expect(found('')).toHaveLength(iconNames.length);
  });

  it('writes a brand’s name as the brand does, or out of Font Awesome’s', () => {
    const name = (icon: string) => catalogue.find((one) => one.icon === icon)?.name;
    expect(name('brands/whatsapp')).toBe('WhatsApp');
    expect(name('brands/x-twitter')).toBe('X');
    expect(name('brands/square-behance')).toBe('Behance (cuadrado)');
    expect(name('regular/envelope')).toBe('Sobre (contorno)');
  });

  it.each([
    ['correo', 'solid/envelope'],
    ['TELÉFONO', 'solid/phone'],
    ['telefono', 'solid/phone'],
    ['camis', 'solid/shirt'],
    ['twitter', 'brands/x-twitter'],
    ['donar', 'solid/hand-holding-heart'],
    ['podcast', 'solid/podcast'],
    ['newspaper', 'solid/newspaper'],
  ])('finds «%s» by its name, its other words or in English', (query, icon) => {
    expect(found(query).slice(0, 8)).toContain(icon);
  });

  it('wants every word looked for, puts the closest first, and keeps to one style', () => {
    expect(found('mano corazón')[0]).toBe('solid/hand-holding-heart');
    expect(found('casa').at(0)).toBe('solid/house');
    expect(found('correo', 'regular').every((icon) => icon.startsWith('regular/'))).toBe(true);
    expect(found('zzzz')).toEqual([]);
  });
});

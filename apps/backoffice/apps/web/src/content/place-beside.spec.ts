import { describe, expect, it } from 'vitest';

import { placeBeside } from './place-beside';

const WINDOW = { width: 1200, height: 800 };
const PANEL = { width: 320, height: 300 };
const thing = (left: number, top: number, width = 100, height = 44) => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

describe('where a panel goes beside what it is about', () => {
  it('goes under it, or over it near the window’s foot', () => {
    expect(placeBeside(thing(200, 100), PANEL, WINDOW)).toEqual({ left: 200, top: 156 });
    expect(placeBeside(thing(200, 700), PANEL, WINDOW)).toEqual({ left: 200, top: 388 });
  });

  it('never leaves the window sideways', () => {
    expect(placeBeside(thing(1100, 100), PANEL, WINDOW).left).toBe(872);
    expect(placeBeside(thing(-50, 100), PANEL, WINDOW).left).toBe(8);
  });

  it('goes to its side when it fits neither under nor over it', () => {
    const tall = { width: 320, height: 600 };
    expect(placeBeside(thing(200, 400), tall, WINDOW)).toEqual({ left: 312, top: 192 });
    expect(placeBeside(thing(1000, 400), tall, WINDOW)).toEqual({ left: 668, top: 192 });
  });

  it('goes to the side of an open list first', () => {
    expect(placeBeside(thing(200, 100, 220, 250), PANEL, WINDOW, true)).toEqual({
      left: 432,
      top: 100,
    });
    expect(placeBeside(thing(900, 100, 220, 250), PANEL, WINDOW, true)).toEqual({
      left: 568,
      top: 100,
    });
  });

  it('goes under it when there’s room nowhere, for the page to scroll', () => {
    const phone = { width: 360, height: 500 };
    expect(placeBeside(thing(20, 200, 300), { width: 330, height: 450 }, phone)).toEqual({
      left: 20,
      top: 256,
    });
  });
});

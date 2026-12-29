import { describe, expect, it } from 'vitest';

import { createImageUploads, UPLOAD_MINUTES } from './image-uploads.js';

const upload = {
  userId: 'persona',
  alt: 'Una pancarta',
  credit: { text: 'Foto: Persona de ejemplo', url: null },
};

describe('where an assistant sends a picture (ADR-0008)', () => {
  it('takes one, once', () => {
    const uploads = createImageUploads();
    const ticket = uploads.open(upload);
    expect(ticket).toMatch(/^[\w-]{43}$/u);
    expect(uploads.open(upload)).not.toBe(ticket);
    expect(uploads.take(ticket)).toEqual(upload);
    expect(uploads.take(ticket)).toBeUndefined();
    expect(uploads.take('ninguno')).toBeUndefined();
  });

  it('takes it within ten minutes', () => {
    let now = 0;
    const uploads = createImageUploads(() => now);
    const [soon, late] = [uploads.open(upload), uploads.open(upload)];
    now = UPLOAD_MINUTES * 60_000 - 1;
    expect(uploads.take(soon)).toEqual(upload);
    now += 1;
    expect(uploads.take(late)).toBeUndefined();
  });
});

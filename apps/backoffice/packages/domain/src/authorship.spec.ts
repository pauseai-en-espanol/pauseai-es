import { describe, expect, it } from 'vitest';

import { byAssistant, NOT_SAID, WRITTEN_BY } from './authorship.js';

describe('what a version of the assistant’s says of how it was made (content spec §3e)', () => {
  const written = (by: (typeof WRITTEN_BY)[number] | null) =>
    byAssistant({ written: by, translated: null });

  it('is never that people wrote it alone, or have read it through since', () => {
    expect(written('people')).toEqual({ written: 'people_with_ai', translated: null });
    expect(written('ai_reviewed')).toEqual({ written: 'ai', translated: null });
  });

  it('is what it was where that still holds, nothing said too', () => {
    expect(written('people_with_ai').written).toBe('people_with_ai');
    expect(written('ai').written).toBe('ai');
    expect(byAssistant(NOT_SAID)).toEqual(NOT_SAID);
  });

  it('is of the translation where it’s one: whoever wrote the original did', () => {
    for (const by of [null, ...WRITTEN_BY]) {
      expect(byAssistant({ written: by, translated: 'people' })).toEqual({
        written: by,
        translated: 'ai',
      });
    }
    expect(byAssistant({ written: 'people', translated: 'ai_reviewed' }).translated).toBe('ai');
  });
});

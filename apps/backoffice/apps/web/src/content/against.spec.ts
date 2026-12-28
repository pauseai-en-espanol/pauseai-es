import { describe, expect, it } from 'vitest';

import type { RevisionSummary } from './types';

import { againstOf } from './against';

const saved = (id: string, shown = false): RevisionSummary => ({
  id,
  title: id,
  savedAt: `2026-12-0${id}T10:00:00Z`,
  savedBy: null,
  byAssistant: false,
  shown,
  scheduled: false,
});
const first = (revisions: RevisionSummary[], seen: string | null) =>
  againstOf('i', revisions, seen).first;

describe('what a version is compared with (content spec §4)', () => {
  it('is what the site shows, for what is being written and for any other version', () => {
    const revisions = [saved('3'), saved('2', true), saved('1')];
    expect(first(revisions, null)).toBe('2');
    expect(first(revisions, '3')).toBe('2');
    expect(first(revisions, '1')).toBe('2');
    expect(first([saved('2', true), saved('1')], null)).toBe('2');
  });

  it('is the one saved before, where the site shows none or that very one', () => {
    expect(first([saved('3'), saved('2'), saved('1')], null)).toBe('2');
    expect(first([saved('3'), saved('2'), saved('1')], '2')).toBe('1');
    expect(first([saved('3'), saved('2', true), saved('1')], '2')).toBe('1');
  });

  it('is the latest for the first of all, which has none before', () => {
    expect(first([saved('3'), saved('2'), saved('1')], '1')).toBe('3');
  });

  it('is the only one there is for what is being written on it, and none for itself', () => {
    expect(againstOf('i', [saved('1')], null)).toMatchObject({ first: '1', isOnly: true });
    expect(againstOf('i', [saved('1')], '1')).toMatchObject({ first: null, versions: [] });
  });

  it('can be any other, what the site shows first and then the latest first', () => {
    const revisions = [saved('4'), saved('3'), saved('2', true), saved('1')];
    const ids = (seen: string | null) =>
      againstOf('i', revisions, seen).versions.map(({ id }) => id);
    expect(ids(null)).toEqual(['2', '4', '3', '1']);
    expect(ids('3')).toEqual(['2', '4', '1']);
    expect(againstOf('i', revisions, null).versions.map(({ isLatest }) => isLatest)).toEqual([
      false,
      true,
      false,
      false,
    ]);
  });
});

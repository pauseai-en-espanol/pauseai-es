import { describe, expect, it } from 'vitest';

import type { Target } from './types';

import {
  contactLabel,
  contactName,
  countsByStatus,
  fieldNames,
  groupByStatus,
  isWebLink,
  type LetterWords,
  placeAndRole,
  priorityLabel,
  problemText,
  queuePositions,
  unknownMergeFields,
  warningText,
} from './format';

const words: LetterWords = {
  noTemplate: 'La campaña aún no tiene carta.',
  unresolved: 'Faltan: {fields}.',
  emDash: 'Raya en «{context}».',
  enDash: 'Guion en «{context}».',
  phrase: 'Relleno «{found}» en «{context}».',
  long: '{words} de {maxWords}.',
  unknownProblem: 'Otro problema.',
  unknownWarning: 'Otro aviso.',
  fields: { role: 'el cargo', firma: 'la firma', org: 'la organización' },
};

/** A fictional target: only what the helpers look at differs between them. */
const target = (
  id: string,
  {
    status = 'pending',
    priority = null,
    contact = id,
    owner = null,
  }: Partial<{
    status: Target['status'];
    priority: number | null;
    contact: string;
    owner: string | null;
  }> = {},
): Target => ({
  id,
  contact: {
    id: contact,
    organisation: { id: 'o1', name: 'Organización de ejemplo', kind: 'other' },
    personName: null,
    role: null,
    stage: 'to_contact',
    owner: null,
    anonymised: false,
    private: false,
  },
  status,
  owner: owner === null ? null : { userId: owner, displayName: 'Persona de ejemplo' },
  priority,
  nextAction: null,
  nextActionDue: null,
  sentAt: null,
  repliedAt: null,
  meetingAt: null,
  notes: null,
});

describe("a campaign's board", () => {
  it('groups targets by status in the board order, each group in the order given', () => {
    const targets = [
      target('t1', { status: 'sent' }),
      target('t2'),
      target('t3', { status: 'ready' }),
      target('t4'),
    ];
    expect(
      groupByStatus(targets).map(({ status, targets: group }) => [
        status,
        group.map(({ id }) => id),
      ]),
    ).toEqual([
      ['pending', ['t2', 't4']],
      ['ready', ['t3']],
      ['sent', ['t1']],
    ]);
  });

  it('numbers the queue: only what still waits to go out, in send order', () => {
    const positions = queuePositions([
      target('t1', { status: 'ready' }),
      target('t2', { status: 'sent' }),
      target('t3'),
    ]);
    expect([...positions]).toEqual([
      ['t1', 1],
      ['t3', 2],
    ]);
  });

  it('says a priority, or that there is none', () => {
    const labels = { priority: 'Prioridad {priority}', none: 'Sin prioridad' };
    expect(priorityLabel(1, labels)).toBe('Prioridad 1');
    expect(priorityLabel(null, labels)).toBe('Sin prioridad');
  });

  it('lists the counts by status, in board order, without the empty ones', () => {
    expect(countsByStatus({ sent: 2, pending: 3, ready: 0 })).toEqual({
      rows: [
        ['pending', 3],
        ['sent', 2],
      ],
      total: 5,
    });
  });

  it("names a contact by the person, the organisation's inbox, or as erased", () => {
    const labels = { inbox: 'Buzón de {org}', anonymised: 'Datos borrados' };
    const contact = {
      organisation: { id: 'o1', name: 'Sindicato Ejemplo', kind: 'union' as const },
      anonymised: false,
    };
    expect(contactName({ ...contact, personName: 'Berta Ejemplo' }, labels)).toBe('Berta Ejemplo');
    expect(contactName({ ...contact, personName: null }, labels)).toBe(
      'Buzón de Sindicato Ejemplo',
    );
    expect(contactName({ ...contact, personName: null, anonymised: true }, labels)).toBe(
      'Datos borrados',
    );
  });

  it('names someone at no organisation by name alone, and says where and what only when known', () => {
    const labels = { inbox: 'Buzón de {org}', anonymised: 'Datos borrados' };
    const berta = { personName: 'Berta Ejemplo', anonymised: false };
    const sindicato = { id: 'o1', name: 'Sindicato Ejemplo', kind: 'union' as const };
    expect(contactLabel({ ...berta, organisation: sindicato }, labels)).toBe(
      'Berta Ejemplo · Sindicato Ejemplo',
    );
    expect(contactLabel({ ...berta, organisation: null }, labels)).toBe('Berta Ejemplo');
    // The organisation's inbox reads once, not "Buzón de X · X".
    expect(contactLabel({ ...berta, personName: null, organisation: sindicato }, labels)).toBe(
      'Buzón de Sindicato Ejemplo',
    );
    expect(
      contactName({ ...berta, personName: null, organisation: null, anonymised: true }, labels),
    ).toBe('Datos borrados');
    expect(placeAndRole({ organisation: sindicato, role: 'Presidencia' })).toBe(
      'Sindicato Ejemplo · Presidencia',
    );
    expect(placeAndRole({ organisation: null, role: 'Periodista' })).toBe('Periodista');
    expect(placeAndRole({ organisation: sindicato, role: null })).toBe('Sindicato Ejemplo');
    expect(placeAndRole({ organisation: null, role: null })).toBe('');
  });
});

describe("a letter's problems and warnings in words", () => {
  it('says each problem and where to fix it', () => {
    expect(problemText({ kind: 'noTemplate' }, words)).toEqual({
      text: 'La campaña aún no tiene carta.',
      fixes: ['template'],
    });
    expect(
      problemText(
        { kind: 'prose', issue: { rule: 'emDash', found: '—', context: 'a — b', fatal: true } },
        words,
      ),
    ).toEqual({ text: 'Raya en «a — b».', fixes: ['template'] });
    expect(problemText({ kind: 'unknown' }, words)).toEqual({ text: 'Otro problema.', fixes: [] });
  });

  it('names the missing fields in words, and sends each to where it is set', () => {
    expect(problemText({ kind: 'unresolved', fields: ['role', 'firma', 'nombre'] }, words)).toEqual(
      {
        text: 'Faltan: el cargo ({{role}}), la firma ({{firma}}), {{nombre}}.',
        fixes: ['contact', 'campaign', 'template'],
      },
    );
    expect(fieldNames(['org'], words.fields)).toBe('la organización ({{org}})');
  });

  it('says each warning', () => {
    expect(
      warningText(
        {
          kind: 'prose',
          issue: {
            rule: 'phrase',
            found: 'nos complace',
            context: 'hoy nos complace',
            fatal: false,
          },
        },
        words,
      ),
    ).toBe('Relleno «nos complace» en «hoy nos complace».');
    expect(warningText({ kind: 'long', words: 300, maxWords: 250 }, words)).toBe('300 de 250.');
    expect(warningText({ kind: 'unknown' }, words)).toBe('Otro aviso.');
  });
});

describe('templates', () => {
  it('finds the fields that are not merge fields, once each', () => {
    expect(
      unknownMergeFields('{{saludo}} y {{nombre}}', '{{ nombre }}, {{firma}} {{cargo}}'),
    ).toEqual(['nombre', 'cargo']);
    expect(unknownMergeFields('{{saludo}}\n\n{{org}}, {{role}}\n\n{{firma}}')).toEqual([]);
    // The anchors are gone (PLAN R101).
    expect(unknownMergeFields('{{anchor}}')).toEqual(['anchor']);
  });
});

describe('sources as links', () => {
  it('links web addresses only', () => {
    expect(isWebLink('https://ejemplo.test/fuente')).toBe(true);
    expect(isWebLink('http://ejemplo.test')).toBe(true);
    expect(isWebLink('javascript:alert(1)')).toBe(false);
    expect(isWebLink('BOE, 12 de marzo')).toBe(false);
    expect(isWebLink('https://ejemplo.test/ con espacio')).toBe(false);
  });
});

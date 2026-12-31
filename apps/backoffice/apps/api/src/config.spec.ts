import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';

import {
  loadConfig,
  readCensus,
  readImages,
  readMail,
  readMailing,
  readReceipts,
  readSite,
  readTranslating,
} from './config.js';

describe('readImages (content spec §3)', () => {
  it('is off without a folder, and takes only one from the root', () => {
    expect(readImages({})).toBeUndefined();
    expect(readImages({ IMAGES_ROOT: '/data/images' })).toEqual({ root: '/data/images' });
    expect(() => readImages({ IMAGES_ROOT: 'data' })).toThrow('absolute');
  });
});

describe('readTranslating (ADR-0009)', () => {
  it('is off without a key, and asks Anthropic unless told where else', () => {
    expect(readTranslating({})).toBeUndefined();
    expect(readTranslating({ ANTHROPIC_BASE_URL: 'http://127.0.0.1:4209' })).toBeUndefined();
    expect(readTranslating({ ANTHROPIC_API_KEY: 'una-clave' })).toEqual({ key: 'una-clave' });
    expect(
      readTranslating({
        ANTHROPIC_API_KEY: 'una-clave',
        ANTHROPIC_BASE_URL: 'http://127.0.0.1:4209',
      }),
    ).toEqual({ key: 'una-clave', baseUrl: 'http://127.0.0.1:4209' });
  });

  it('refuses a key pasted with something else, without echoing it, and an address that isn’t one', () => {
    expect(() => readTranslating({ ANTHROPIC_API_KEY: 'una clave' })).toThrow(
      /^ANTHROPIC_API_KEY has a space or a line break in it$/u,
    );
    for (const url of ['127.0.0.1:4209', 'ftp://ejemplo.test']) {
      expect(() => readTranslating({ ANTHROPIC_API_KEY: 'k', ANTHROPIC_BASE_URL: url })).toThrow(
        'ANTHROPIC_BASE_URL',
      );
    }
  });
});

describe('readReceipts (ADR-0006 decision 7)', () => {
  const key = randomBytes(32).toString('base64');

  it('takes the volume’s folder and the key together, or neither', () => {
    expect(readReceipts({})).toBeUndefined();
    expect(readReceipts({ RECEIPTS_ROOT: '/data/receipts', RECEIPTS_KEY: key })).toMatchObject({
      root: '/data/receipts',
    });
    expect(() => readReceipts({ RECEIPTS_ROOT: '/data/receipts' })).toThrow('RECEIPTS_KEY not set');
    expect(() => readReceipts({ RECEIPTS_KEY: key })).toThrow('RECEIPTS_ROOT not set');
  });

  it('refuses a relative folder, and a key that isn’t 32 bytes, without echoing it', () => {
    expect(() => readReceipts({ RECEIPTS_ROOT: 'data', RECEIPTS_KEY: key })).toThrow('absolute');
    const short = randomBytes(16).toString('base64');
    expect(() => readReceipts({ RECEIPTS_ROOT: '/data/receipts', RECEIPTS_KEY: short })).toThrow(
      /^RECEIPTS_KEY must be 32 random bytes/u,
    );
    try {
      readReceipts({ RECEIPTS_ROOT: '/data/receipts', RECEIPTS_KEY: short });
    } catch (error) {
      expect((error as Error).message).not.toContain(short);
    }
  });
});

describe('readCensus (M2, member emails spec §7)', () => {
  const origin = 'https://unete.ejemplo.test';

  it('is open unless told otherwise, with the forms app’s origin', () => {
    expect(readCensus({})).toBeUndefined();
    expect(readCensus({ CENSUS_URL: origin })).toEqual({
      formsOrigin: origin,
      wordingVersion: 'v1',
      open: true,
    });
    expect(readCensus({ CENSUS_URL: origin, CENSUS_OPEN: 'true' })?.open).toBe(true);
  });

  it('closes while the forms app still serves what emails link to (CENSUS_OPEN=false)', () => {
    expect(readCensus({ CENSUS_URL: origin, CENSUS_OPEN: 'false' })).toEqual({
      formsOrigin: origin,
      wordingVersion: 'v1',
      open: false,
    });
  });

  it('refuses anything but true or false', () => {
    for (const value of ['no', '0', 'False']) {
      expect(() => readCensus({ CENSUS_URL: origin, CENSUS_OPEN: value })).toThrow(
        'CENSUS_OPEN must be true or false',
      );
    }
  });
});

describe('readSite (content spec §6)', () => {
  const token = 'a-site-token-of-more-than-thirty-two-characters';
  const db = 'postgres://public@db/backoffice';

  it('takes the secret with the public role’s connection, the refresh route if given', () => {
    expect(readSite({})).toBeUndefined();
    expect(readSite({ SITE_TOKEN: token, PUBLIC_DATABASE_URL: db })).toEqual({
      databaseUrl: db,
      token,
      refreshUrl: undefined,
    });
    expect(
      readSite({
        SITE_TOKEN: token,
        PUBLIC_DATABASE_URL: db,
        SITE_REFRESH_URL: 'http://site.example.svc:3000/api/refresh',
      })?.refreshUrl,
    ).toBe('http://site.example.svc:3000/api/refresh');
  });

  it('refuses half a configuration, a short secret and a refresh route that isn’t a plain http one', () => {
    expect(() => readSite({ SITE_TOKEN: token })).toThrow('PUBLIC_DATABASE_URL not set');
    expect(() => readSite({ SITE_REFRESH_URL: 'http://site/api/refresh' })).toThrow(
      'needs SITE_TOKEN',
    );
    expect(() => readSite({ SITE_TOKEN: 'short', PUBLIC_DATABASE_URL: db })).toThrow(
      /^SITE_TOKEN must/u,
    );
    for (const url of ['ftp://site/refresh', 'http://user:secret@site/refresh', 'not a url']) {
      expect(() =>
        readSite({ SITE_TOKEN: token, PUBLIC_DATABASE_URL: db, SITE_REFRESH_URL: url }),
      ).toThrow(/^SITE_REFRESH_URL must/u);
    }
  });

  it('never echoes the secret', () => {
    const secret = 'has spaces so it is refused, but it is still a secret';
    try {
      readSite({ SITE_TOKEN: secret, PUBLIC_DATABASE_URL: db });
    } catch (error) {
      expect((error as Error).message).not.toContain(secret);
    }
  });
});

describe('the ports (ADR-0002 §7)', () => {
  it('gives the site’s routes a port of their own, 3004 unless told', () => {
    expect(loadConfig({}).sitePort).toBe(3004);
    expect(loadConfig({ SITE_PORT: '4300' }).sitePort).toBe(4300);
    expect(() => loadConfig({ SITE_PORT: '3001' })).toThrow(/^SITE_PORT must/u);
    expect(() => loadConfig({ SITE_PORT: '3003' })).toThrow(/^SITE_PORT must/u);
    expect(() => loadConfig({ SITE_PORT: '0' })).toThrow(/^SITE_PORT must/u);
  });
});

describe('emails to members (member emails spec §11)', () => {
  const MAIL = {
    SMTP_URL: 'smtps://avisos:secreto@mail.example.org:465',
    MAIL_FROM: 'avisos@example.org',
  };

  it('go from the backoffice’s sender, with a low budget, unless told otherwise', () => {
    expect(readMailing(MAIL, readMail(MAIL))).toEqual({
      mail: { smtpUrl: MAIL.SMTP_URL, from: MAIL.MAIL_FROM },
      dailyLimit: 100,
      perRun: 50,
      pauseMs: 2000,
    });
  });

  it('name the association as gitops says, on one line, or leave it to the product’s name (PLAN R103)', () => {
    expect(
      readMailing({ ...MAIL, MAILING_FROM_NAME: ' PauseAI Ejemplo ' }, readMail(MAIL))?.fromName,
    ).toBe('PauseAI Ejemplo');
    expect(readMailing(MAIL, readMail(MAIL))?.fromName).toBeUndefined();
    for (const name of ['Otra\nlínea', 'x'.repeat(81)]) {
      expect(() => readMailing({ ...MAIL, MAILING_FROM_NAME: name }, readMail(MAIL))).toThrow(
        'MAILING_FROM_NAME must be a name of at most 80 characters, on one line',
      );
    }
  });

  it('go from a sender of their own, with the budget gitops sets', () => {
    const env = {
      ...MAIL,
      MAILING_SMTP_URL: 'smtps://comunidad:otro@mail.example.org:465',
      MAILING_FROM: 'comunidad@example.org',
      MAILING_DAILY_LIMIT: '150',
      MAILING_PER_RUN: '25',
      MAILING_PAUSE_MS: '0',
    };
    expect(readMailing(env, readMail(env))).toEqual({
      mail: { smtpUrl: env.MAILING_SMTP_URL, from: 'comunidad@example.org' },
      dailyLimit: 150,
      perRun: 25,
      pauseMs: 0,
    });
  });

  it('need a whole sender, a budget within bounds, and some sender at all', () => {
    expect(() => readMailing({ MAILING_FROM: 'comunidad@example.org' }, undefined)).toThrow(
      'MAILING_SMTP_URL not set',
    );
    expect(() => readMailing({ ...MAIL, MAILING_DAILY_LIMIT: '0' }, readMail(MAIL))).toThrow(
      'MAILING_DAILY_LIMIT must be a whole number from 1 to 10000',
    );
    expect(() => readMailing({ ...MAIL, MAILING_PER_RUN: '2.5' }, readMail(MAIL))).toThrow(
      'MAILING_PER_RUN',
    );
    expect(readMailing({}, undefined)).toBeUndefined();
  });
});

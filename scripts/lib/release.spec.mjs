import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  allDeployables,
  chartTag,
  deployablesOf,
  isDue,
  packageDirOf,
  resolveBase,
  touched,
  yqPath,
} from './release.mjs';

let root;
const write = (file, content) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), content);
};
const pkg = (dir, name, version = '1.0.0') =>
  write(`${dir}/package.json`, JSON.stringify({ name, version }));

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'release-spec-'));
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('deployablesOf', () => {
  it('reads a single unit as its package, tagged at .image.tag', () => {
    pkg('apps/site', '@pauseai-es/site', '0.3.1');
    expect(
      deployablesOf(root, {
        kind: 'single',
        chart: 'apps/site/helm-chart',
        key: 'site',
        package: 'apps/site',
      }),
    ).toEqual([
      {
        chart: 'apps/site/helm-chart',
        key: 'site',
        dir: 'apps/site',
        name: '@pauseai-es/site',
        version: '0.3.1',
        tagPath: ['image', 'tag'],
      },
    ]);
  });

  it("keeps a single unit's inputs", () => {
    pkg('apps/presentaciones/packages/landing', '@pauseai-es/landing');
    const [deployable] = deployablesOf(root, {
      kind: 'single',
      chart: 'apps/presentaciones/charts/static',
      key: 'presentaciones',
      package: 'apps/presentaciones/packages/landing',
      inputs: ['apps/presentaciones/presentations'],
    });
    expect(deployable.inputs).toEqual(['apps/presentaciones/presentations']);
  });

  it("reads an umbrella's file:// dependencies as the packages around their subcharts", () => {
    pkg('apps/backoffice/api', '@backoffice/api', '0.14.6');
    pkg('apps/backoffice/db', '@backoffice/db', '0.12.3');
    write(
      'apps/backoffice/helm-charts/backoffice/Chart.yaml',
      [
        'apiVersion: v2',
        'name: backoffice',
        'dependencies:',
        '  - name: backoffice-migrations',
        '    repository: file://../../db/helm-chart',
        '  - name: backoffice-api',
        '    alias: api',
        '    repository: file://../../api/helm-chart',
        '  - name: postgresql',
        '    repository: https://charts.example.org',
      ].join('\n'),
    );
    const deployables = deployablesOf(root, {
      kind: 'umbrella',
      chart: 'apps/backoffice/helm-charts/backoffice',
    });
    expect(deployables.map(({ key, dir, name, tagPath }) => ({ key, dir, name, tagPath }))).toEqual(
      [
        {
          key: 'backoffice-migrations',
          dir: 'apps/backoffice/db',
          name: '@backoffice/db',
          tagPath: ['backoffice-migrations', 'image', 'tag'],
        },
        {
          key: 'api',
          dir: 'apps/backoffice/api',
          name: '@backoffice/api',
          tagPath: ['api', 'image', 'tag'],
        },
      ],
    );
  });

  it('refuses a deployable without a package', () => {
    expect(() =>
      deployablesOf(root, { kind: 'single', chart: 'c', key: 'k', package: 'apps/missing' }),
    ).toThrow(/no package.json/);
  });

  it('refuses an unknown kind', () => {
    expect(() => deployablesOf(root, { kind: 'other', chart: 'c' })).toThrow(
      /Unknown release unit kind/,
    );
  });

  it('finds none without units', () => {
    expect(allDeployables(root, [])).toEqual([]);
  });
});

describe('chartTag', () => {
  it('reads the tag at its path, or nothing', () => {
    write(
      'chart/values.yaml',
      "api:\n  image:\n    tag: '0.14.6.de7ef19'\nimage:\n  pullPolicy: IfNotPresent\n",
    );
    const at = (tagPath) => chartTag(root, { chart: 'chart', tagPath });
    expect(at(['api', 'image', 'tag'])).toBe('0.14.6.de7ef19');
    expect(at(['image', 'tag'])).toBe('');
    expect(at(['web', 'image', 'tag'])).toBe('');
  });
});

describe('isDue', () => {
  it('compares the version with the version part of the tag', () => {
    expect(isDue('0.14.6.de7ef19', '0.14.6')).toBe(false);
    expect(isDue('0.14.6.de7ef19', '0.14.7')).toBe(true);
    expect(isDue('latest', '1.0.0')).toBe(true);
    expect(isDue('', '1.0.0')).toBe(true);
  });
});

describe('yqPath', () => {
  it('quotes the keys yq would not read bare', () => {
    expect(yqPath(['image', 'tag'])).toBe('.image.tag');
    expect(yqPath(['backoffice-api', 'image', 'tag'])).toBe('.["backoffice-api"].image.tag');
  });
});

describe('packageDirOf', () => {
  it('finds the nearest package, never the root', () => {
    write('package.json', '{}');
    pkg('apps/backoffice/api', '@backoffice/api');
    expect(packageDirOf(root, 'apps/backoffice/api/src/routes/people.ts')).toBe(
      'apps/backoffice/api',
    );
    expect(packageDirOf(root, 'apps/backoffice/docs/PLAN.md')).toBeUndefined();
    expect(packageDirOf(root, 'renovate.json5')).toBeUndefined();
  });
});

describe('touched and resolveBase', () => {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

  it("sees a path a commit since the base changed, and not another's", () => {
    git('init', '-q', '-b', 'main');
    git('config', 'user.email', 'persona@ejemplo.test');
    git('config', 'user.name', 'Persona de ejemplo');
    write('apps/a/file.txt', 'one');
    write('apps/b/file.txt', 'one');
    git('add', '.');
    git('commit', '-q', '-m', 'base');
    const base = resolveBase(root, 'HEAD');
    write('apps/a/file.txt', 'two');
    git('commit', '-q', '-am', 'change a');
    // Uncommitted work isn't being pushed, so it doesn't count.
    write('apps/b/file.txt', 'two');
    expect(base).toMatch(/^[0-9a-f]{40}$/);
    expect(touched(root, base, ['apps/a'])).toBe(true);
    expect(touched(root, base, ['apps/b'])).toBe(false);
    expect(() => resolveBase(root, 'no-such-ref')).toThrow(/isn't in this clone/);
  });
});

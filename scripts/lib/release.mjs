// The release units' deployables, what is due, and what changed (docs/adr/0002-release-and-deploy.md). Shared by
// release-plan.mjs, check-deployables-released.mjs and renovate-changeset.mjs; the units are in ../release-units.mjs.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, posix, relative, resolve } from 'node:path';
import { parse } from 'yaml';

/**
 * @typedef {{ kind: 'umbrella', chart: string }
 *   | { kind: 'single', chart: string, key: string, package: string, inputs?: string[] }} ReleaseUnit
 * @typedef {{
 *   chart: string,
 *   key: string,
 *   dir: string,
 *   name: string,
 *   version: string,
 *   tagPath: string[],
 *   inputs?: string[],
 * }} Deployable
 */

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const readYaml = (file) => parse(readFileSync(file, 'utf8')) ?? {};

/**
 * The package of a workspace folder: its name and version.
 * @param {string} root
 * @param {string} dir relative to root
 */
const packageAt = (root, dir) => {
  const file = join(root, dir, 'package.json');
  if (!existsSync(file)) {
    throw new Error(`${dir} has no package.json, so it can't be a deployable`);
  }
  const { name, version } = readJson(file);
  if (typeof name !== 'string' || typeof version !== 'string') {
    throw new Error(`${dir}/package.json needs a name and a version to be a deployable`);
  }
  return { name, version };
};

/**
 * Every deployable of a release unit.
 * @param {string} root the repository's root
 * @param {ReleaseUnit} unit
 * @returns {Deployable[]}
 */
export const deployablesOf = (root, unit) => {
  if (unit.kind === 'single') {
    return [
      {
        chart: unit.chart,
        key: unit.key,
        dir: unit.package,
        ...packageAt(root, unit.package),
        tagPath: ['image', 'tag'],
        ...(unit.inputs ? { inputs: unit.inputs } : {}),
      },
    ];
  }
  if (unit.kind !== 'umbrella') {
    throw new Error(`Unknown release unit kind: ${JSON.stringify(unit)}`);
  }
  const chart = readYaml(join(root, unit.chart, 'Chart.yaml'));
  return (chart.dependencies ?? [])
    .filter((dependency) => String(dependency.repository ?? '').startsWith('file://'))
    .map((dependency) => {
      // file://../../apps/api/helm-chart: the subchart, inside the package it deploys.
      const subchart = posix.join(unit.chart, dependency.repository.slice('file://'.length));
      const dir = relative(root, resolve(root, dirname(subchart)))
        .split('\\')
        .join('/');
      const key = dependency.alias ?? dependency.name;
      return {
        chart: unit.chart,
        key,
        dir,
        ...packageAt(root, dir),
        tagPath: [key, 'image', 'tag'],
      };
    });
};

/**
 * Every deployable of every unit.
 * @param {string} root
 * @param {ReleaseUnit[]} units
 */
export const allDeployables = (root, units) => units.flatMap((unit) => deployablesOf(root, unit));

/**
 * The image tag a deployable's chart holds now, or '' when it has none.
 * @param {string} root
 * @param {Deployable} deployable
 */
export const chartTag = (root, deployable) => {
  /** @type {unknown} */
  let value = readYaml(join(root, deployable.chart, 'values.yaml'));
  for (const key of deployable.tagPath) {
    value =
      value && typeof value === 'object'
        ? /** @type {Record<string, unknown>} */ (value)[key]
        : undefined;
  }
  return value === undefined || value === null ? '' : String(value);
};

/**
 * Due when the package's version differs from the version part of its tag (<version>.<short sha>). Comparing with
 * the chart, not the last commit, makes the release idempotent: a failed or skipped run is picked up by the next.
 * @param {string} tag
 * @param {string} version
 */
export const isDue = (tag, version) => tag.replace(/\.[^.]*$/, '') !== version;

/**
 * The yq path of a deployable's tag in its chart's values.yaml: .image.tag, or .["backoffice-api"].image.tag.
 * @param {string[]} tagPath
 */
export const yqPath = (tagPath) =>
  tagPath
    .map((key) => (/^[a-z_]\w*$/i.test(key) ? `.${key}` : `.[${JSON.stringify(key)}]`))
    .join('');

/**
 * The workspace package a file belongs to: the nearest folder above it, the root excluded, with a package.json.
 * @param {string} root
 * @param {string} file relative to root
 * @returns {string | undefined} the package's folder, relative to root
 */
export const packageDirOf = (root, file) => {
  let dir = posix.dirname(file);
  while (dir !== '.' && dir !== '/') {
    if (existsSync(join(root, dir, 'package.json'))) {
      return dir;
    }
    dir = posix.dirname(dir);
  }
  return undefined;
};

/** @param {string[]} args @param {string} cwd */
const git = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();

/**
 * A base given as a ref or a SHA, as a full SHA. After a force push the previous tip is on no branch, so the clone
 * lacks it; GitHub still serves it by SHA. The full SHA matters: changeset's argument parser reads a short SHA made
 * only of digits and one `e`, such as 81015e2, as a number, and then finds no such ref.
 * @param {string} root
 * @param {string} base
 */
export const resolveBase = (root, base) => {
  const has = () => {
    try {
      git(['rev-parse', '--verify', '--quiet', `${base}^{commit}`], root);
      return true;
    } catch {
      return false;
    }
  };
  if (/^[0-9a-f]{40}$/.test(base) && !has()) {
    try {
      git(['fetch', '--quiet', '--no-tags', 'origin', base], root);
    } catch {
      // Reported below.
    }
  }
  if (!has()) {
    throw new Error(
      `Base ${base} isn't in this clone (a new branch or a force push?), so releases can't be checked`,
    );
  }
  return git(['rev-parse', `${base}^{commit}`], root);
};

/**
 * Whether a commit since the merge-base with base touched one of the pathspecs (uncommitted work doesn't count, since
 * it isn't being pushed).
 * @param {string} root
 * @param {string} base a full SHA
 * @param {string[]} pathspecs
 */
export const touched = (root, base, pathspecs) => {
  const mergeBase = git(['merge-base', base, 'HEAD'], root);
  return git(['diff', '--name-only', mergeBase, 'HEAD', '--', ...pathspecs], root) !== '';
};

/**
 * The workspace packages turbo finds changed since base, with their dependents. Changes to root files mark every
 * package, conservatively.
 * @param {string} root
 * @param {string} base a full SHA
 * @returns {Set<string>}
 */
const turboAffected = (root, base) => {
  const out = execFileSync(
    'pnpm',
    ['exec', 'turbo', 'ls', `--filter=...[${base}...HEAD]`, '--output=json'],
    {
      cwd: root,
      encoding: 'utf8',
    },
  );
  return new Set(JSON.parse(out).packages.items.map((item) => item.name));
};

/**
 * The deployables that changed since base: by their inputs when they list them, or else by turbo.
 * @param {string} root
 * @param {string} base a full SHA
 * @param {Deployable[]} deployables
 */
export const changedDeployables = (root, base, deployables) => {
  const byTurbo = deployables.some((deployable) => !deployable.inputs)
    ? turboAffected(root, base)
    : new Set();
  return deployables.filter((deployable) =>
    deployable.inputs ? touched(root, base, deployable.inputs) : byTurbo.has(deployable.name),
  );
};

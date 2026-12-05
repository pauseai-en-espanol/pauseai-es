#!/usr/bin/env node
// Lists the deployables the release must build: each one whose package version is ahead of the image tag in its
// chart (docs/adr/0002-release-and-deploy.md). Tags are "<version>.<short sha>", so only the version part is compared.
// Changesets bumps a package when one of its workspace dependencies is bumped, but not a devDependency:
// check-deployables-released.mjs makes the changesets name every deployable that changed.
//
// Output: one line per deployable due, tab-separated: <chart> <yq path of its tag in values.yaml> <package> <version>.
import { allDeployables, chartTag, isDue, yqPath } from './lib/release.mjs';
import { releaseUnits } from './release-units.mjs';

const root = process.cwd();
for (const deployable of allDeployables(root, releaseUnits)) {
  if (isDue(chartTag(root, deployable), deployable.version)) {
    console.log(
      [deployable.chart, yqPath(deployable.tagPath), deployable.name, deployable.version].join(
        '\t',
      ),
    );
  }
}

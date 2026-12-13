// What the release builds and deploys (docs/adr/0002-release-and-deploy.md): one entry per chart whose image tags the
// release workflow writes. Each app adds its own when it moves in (docs/PLAN.md).
//
// { kind: 'umbrella', chart }
//   One deployable per dependency of <chart>/Chart.yaml with a file:// repository. The subchart lives in
//   <package>/helm-chart, so the deployable is the package around it; its tag is .<dependency>.image.tag in
//   <chart>/values.yaml (the dependency's alias, if it has one).
//
// { kind: 'single', chart, key, package, inputs? }
//   One deployable, the package in <package>; its tag is .image.tag in <chart>/values.yaml. <key> names it in the
//   release plan. It changed when turbo says the package or one of its workspace dependencies did, or, when <inputs>
//   is given, when a commit touched one of those git pathspecs instead (an image built from files outside its
//   package's dependencies). Keep <inputs> in step with the Dockerfile's COPY lines.
//
// Paths are relative to the repository's root.

/** @type {import('./lib/release.mjs').ReleaseUnit[]} */
export const releaseUnits = [
  // The backoffice: migrations, API, web and forms, each a subchart (apps/backoffice/docs/adr/0001).
  { kind: 'umbrella', chart: 'apps/backoffice/helm-charts/backoffice' },
  // The merchandise's generator: its site and link-preview server in one image, built from the app's designs, brand,
  // portraits, tee photos and renders as well as its packages (apps/merchandise/Dockerfile).
  {
    kind: 'single',
    chart: 'apps/merchandise/charts/static',
    key: 'merchandise',
    package: 'apps/merchandise/packages/web',
    inputs: [
      'apps/merchandise/Dockerfile',
      'apps/merchandise/Dockerfile.dockerignore',
      'apps/merchandise/packages',
      ':(glob)apps/merchandise/designs/*/design.json',
      ':(glob)apps/merchandise/designs/*/*.orange.front.svg',
      ':(glob)apps/merchandise/designs/*/*.orange.front.short.svg',
      'apps/merchandise/brand/logos',
      'apps/merchandise/brand/fonts/files',
      ':(glob)apps/merchandise/illustrations/portraits/*/lines.svg',
      ':(glob)apps/merchandise/illustrations/portraits/*/halftone.svg',
      ':(glob)apps/merchandise/illustrations/portraits/*/tone.svg',
      ':(glob)apps/merchandise/mockups/tshirt-*.jpg',
      ':(glob)apps/merchandise/renders/*/*.front.jpg',
      ':(glob)apps/merchandise/renders/*/*.front.short.jpg',
    ],
  },
  // The presentations: every presentation, in every language, and their landing in one image, versioned as the
  // landing (apps/presentaciones/Dockerfile).
  {
    kind: 'single',
    chart: 'apps/presentaciones/charts/static',
    key: 'presentaciones',
    package: 'apps/presentaciones/packages/landing',
    inputs: [
      'apps/presentaciones/Dockerfile',
      'apps/presentaciones/Dockerfile.dockerignore',
      'apps/presentaciones/packages',
      'apps/presentaciones/presentations',
      ':(exclude,glob)apps/presentaciones/presentations/*/CLAUDE.md',
      ':(exclude,glob)apps/presentaciones/presentations/*/README.md',
      ':(exclude,glob)apps/presentaciones/presentations/*/video.json',
      ':(exclude,glob)apps/presentaciones/presentations/*/research/**',
      ':(exclude)apps/presentaciones/packages/cards',
      ':(exclude)apps/presentaciones/packages/video',
    ],
  },
  // The new site (PLAN, phase 4): one image, its chart beside it.
  { kind: 'single', chart: 'apps/site/helm-chart', key: 'site', package: 'apps/site' },
];

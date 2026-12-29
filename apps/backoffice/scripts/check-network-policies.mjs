#!/usr/bin/env node
// The charts' network policies (ADR-0001), checked in CI after `helm lint`:
// - on, the web, forms and API charts refuse to render without gateways, with a gateway without pod labels, or (the
//   API's) without the database's namespace, since such a policy would shut everyone out (Cilium drops; the pods stay
//   Ready) or admit a whole namespace;
// - with the CI values, the API policy's rules for the web and forms apps' pods match their Deployments' pod labels
//   (the umbrella's nameOverrides and the policy's webName and formsName must agree), or every page would hang on the
//   API;
// - the forms app's pods are admitted to the API's forms port alone, which is the one the forms app calls, and nobody
//   else is admitted to it (ADR-0002 §7): a forms pod taken over reaches neither sign-in nor the staff routes;
// - likewise the site's pods, from their own namespace, to the site port alone, which nobody reaches without them set
//   (content spec §6); and the API is let out to them on the port its refresh calls;
// - the web and forms apps' own policies let their pods out to the API's pods on the port each calls (their egress is
//   otherwise only DNS and error tracking), or every page would hang;
// - every job's pods are selected by the jobs' policy, and none carries the API's selector labels, which would let the
//   API's Service send them requests;
// - the job that reads the site's feeds reaches the internet, and the site on the port its refresh calls;
// - the bot can't be turned on without sign-in and the app role, nor the forms app's or the site's routes with half
//   their settings, nor the site's pods be named without their labels.
// Usage: node scripts/check-network-policies.mjs (needs helm, and the umbrella's dependencies built)
import { spawnSync } from 'node:child_process';

const helm = (chart, ...args) =>
  spawnSync('helm', ['template', 'backoffice', chart, ...args], { encoding: 'utf8' });
const fail = (message) => {
  console.error(`check-network-policies: ${message}`);
  process.exit(1);
};

const refusals = [
  ['apps/web/helm-chart', 'no gateway', ['--set', 'networkPolicy.enabled=true']],
  [
    'apps/web/helm-chart',
    'a gateway without pod labels',
    [
      '--set',
      'networkPolicy.enabled=true',
      '--set-json',
      'networkPolicy.gateways=[{"namespace":"example-gateways"}]',
    ],
  ],
  ['apps/forms/helm-chart', 'no gateway', ['--set', 'networkPolicy.enabled=true']],
  [
    'apps/forms/helm-chart',
    'a gateway without pod labels',
    [
      '--set',
      'networkPolicy.enabled=true',
      '--set-json',
      'networkPolicy.gateways=[{"namespace":"example-gateways"}]',
    ],
  ],
  [
    'apps/api/helm-chart',
    'no gateway',
    [
      '--set',
      'networkPolicy.enabled=true',
      '--set',
      'networkPolicy.database.namespace=example-postgres',
    ],
  ],
  [
    'apps/api/helm-chart',
    'a gateway without pod labels',
    [
      '--set',
      'networkPolicy.enabled=true',
      '--set',
      'networkPolicy.database.namespace=example-postgres',
      '--set-json',
      'networkPolicy.gateways=[{"namespace":"example-gateways"}]',
    ],
  ],
  [
    'apps/api/helm-chart',
    'no database namespace',
    [
      '--set',
      'networkPolicy.enabled=true',
      '--set-json',
      'networkPolicy.gateways=[{"namespace":"gw","podLabels":{"a":"b"}}]',
    ],
  ],
  [
    'apps/api/helm-chart',
    'error tracking without pod labels',
    [
      '--set',
      'networkPolicy.enabled=true',
      '--set',
      'networkPolicy.database.namespace=example-postgres',
      '--set-json',
      'networkPolicy.gateways=[{"namespace":"gw","podLabels":{"a":"b"}}]',
      '--set',
      'networkPolicy.errorTracking.namespace=example-errors',
    ],
  ],
  ['apps/api/helm-chart', 'the bot without sign-in', ['--set', 'telegram.enabled=true']],
  [
    'apps/api/helm-chart',
    "the forms app's secret without its role",
    ['--set', 'formsTokenSecret.name=backoffice-forms-token'],
  ],
  [
    'apps/api/helm-chart',
    "the site's secret without the public role",
    ['--set', 'siteTokenSecret.name=backoffice-site-token'],
  ],
  [
    'apps/api/helm-chart',
    "the site's refresh route without its secret",
    ['--set', 'site.refreshUrl=http://site.example-site.svc:3000/api/refresh'],
  ],
  ['apps/api/helm-chart', "the site's feeds without the app role", ['--set', 'feeds.enabled=true']],
  ['apps/api/helm-chart', "the site's links without the app role", ['--set', 'links.enabled=true']],
  [
    'apps/api/helm-chart',
    "the site's namespace without pod labels",
    [
      '--set',
      'networkPolicy.enabled=true',
      '--set',
      'networkPolicy.database.namespace=example-postgres',
      '--set-json',
      'networkPolicy.gateways=[{"namespace":"gw","podLabels":{"a":"b"}}]',
      '--set',
      'networkPolicy.site.namespace=example-site',
    ],
  ],
];
for (const [chart, what, extra] of refusals) {
  if (helm(chart, '--set', 'image.tag=x', ...extra).status === 0) {
    fail(`${chart} rendered with ${what}`);
  }
}

const umbrella = helm(
  'helm-charts/backoffice',
  '--values',
  'helm-charts/backoffice/ci/example-values.yaml',
);
if (umbrella.status !== 0) {
  fail(`the umbrella chart didn't render: ${umbrella.stderr}`);
}
const documents = umbrella.stdout.split(/^---$/m);
const named = (kind, name) =>
  documents.find(
    (doc) => new RegExp(`kind: ${kind}\\n`).test(doc) && doc.includes(`name: ${name}\n`),
  );
const podLabels = (doc) => {
  const template = doc.slice(doc.indexOf('template:'));
  return {
    name: /app\.kubernetes\.io\/name: (\S+)/.exec(template)?.[1],
    instance: /app\.kubernetes\.io\/instance: (\S+)/.exec(template)?.[1],
  };
};

const apiPolicy = named('NetworkPolicy', 'backoffice-api');
const web = named('Deployment', 'backoffice-web');
const forms = named('Deployment', 'backoffice-forms');
const api = named('Deployment', 'backoffice-api');
if (!apiPolicy || !web || !forms || !api) {
  fail(
    'the CI values render no API network policy, or no web, forms or API Deployment: they should render all four',
  );
}
// The API policy's same-namespace rules, in order: the web app's pods, then the forms app's.
const admitted = [
  ...apiPolicy.matchAll(
    /- podSelector:\n\s+matchLabels:\n\s+app\.kubernetes\.io\/instance: (\S+)\n\s+app\.kubernetes\.io\/name: (\S+)/g,
  ),
].map(([, instance, name]) => ({ instance, name }));
for (const [index, [what, deployment]] of [
  ['web', web],
  ['forms', forms],
].entries()) {
  const { instance, name } = admitted[index] ?? {};
  const pods = podLabels(deployment);
  if (!name || name !== pods.name || instance !== pods.instance) {
    fail(
      `the API policy admits ${what} pods named ${name} (${instance}), but they are ${pods.name} (${pods.instance})`,
    );
  }
}

// The ingress rules, each with the pods it admits and the ports it admits them to.
const ingress = apiPolicy.slice(apiPolicy.indexOf('  ingress:'), apiPolicy.indexOf('  egress:'));
const rules = ingress
  .split(/\n {4}- from:\n/)
  .slice(1)
  .map((rule) => ({
    names: [...rule.matchAll(/app\.kubernetes\.io\/name: (\S+)/g)].map(([, name]) => name),
    gateways: /namespaceSelector/.test(rule),
    ports: [...rule.matchAll(/- port: (\d+)/g)].map(([, port]) => port),
  }));
const formsName = podLabels(forms).name;
const formsRules = rules.filter((rule) => rule.names.includes(formsName));
const formsPort = /value: "http:\/\/[^:"]+:(\d+)"/.exec(
  forms.slice(forms.indexOf('name: API_URL')),
)?.[1];
if (
  formsRules.length !== 1 ||
  formsRules[0].names.length !== 1 ||
  formsRules[0].gateways ||
  formsRules[0].ports.length !== 1 ||
  formsRules[0].ports[0] !== formsPort
) {
  fail(
    `the forms app's pods must be admitted, alone, to the one port they call (${formsPort}): ${JSON.stringify(rules)}`,
  );
}
if (rules.some((rule) => rule !== formsRules[0] && rule.ports.includes(formsPort))) {
  fail(
    `only the forms app's pods may reach the API's forms port ${formsPort}: ${JSON.stringify(rules)}`,
  );
}

// The site's pods, from their own release (content spec §6): admitted, alone, to the site port, which nobody else
// reaches; and the API let out to them on the port its refresh calls.
const sitePort = /name: SITE_PORT\n\s+value: "(\d+)"/.exec(api)?.[1];
const siteRules = rules.filter((rule) => rule.names.includes('example-site'));
if (
  !sitePort ||
  siteRules.length !== 1 ||
  siteRules[0].names.length !== 1 ||
  siteRules[0].ports.length !== 1 ||
  siteRules[0].ports[0] !== sitePort
) {
  fail(
    `the site's pods must be admitted, alone, to the API's site port (${sitePort}): ${JSON.stringify(rules)}`,
  );
}
if (rules.some((rule) => rule !== siteRules[0] && rule.ports.includes(sitePort))) {
  fail(`only the site's pods may reach the API's site port ${sitePort}: ${JSON.stringify(rules)}`);
}
const refreshPort = /^https?:\/\/[^/:]+:(\d+)\//.exec(
  /name: SITE_REFRESH_URL\n\s+value: "([^"]+)"/.exec(api)?.[1] ?? '',
)?.[1];
const toSite =
  /kubernetes\.io\/metadata\.name: example-site\n\s+podSelector:\n\s+matchLabels:\n\s+app\.kubernetes\.io\/name: example-site\n\s+ports:\n\s+- port: (\d+)/.exec(
    apiPolicy.slice(apiPolicy.indexOf('  egress:')),
  );
if (!refreshPort || toSite?.[1] !== refreshPort) {
  fail(
    `the API's policy lets it out to the site's pods on ${toSite?.[1]}, but its refresh calls port ${refreshPort}`,
  );
}
// Without the site's namespace, no rule admits anyone to the site port.
const closed = helm(
  'helm-charts/backoffice',
  '--values',
  'helm-charts/backoffice/ci/example-values.yaml',
  '--set',
  'backoffice-api.networkPolicy.site.namespace=',
);
const closedPolicy =
  closed.stdout
    .split(/^---$/m)
    .find((doc) => /kind: NetworkPolicy\n/.test(doc) && doc.includes('name: backoffice-api\n')) ??
  '';
const closedIngress = closedPolicy.slice(
  closedPolicy.indexOf('  ingress:'),
  closedPolicy.indexOf('  egress:'),
);
if (closed.status !== 0 || !closedPolicy || closedIngress.includes(`- port: ${sitePort}\n`)) {
  fail(`without the site's namespace, the API's site port ${sitePort} should admit no one`);
}

const jobsPolicy = named('NetworkPolicy', 'backoffice-api-jobs');
const components = /values: \[([^\]]+)\]/.exec(jobsPolicy ?? '')?.[1]?.split(/,\s*/) ?? [];
const apiPods = podLabels(api);
for (const [what, deployment] of [
  ['web', web],
  ['forms', forms],
]) {
  const policy = named('NetworkPolicy', `backoffice-${what}`) ?? '';
  const egress = policy.slice(policy.indexOf('  egress:'));
  const toApi = /app\.kubernetes\.io\/name: (\S+)\n\s+ports:\n\s+- port: (\d+)/.exec(egress);
  const calls = /value: "http:\/\/[^:"]+:(\d+)"/.exec(
    deployment.slice(deployment.indexOf('name: API_URL')),
  )?.[1];
  if (!policy.includes('  egress:') || toApi?.[1] !== apiPods.name || toApi?.[2] !== calls) {
    fail(
      `the ${what} app's policy lets its pods out to ${toApi?.[1]}:${toApi?.[2]}, but the API's are ${apiPods.name} and it calls port ${calls}`,
    );
  }
}
const cronJobs = documents.filter((doc) => /kind: CronJob\n/.test(doc));
if (cronJobs.length !== 5) {
  fail(`the CI values render ${cronJobs.length} CronJobs, not the 5 they turn on`);
}
for (const job of cronJobs) {
  const template = job.slice(job.indexOf('jobTemplate:'));
  const component = /app\.kubernetes\.io\/component: (\S+)/.exec(template)?.[1];
  const jobPods = podLabels(job.slice(job.indexOf('jobTemplate:')));
  if (!component || !components.includes(component)) {
    fail(`the jobs' network policy doesn't select the ${component} job's pods`);
  }
  if (jobPods.name === apiPods.name) {
    fail(
      `the ${component} job's pods carry the API's name, so the API's Service would send them requests`,
    );
  }
}
// The job that reads the site's feeds tells the site as the API does: let out to the same pods on the same port.
const feedsPolicy = named('NetworkPolicy', 'backoffice-api-site-feeds') ?? '';
if (
  !feedsPolicy.includes('app.kubernetes.io/component: site-feeds') ||
  !feedsPolicy.includes('cidr: 0.0.0.0/0') ||
  !new RegExp(
    `name: example-site\\n\\s+podSelector:[^-]+name: example-site\\n\\s+ports:\\n\\s+- port: ${refreshPort}\\n`,
  ).test(feedsPolicy)
) {
  fail(`the feeds' job must reach the internet and the site's pods on ${refreshPort}`);
}
// The job that looks at the site's links reaches the internet, and nothing of the site's.
const linksPolicy = named('NetworkPolicy', 'backoffice-api-site-links') ?? '';
if (
  !linksPolicy.includes('app.kubernetes.io/component: site-links') ||
  !linksPolicy.includes('cidr: 0.0.0.0/0') ||
  linksPolicy.includes('example-site')
) {
  fail("the links' job must reach the internet, and not the site's pods");
}
console.log('check-network-policies: ok');

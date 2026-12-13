---
'site': minor
---

The site's image and Helm chart: a Next.js standalone server, its root filesystem read-only, the pages it renders kept
in memory; the chart's deployment refuses to render without the backoffice's address and the shared secret, a route
for the site's hosts, and a network policy that lets in only the gateways and the backoffice's refresh call, and out
only to the backoffice's site port. `noindex` makes a preview. The release builds it from now on.

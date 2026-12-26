# site

## 0.2.0

### Minor Changes

- 49082c6: The site's image and Helm chart: a Next.js standalone server, its root filesystem read-only, the pages it renders kept
  in memory; the chart's deployment refuses to render without the backoffice's address and the shared secret, a route
  for the site's hosts, and a network policy that lets in only the gateways and the backoffice's refresh call, and out
  only to the backoffice's site port. `noindex` makes a preview. The release builds it from now on.

### Patch Changes

- 0f262ee: Dependencies bump
- 1cdd1fd: Dependencies bump
- Updated dependencies [0f262ee]
- Updated dependencies [1cdd1fd]
  - @backoffice/domain@0.11.1

## 0.1.0

### Minor Changes

- 4e75a8a: The new pauseai.es, first version (PLAN, phase 4, step 5): the current site's look as Panda tokens, its header and
  footer; pages and articles read from the backoffice's site routes and rendered on the server, kept until it says they
  changed; old addresses redirected, dropped ones 404; the refresh call; a preview that search engines are told to skip.

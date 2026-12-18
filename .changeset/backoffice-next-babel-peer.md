---
'@backoffice/api': patch
'@backoffice/web': patch
'@backoffice/forms': patch
---

Rebuilt as the presentations move into the repository: their packages bring @babel/core into the workspace, and pnpm
now resolves it as Next.js's optional peer, which changes the lockfile's entries for the backoffice's Next.js and what
depends on it, not any version. Next.js still builds with SWC (there's no Babel config).

---
'@backoffice/api': minor
'@backoffice/domain': minor
---

The site's routes (content spec, M7 step C3b): on a port of their own (SITE_PORT, 3004) and with a secret shared with
the site alone (SITE_TOKEN), the API serves what is published: the page at an address, a kind's index, the redirects.
Publishing and withdrawing tell the site which of its cached reads to drop (SITE_REFRESH_URL). Off until the site is
deployed: the chart's network policy admits no one to the port until the site's namespace is named.

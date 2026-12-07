---
'@backoffice/api': minor
'@backoffice/db': minor
'@backoffice/i18n': minor
'@backoffice/migrations': minor
'@backoffice/web': minor
---

The site's content's database (content spec, M7 step C1): Redacción and Publicación roles, which Equipo can grant
and which see the team; pages and articles at their addresses, every saved version append-only, and what the site
shows of each, which only Publicación and admins write. Addresses are lower case and unique, an article's day is
never in the future, a publication shows only its own item's revisions, a schedule is for later, and when a page
went live is the database's.

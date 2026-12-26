---
'@backoffice/migrations': minor
'@backoffice/api': minor
'@backoffice/web': minor
'@backoffice/forms': patch
---

The site's content is for Redacción and Publicación alone: an admin without either no longer reads, writes or publishes
it, in the database, the API or the pages, so the permissions Equipo offers are the ones that count. `/contenido` tells
an admin without them where to get one (PLAN R105).

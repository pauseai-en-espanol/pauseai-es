---
'@backoffice/api': minor
'@backoffice/domain': minor
---

The site's content through the staff API (content spec, M7 step C1): Redacción, Publicación and admins list pages
and articles, create one with its first revision, save revisions, and read any of them. A body is checked before it
is saved: Markdown with the site's named blocks (recuadro, cita, formulario-inscripcion, video) and uploaded images
only; raw HTML, an unknown block or a block written the wrong way is refused, saying where.

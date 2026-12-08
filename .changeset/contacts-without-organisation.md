---
'@backoffice/migrations': minor
'@backoffice/api': minor
'@backoffice/web': minor
'@backoffice/domain': minor
'@backoffice/i18n': minor
'@backoffice/db': patch
---

A contact needn't be at an organisation (PLAN R99): it is a person, an organisation's inbox, or a person at one, never
neither. The listing's organisation is optional in the database, the API and the contact's form, which fills it in
with the directory's organisation when the contact is linked to one. Lists show the organisation only when there is
one, and Contactos puts those at none last. A letter that names the organisation is refused for someone at none, as
for any field that doesn't resolve.

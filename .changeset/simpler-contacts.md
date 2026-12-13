---
'@backoffice/migrations': minor
'@backoffice/db': minor
'@backoffice/api': minor
'@backoffice/web': minor
'@backoffice/domain': minor
'@backoffice/i18n': minor
---

Contacts and campaigns, simpler (PLAN R101): a contact is an organisation from the directory (or one added to it
from the form, "Otra…"), a person, a role, any number of emails, phones and webs, an owner, a stage and who sees it.
The listing's own organisation name, treatment and greeting name, territory, scope, sector, level A/B, evidence
paragraph, tags, reason and sources, "por revisar", "en pausa" and the notes field are gone, from the form and the
database. Stages are five: Por contactar, Contactado, En conversación, Aliado, Ha dicho que no. A campaign has one
letter, with no levels and no evidence paragraphs. The importer from the outreach repo is gone, and with it an
admin's way to add a target already written to. What there was is carried over where it fits.

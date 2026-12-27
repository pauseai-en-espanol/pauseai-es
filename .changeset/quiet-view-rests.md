---
'@backoffice/api': minor
'@backoffice/web': minor
'@backoffice/forms': patch
---

The Airtable sync is gone: Global's form has written only to its CRM since December, and the shared view stopped
working. No more hourly job, link in Ajustes, button in Importar or `/sync` in the bot. The people it brought stay, with
where they came from. The chart no longer takes `airtableSync`, nor the API `INGEST_DATABASE_URL`, `AIRTABLE_LINK_KEY`
and `AIRTABLE_REQUIRE_CHAPTER_PERMISSION` (PLAN R107).

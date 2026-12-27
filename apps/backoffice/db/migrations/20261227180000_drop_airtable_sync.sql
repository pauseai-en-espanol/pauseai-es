-- migrate:up

-- The Airtable sync goes (ADR-0005, withdrawn; PLAN R107): Global's form has written only to its CRM since 2026-12-01,
-- and the shared view stopped working on 2026-12-05. The release before this one stopped using all of it.
--
-- Gone: Global's link (encrypted) and the sync's switch and last run, and the ingest role's three functions, which
-- leaves that role with nothing to do or reach. Kept: the people the sync brought, their `airtable` identities, sources
-- and intake records, its runs in app.imports, and private.import_batch, which the CSV import uses.
DROP FUNCTION private.airtable_link();
DROP FUNCTION private.airtable_ran(text, jsonb);
DROP FUNCTION private.ingest_airtable(jsonb);
DROP TABLE app.airtable_sync;
DROP FUNCTION private.airtable_link_set();
REVOKE USAGE ON SCHEMA private FROM pauseai_backoffice_ingest;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

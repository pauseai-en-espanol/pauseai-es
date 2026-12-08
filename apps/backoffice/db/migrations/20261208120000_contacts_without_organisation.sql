-- migrate:up

-- A contact needn't be at an organisation (outreach spec §1): an independent journalist, an academic, a politician
-- met on their own. A contact is a person, an organisation's inbox, or a person at one; never neither, until it is
-- erased: erasing keeps the organisation and drops the person, so one that had no organisation is left with neither.
ALTER TABLE app.contacts ALTER COLUMN org_display DROP NOT NULL;

ALTER TABLE app.contacts ADD CONSTRAINT contacts_person_or_organisation_check
  CHECK (anonymised_at IS NOT NULL OR org_display IS NOT NULL OR btrim(coalesce(person_name, '')) <> '');

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

-- migrate:up

-- Contacts and campaigns, simpler (PLAN R101; Dani, 2026-12-13: "we have 0 data right now... simplify the form and
-- database"). What the outreach repo's CSV format brought, and nobody uses, goes: a contact is an organisation of the
-- directory, a person, their role, any number of emails, phones and webs, an owner, a stage and who sees it. Stages
-- are five. A campaign has one letter, not one per level A/B, and no evidence paragraphs per contact ("anchors"). The
-- importer of the outreach repo's files goes with them (in the API). There is no outreach data in production yet;
-- what there is is carried over where it fits (addresses, phones, webs; stages folded) and dropped where it doesn't.

-- Any number of emails, phones and webs, checked and tidied by a trigger (as the writer: no function for the runtime
-- roles to execute).
ALTER TABLE app.contacts
  ADD COLUMN emails text[] NOT NULL DEFAULT '{}',
  ADD COLUMN phones text[] NOT NULL DEFAULT '{}',
  ADD COLUMN websites text[] NOT NULL DEFAULT '{}';
COMMENT ON COLUMN app.contacts.emails IS 'personal data';
COMMENT ON COLUMN app.contacts.phones IS 'personal data';
COMMENT ON COLUMN app.contacts.websites IS 'personal data';

-- A contact that names its organisation only by the listing's name joins the directory's organisation of that name,
-- made when there is none, the team's or private to the same person as the contact is: the directory's is the one now.
INSERT INTO app.organisations (name, private_to)
SELECT DISTINCT left(btrim(c.org_display), 200), c.private_to
  FROM app.contacts c
 WHERE c.organisation_id IS NULL AND btrim(coalesce(c.org_display, '')) <> ''
   AND NOT EXISTS (SELECT 1 FROM app.organisations o
                    WHERE lower(o.name) = lower(left(btrim(c.org_display), 200))
                      AND o.private_to IS NOT DISTINCT FROM c.private_to);
UPDATE app.contacts c
   SET emails = array_remove(ARRAY[c.email] || c.emails_extra, NULL),
       phones = array_remove(ARRAY[c.phone], NULL),
       websites = array_remove(ARRAY[c.website], NULL),
       organisation_id = coalesce(c.organisation_id, (
         SELECT o.id FROM app.organisations o
          WHERE btrim(coalesce(c.org_display, '')) <> ''
            AND lower(o.name) = lower(left(btrim(c.org_display), 200))
            AND o.private_to IS NOT DISTINCT FROM c.private_to
          ORDER BY o.created_at, o.id LIMIT 1));

-- Each list: trimmed, empty entries and repeats out, at most 10; an email in lower case and of an email's shape, a
-- phone in E.164, a web an http(s) address. Anything else is refused, by the field's name.
CREATE FUNCTION private.contact_details_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  DECLARE
    value text;
  BEGIN
    -- In the order they were given, the first of each once: the first email is the one a letter goes to.
    NEW.emails := ARRAY(SELECT d.v FROM (SELECT DISTINCT ON (lower(btrim(u.v))) lower(btrim(u.v)) AS v, u.n
                                           FROM unnest(NEW.emails) WITH ORDINALITY AS u (v, n)
                                          WHERE btrim(coalesce(u.v, '')) <> ''
                                          ORDER BY lower(btrim(u.v)), u.n) d ORDER BY d.n);
    NEW.phones := ARRAY(SELECT d.v FROM (SELECT DISTINCT ON (btrim(u.v)) btrim(u.v) AS v, u.n
                                           FROM unnest(NEW.phones) WITH ORDINALITY AS u (v, n)
                                          WHERE btrim(coalesce(u.v, '')) <> ''
                                          ORDER BY btrim(u.v), u.n) d ORDER BY d.n);
    NEW.websites := ARRAY(SELECT d.v FROM (SELECT DISTINCT ON (btrim(u.v)) btrim(u.v) AS v, u.n
                                             FROM unnest(NEW.websites) WITH ORDINALITY AS u (v, n)
                                            WHERE btrim(coalesce(u.v, '')) <> ''
                                            ORDER BY btrim(u.v), u.n) d ORDER BY d.n);
    IF cardinality(NEW.emails) > 10 OR cardinality(NEW.phones) > 10 OR cardinality(NEW.websites) > 10 THEN
      RAISE EXCEPTION 'at most 10 of each' USING ERRCODE = 'check_violation', HINT = 'tooMany';
    END IF;
    FOREACH value IN ARRAY NEW.emails LOOP
      IF value !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' OR length(value) > 254 THEN
        RAISE EXCEPTION 'not an email' USING ERRCODE = 'check_violation', HINT = 'emails';
      END IF;
    END LOOP;
    FOREACH value IN ARRAY NEW.phones LOOP
      IF value !~ '^\+[1-9][0-9]{6,14}$' THEN
        RAISE EXCEPTION 'not a phone' USING ERRCODE = 'check_violation', HINT = 'phones';
      END IF;
    END LOOP;
    FOREACH value IN ARRAY NEW.websites LOOP
      IF value !~* '^https?://[^[:space:]]+$' OR length(value) > 300 THEN
        RAISE EXCEPTION 'not a web address' USING ERRCODE = 'check_violation', HINT = 'websites';
      END IF;
    END LOOP;
    RETURN NEW;
  END
  $$;
REVOKE ALL ON FUNCTION private.contact_details_rules() FROM PUBLIC;
CREATE TRIGGER details BEFORE INSERT OR UPDATE OF emails, phones, websites ON app.contacts
  FOR EACH ROW EXECUTE FUNCTION private.contact_details_rules();

-- Five stages: Por contactar (where Identificado and Cualificado were), Contactado (and what was En reposo), En
-- conversación, Aliado, Ha dicho que no.
CREATE TYPE app.contact_stage AS ENUM ('to_contact', 'contacted', 'engaged', 'ally', 'declined');
ALTER TABLE app.contacts ALTER COLUMN stage DROP DEFAULT;
ALTER TABLE app.contacts ALTER COLUMN stage TYPE app.contact_stage USING (
  CASE stage::text
    WHEN 'identified' THEN 'to_contact'
    WHEN 'qualified' THEN 'to_contact'
    WHEN 'dormant' THEN 'contacted'
    ELSE stage::text
  END)::app.contact_stage;
ALTER TABLE app.contacts ALTER COLUMN stage SET DEFAULT 'to_contact';
DROP TYPE app.relationship_stage;

-- What goes: the listing's own organisation name (the directory's is the one), the greeting's treatment and name (a
-- letter greets neutrally), the extra addresses (now in the lists), territory, scope, sector, level, anchor and tags,
-- "por revisar" and its reason and sources, "en pausa", the notes field (the contact's history has notes), and the
-- importer's reference. Their checks and grants go with them.
ALTER TABLE app.contacts
  DROP COLUMN org_display,
  DROP COLUMN treatment,
  DROP COLUMN greeting_name,
  DROP COLUMN email,
  DROP COLUMN emails_extra,
  DROP COLUMN phone,
  DROP COLUMN website,
  DROP COLUMN territory,
  DROP COLUMN scope,
  DROP COLUMN sector,
  DROP COLUMN tier,
  DROP COLUMN anchor,
  DROP COLUMN tags,
  DROP COLUMN needs_review,
  DROP COLUMN hold,
  DROP COLUMN hold_reason,
  DROP COLUMN notes,
  DROP COLUMN external_ref,
  DROP COLUMN reason,
  DROP COLUMN sources;

-- A contact is a person, an organisation's inbox, or a person at an organisation, never nobody (PLAN R99), until
-- erased.
ALTER TABLE app.contacts ADD CONSTRAINT contacts_person_or_organisation_check
  CHECK (anonymised_at IS NOT NULL OR organisation_id IS NOT NULL OR btrim(coalesce(person_name, '')) <> '');

GRANT INSERT (emails, phones, websites), UPDATE (emails, phones, websites) ON app.contacts TO pauseai_backoffice_app;

-- A campaign has one letter. Where one had two, the A level's stays.
DELETE FROM app.campaign_templates t
 WHERE t.tier = 'B' AND EXISTS (SELECT 1 FROM app.campaign_templates a WHERE a.campaign_id = t.campaign_id AND a.tier = 'A');
ALTER TABLE app.campaign_templates DROP COLUMN tier;
ALTER TABLE app.campaign_templates ADD CONSTRAINT campaign_templates_campaign_id_key UNIQUE (campaign_id);

-- No evidence paragraphs per contact.
ALTER TABLE app.campaign_targets DROP COLUMN anchor;
DROP TABLE app.campaign_anchors;

-- The importer is gone (PLAN R101): nothing refers to an organisation from elsewhere any more.
ALTER TABLE app.organisations DROP COLUMN external_ref;

-- Targets start in the queue for everyone: only the importer, now gone, added one already written to (as an admin).
DROP POLICY outreach_insert ON app.campaign_targets;
CREATE POLICY outreach_insert ON app.campaign_targets FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('admin', 'outreach'))
              AND status IN ('pending', 'ready', 'skip')
              AND sent_at IS NULL AND replied_at IS NULL AND meeting_at IS NULL);

-- The functions that named what went.

CREATE OR REPLACE FUNCTION private.contact_timeline() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF TG_OP = 'INSERT' THEN
      INSERT INTO app.contact_events (contact_id, kind, data)
      VALUES (NEW.id, 'created', jsonb_build_object('stage', NEW.stage));
      RETURN NULL;
    END IF;
    IF OLD.private_to IS NOT NULL AND NEW.private_to IS NULL THEN
      INSERT INTO app.contact_events (contact_id, kind) VALUES (NEW.id, 'shared');
    END IF;
    IF NEW.stage IS DISTINCT FROM OLD.stage THEN
      INSERT INTO app.contact_events (contact_id, kind, data)
      VALUES (NEW.id, 'stage_changed', jsonb_build_object('from', OLD.stage, 'to', NEW.stage));
    END IF;
    IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
      INSERT INTO app.contact_events (contact_id, kind, data)
      VALUES (NEW.id, 'owner_changed', jsonb_build_object('from', OLD.owner_id, 'to', NEW.owner_id));
    END IF;
    RETURN NULL;
  END
  $$;

-- Writing to someone moves them along, a reply or a meeting further, never back: in the five stages' words.
CREATE OR REPLACE FUNCTION private.target_timeline() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      INSERT INTO app.contact_events (contact_id, campaign_id, kind, data)
      VALUES (NEW.contact_id, NEW.campaign_id,
              CASE WHEN NEW.status = 'sent' THEN 'sent'::app.contact_event_kind ELSE 'status_changed' END,
              jsonb_strip_nulls(jsonb_build_object('from', OLD.status, 'to', NEW.status,
                                                   'templateVersion', NEW.template_version)));
      IF NEW.status IN ('replied', 'meeting') THEN
        UPDATE app.contacts c SET stage = 'engaged' WHERE c.id = NEW.contact_id AND c.stage IN ('to_contact', 'contacted');
      ELSIF NEW.status = 'sent' THEN
        UPDATE app.contacts c SET stage = 'contacted' WHERE c.id = NEW.contact_id AND c.stage = 'to_contact';
      END IF;
    END IF;
    RETURN NULL;
  END
  $$;

-- Someone erased is no longer written to; a target that went out stays.
CREATE OR REPLACE FUNCTION private.target_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF NEW.status IN ('ready', 'sent') AND (TG_OP = 'UPDATE' OR NEW.status = 'ready')
       AND (TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status)
       AND EXISTS (SELECT 1 FROM app.contacts c WHERE c.id = NEW.contact_id AND c.anonymised_at IS NOT NULL) THEN
      RAISE EXCEPTION 'contact erased' USING ERRCODE = 'check_violation', HINT = 'erased';
    END IF;
    -- Someone wrote to them: that stays.
    IF TG_OP = 'UPDATE' AND OLD.sent_at IS NOT NULL AND NEW.status IN ('pending', 'ready', 'skip') THEN
      RAISE EXCEPTION 'target % was written to already', OLD.id USING ERRCODE = 'check_violation', HINT = 'sent';
    END IF;
    IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
      CASE NEW.status
        WHEN 'sent' THEN NEW.sent_at := coalesce(NEW.sent_at, now());
        WHEN 'replied' THEN NEW.replied_at := coalesce(NEW.replied_at, now());
        WHEN 'meeting' THEN NEW.meeting_at := coalesce(NEW.meeting_at, now());
        ELSE NULL;
      END CASE;
    END IF;
    RETURN NEW;
  END
  $$;

CREATE OR REPLACE FUNCTION private.anonymise_contact(contact uuid) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  DECLARE
    subject app.contacts;
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    SELECT c.* INTO subject FROM app.contacts c WHERE c.id = contact FOR UPDATE;
    IF NOT FOUND OR subject.anonymised_at IS NOT NULL THEN
      RETURN false;
    END IF;
    UPDATE app.campaign_targets t SET notes = NULL, next_action = NULL, next_action_due = NULL
     WHERE t.contact_id = contact;
    UPDATE app.contacts c
       SET person_name = NULL, role = NULL, emails = '{}', phones = '{}', websites = '{}', owner_id = NULL,
           anonymised_at = now()
     WHERE c.id = contact;
    -- Last, so the events the update above just wrote are redacted too.
    PERFORM set_config('app.redact', 'on', true);
    UPDATE app.contact_events e SET body = NULL WHERE e.contact_id = contact;
    PERFORM set_config('app.redact', '', true);
    RETURN true;
  END
  $$;

CREATE OR REPLACE FUNCTION private.merge_private_contact(private_contact uuid, team_contact uuid) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  DECLARE
    mine app.contacts;
  BEGIN
    IF NOT private.staff_can('admin', 'outreach') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    SELECT c.* INTO mine FROM app.contacts c
     WHERE c.id = private_contact AND c.private_to = private.current_user_id() AND c.anonymised_at IS NULL
       FOR UPDATE;
    IF NOT FOUND THEN
      RETURN false;
    END IF;
    PERFORM 1 FROM app.contacts c
     WHERE c.id = team_contact AND c.private_to IS NULL AND c.anonymised_at IS NULL FOR UPDATE;
    IF NOT FOUND THEN
      RETURN false;
    END IF;
    -- The team contact keeps its details and takes the ones it lacks; the lists are joined, the team's first. It takes
    -- the private one's organisation only if that is the team's: a team contact is never at a private one.
    UPDATE app.contacts c
       SET person_name = coalesce(c.person_name, mine.person_name),
           role = coalesce(c.role, mine.role),
           organisation_id = coalesce(c.organisation_id, (SELECT o.id FROM app.organisations o
                                                           WHERE o.id = mine.organisation_id AND o.private_to IS NULL)),
           emails = (c.emails || mine.emails)[1:10],
           phones = (c.phones || mine.phones)[1:10],
           websites = (c.websites || mine.websites)[1:10]
     WHERE c.id = team_contact;
    PERFORM set_config('app.redact', 'on', true);
    UPDATE app.contact_events e
       SET contact_id = team_contact,
           private_to = CASE WHEN current_setting('app.share_history', true) = 'on' THEN NULL ELSE e.private_to END
     WHERE e.contact_id = private_contact;
    PERFORM set_config('app.redact', '', true);
    DELETE FROM app.contacts c WHERE c.id = private_contact;
    INSERT INTO app.contact_events (contact_id, kind, data)
    VALUES (team_contact, 'shared', jsonb_build_object('merged', true));
    RETURN true;
  END
  $$;

-- A rights request's contacts, by an exact email, phone or name, private ones too: now with the directory's
-- organisation's name, the listing's being gone. Its result changes, so it is made again, with its grant.
DROP FUNCTION private.rights_contacts(text);
CREATE FUNCTION private.rights_contacts(query text)
  RETURNS TABLE (id uuid, organisation text, person_name text, is_private boolean)
  LANGUAGE plpgsql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
  DECLARE
    wanted text := lower(btrim(query));
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN QUERY
      SELECT c.id, o.name, c.person_name, c.private_to IS NOT NULL
        FROM app.contacts c LEFT JOIN app.organisations o ON o.id = c.organisation_id
       WHERE c.anonymised_at IS NULL AND wanted <> ''
         AND (wanted = ANY (c.emails) OR btrim(query) = ANY (c.phones) OR lower(c.person_name) = wanted)
       ORDER BY o.name, c.person_name, c.id
       LIMIT 50;
  END
  $$;
REVOKE ALL ON FUNCTION private.rights_contacts(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.rights_contacts(text) TO pauseai_backoffice_app;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

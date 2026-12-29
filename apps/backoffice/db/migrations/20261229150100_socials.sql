-- migrate:up

-- Profiles on social networks (PLAN R123), a volunteer's as one more identity and a contact's as one more list: the
-- profile's address, which @backoffice/domain/socials writes the same way whatever was typed, and reads its network
-- from. Which networks there are is the app's to know, so a new one needs no migration; here it is a web address.
ALTER TABLE app.identities DROP CONSTRAINT identities_check;
ALTER TABLE app.identities ADD CONSTRAINT identities_check CHECK (
  CASE kind
    WHEN 'email' THEN value = lower(value) AND value ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    WHEN 'phone' THEN value ~ '^\+[1-9][0-9]{6,14}$'
    WHEN 'airtable' THEN value ~ '^rec[A-Za-z0-9]{14}$'
    WHEN 'discord' THEN value ~ '^[a-z0-9_.]{2,32}$' AND position('..' IN value) = 0
    WHEN 'social' THEN value ~ '^https?://[^/[:space:]]+\.[^[:space:]]+$' AND length(value) <= 300
    ELSE false
  END);

ALTER TABLE app.contacts ADD COLUMN socials text[] NOT NULL DEFAULT '{}';
COMMENT ON COLUMN app.contacts.socials IS 'personal data';
GRANT INSERT (socials), UPDATE (socials) ON app.contacts TO pauseai_backoffice_app;

-- The rules, the erasure and the merge of a contact's lists (migration simpler_contacts), with this one among them.
CREATE OR REPLACE FUNCTION private.contact_details_rules() RETURNS trigger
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
    NEW.socials := ARRAY(SELECT d.v FROM (SELECT DISTINCT ON (btrim(u.v)) btrim(u.v) AS v, u.n
                                            FROM unnest(NEW.socials) WITH ORDINALITY AS u (v, n)
                                           WHERE btrim(coalesce(u.v, '')) <> ''
                                           ORDER BY btrim(u.v), u.n) d ORDER BY d.n);
    IF cardinality(NEW.emails) > 10 OR cardinality(NEW.phones) > 10 OR cardinality(NEW.websites) > 10
       OR cardinality(NEW.socials) > 10 THEN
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
    FOREACH value IN ARRAY NEW.socials LOOP
      IF value !~ '^https?://[^/[:space:]]+\.[^[:space:]]+$' OR length(value) > 300 THEN
        RAISE EXCEPTION 'not a profile' USING ERRCODE = 'check_violation', HINT = 'socials';
      END IF;
    END LOOP;
    RETURN NEW;
  END
  $$;

DROP TRIGGER details ON app.contacts;
CREATE TRIGGER details BEFORE INSERT OR UPDATE OF emails, phones, websites, socials ON app.contacts
  FOR EACH ROW EXECUTE FUNCTION private.contact_details_rules();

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
       SET person_name = NULL, role = NULL, emails = '{}', phones = '{}', websites = '{}', socials = '{}',
           owner_id = NULL, anonymised_at = now()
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
           websites = (c.websites || mine.websites)[1:10],
           socials = (c.socials || mine.socials)[1:10]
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

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

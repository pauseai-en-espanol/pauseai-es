-- migrate:up

-- Emails to members (ADR-0007; member emails spec, step E1). An admin writes one email, chooses who gets it, and
-- presses send; the list is frozen then, by one function that leaves out whoever may not get it; delivery claims a
-- few at a time within a daily budget and closes what it sent, at most once; whoever gets one can say no to email
-- from a link at its end. Admins alone see the emails and their recipients (D27); the onboarding team sees, in a
-- person's history, that one went to them. Nothing here sends anything: the API and its job do, through these
-- functions only.

CREATE TYPE app.mailing_status AS ENUM ('draft', 'sending', 'stopped', 'sent');
CREATE TYPE app.mailing_recipient_status AS ENUM ('queued', 'sending', 'sent', 'failed', 'skipped', 'unconfirmed');

-- One email, from its draft to its last recipient. Plain text: a subject without placeholders, a body whose only
-- placeholder is {nombre}, and optionally how it reads for someone without a name, as Mensajes (PLAN R76): without
-- that version, {nombre} is taken out.
CREATE TABLE app.mailings (
  id             uuid PRIMARY KEY DEFAULT uuidv7(),
  subject        text NOT NULL
                 CHECK (btrim(subject) <> '' AND length(subject) <= 150 AND subject !~ '[{}[:cntrl:]]'),
  body           text NOT NULL CHECK (btrim(body) <> '' AND length(body) <= 20000),
  body_nameless  text CHECK (btrim(body_nameless) <> '' AND length(body_nameless) <= 20000),
  -- An address someone reads; null: the one in Ajustes.
  reply_to       text CHECK (reply_to = lower(reply_to) AND length(reply_to) <= 254
                             AND reply_to ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  -- The filter the admin chose (spec §4), kept as the record of who was meant.
  criteria       jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(criteria) = 'object'),
  status         app.mailing_status NOT NULL DEFAULT 'draft',
  created_by     uuid,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_by     uuid,
  updated_at     timestamptz NOT NULL DEFAULT now(),
  -- The press: set by private.queue_mailing, never written.
  sent_by        uuid,
  sent_at        timestamptz,
  -- "Detener"; no one when the rules stopped it, its sender no longer an active admin.
  stopped_by     uuid,
  stopped_at     timestamptz,
  CONSTRAINT mailings_placeholders_check CHECK (
    regexp_replace(body || E'\n' || coalesce(body_nameless, ''), '\{nombre\}', '', 'g') !~ '[{}]'),
  CONSTRAINT mailings_nameless_check CHECK (
    CASE WHEN strpos(body, '{nombre}') > 0
         THEN body_nameless IS NULL OR strpos(body_nameless, '{nombre}') = 0
         ELSE body_nameless IS NULL END),
  CONSTRAINT mailings_sent_check CHECK ((status = 'draft') = (sent_at IS NULL) AND (sent_at IS NULL) = (sent_by IS NULL)),
  CONSTRAINT mailings_stopped_check CHECK ((status = 'stopped') = (stopped_at IS NOT NULL)
                                           AND (stopped_by IS NULL OR stopped_at IS NOT NULL))
);
COMMENT ON COLUMN app.mailings.reply_to IS 'personal data';
CREATE INDEX mailings_created_idx ON app.mailings (created_at DESC, id DESC);

-- One row per person an email was meant for, written at the press. It names the person and the email identity it
-- goes to, never a copy of the address: an address removed before its turn is skipped. Delivery's state: queued, then
-- sending (claimed and handed to the mail server), then sent, failed, or unconfirmed when nobody closed it; skipped,
-- with its reason, when the person may no longer get it by their turn.
CREATE TABLE app.mailing_recipients (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  mailing_id   uuid NOT NULL REFERENCES app.mailings (id),
  person_id    uuid NOT NULL REFERENCES app.people (id),
  identity_id  uuid REFERENCES app.identities (id) ON DELETE SET NULL,
  status       app.mailing_recipient_status NOT NULL DEFAULT 'queued',
  reason       text CHECK (reason IN ('erased', 'left', 'discarded', 'refused', 'no_email')),
  -- The SMTP code of a failure ("550", "ETIMEDOUT"), never its message, which quotes the address.
  failure      text CHECK (failure ~ '^[A-Za-z0-9 ._-]{1,40}$'),
  tries        smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 3),
  -- When it was last handed over: what the daily budget counts.
  claimed_at   timestamptz,
  sent_at      timestamptz,
  -- The unsubscribe token's SHA-256, set when claimed; the token itself is only in the email.
  token_hash   text UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (mailing_id, person_id),
  CONSTRAINT mailing_recipients_skipped_check CHECK ((status = 'skipped') = (reason IS NOT NULL)),
  CONSTRAINT mailing_recipients_sent_check CHECK ((status = 'sent') = (sent_at IS NOT NULL))
);
CREATE INDEX mailing_recipients_queue_idx ON app.mailing_recipients (mailing_id, id) WHERE status = 'queued';
CREATE INDEX mailing_recipients_claimed_idx ON app.mailing_recipients (claimed_at) WHERE claimed_at IS NOT NULL;
CREATE INDEX mailing_recipients_person_idx ON app.mailing_recipients (person_id);
CREATE INDEX mailing_recipients_identity_idx ON app.mailing_recipients (identity_id);

-- A draft changes; an email that went out doesn't. Through the staff app, its state moves only from sending to
-- stopped ("Detener"); the functions below, which run as the owner, move it otherwise. Whoever stops it, and when, is
-- stamped here: no one when the rules stop it.
CREATE FUNCTION private.mailing_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  DECLARE
    by_owner boolean := (SELECT c.relowner FROM pg_catalog.pg_class c WHERE c.oid = TG_RELID)
                        = (SELECT r.oid FROM pg_catalog.pg_roles r WHERE r.rolname = current_user);
  BEGIN
    IF OLD.status <> 'draft'
       AND (NEW.subject, NEW.body, NEW.body_nameless, NEW.reply_to, NEW.criteria)
           IS DISTINCT FROM (OLD.subject, OLD.body, OLD.body_nameless, OLD.reply_to, OLD.criteria) THEN
      RAISE EXCEPTION 'an email that went out doesn''t change' USING ERRCODE = 'restrict_violation';
    END IF;
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF NOT by_owner AND NOT (OLD.status = 'sending' AND NEW.status = 'stopped') THEN
        RAISE EXCEPTION 'an email goes from sending to stopped, nothing else, here' USING ERRCODE = 'restrict_violation';
      END IF;
      IF NEW.status = 'stopped' THEN
        NEW.stopped_at := now();
        NEW.stopped_by := private.current_user_id();
      END IF;
    END IF;
    RETURN NEW;
  END
  $$;

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.mailings
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');
CREATE TRIGGER rules BEFORE UPDATE ON app.mailings
  FOR EACH ROW EXECUTE FUNCTION private.mailing_rules();
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.mailings
  FOR EACH ROW EXECUTE FUNCTION private.audit();

CREATE TRIGGER stamp BEFORE INSERT ON app.mailing_recipients
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.mailing_recipients
  FOR EACH ROW EXECUTE FUNCTION private.audit();

-- Admins alone (D27): they write, read and delete drafts, and stop what is sending. Nobody writes recipients: the
-- functions do.
ALTER TABLE app.mailings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (subject, body, body_nameless, reply_to, criteria),
  UPDATE (subject, body, body_nameless, reply_to, criteria, status), DELETE
  ON app.mailings TO pauseai_backoffice_app;
CREATE POLICY admin_read ON app.mailings FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin')));
CREATE POLICY admin_insert ON app.mailings FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('admin')));
CREATE POLICY admin_update ON app.mailings FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin')))
  WITH CHECK ((SELECT private.staff_can('admin')));
CREATE POLICY admin_delete_draft ON app.mailings FOR DELETE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin')) AND status = 'draft');

ALTER TABLE app.mailing_recipients ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON app.mailing_recipients TO pauseai_backoffice_app;
CREATE POLICY admin_read ON app.mailing_recipients FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin')));

-- Who may get an email, and at which address (spec §4), for the preview, the press and each turn alike. For each of
-- the people given: the identity it would go to, or why not, in this order: erased, merged (a tombstone: never stored,
-- the callers pass survivors), left (Baja), discarded, refused (their latest answer to email, in them or any record
-- merged into them, is no), no_email. And whether that latest answer is a no, whatever else. The address: a verified
-- email before the rest, then the oldest. Invoker: through the staff app it sees what the admin sees.
CREATE FUNCTION private.mailing_audience(people uuid[])
  RETURNS TABLE (person_id uuid, identity_id uuid, left_out text, refused boolean)
  LANGUAGE sql STABLE
  SET search_path = ''
  AS $$
    WITH RECURSIVE asked AS (
      SELECT DISTINCT a.id FROM unnest(mailing_audience.people) AS a (id) WHERE a.id IS NOT NULL),
    chain (root, id) AS (
      SELECT a.id, a.id FROM asked a
      UNION
      SELECT c.root, p.id FROM chain c JOIN app.people p ON p.merged_into = c.id),
    answer AS (
      SELECT DISTINCT ON (c.root) c.root, k.granted
        FROM chain c JOIN app.consents k ON k.person_id = c.id AND k.kind = 'email'
       ORDER BY c.root, k.given_at DESC, k.created_at DESC, k.id DESC),
    address AS (
      SELECT DISTINCT ON (i.person_id) i.person_id, i.id
        FROM app.identities i JOIN asked a ON a.id = i.person_id
       WHERE i.kind = 'email'
       ORDER BY i.person_id, i.verified DESC, i.created_at, i.id)
    SELECT p.id, CASE WHEN v.left_out IS NULL THEN ad.id END, v.left_out, coalesce(NOT an.granted, false)
      FROM asked a
      JOIN app.people p ON p.id = a.id
      LEFT JOIN answer an ON an.root = p.id
      LEFT JOIN address ad ON ad.person_id = p.id
      CROSS JOIN LATERAL (
        SELECT CASE
                 WHEN p.anonymised_at IS NOT NULL THEN 'erased'
                 WHEN p.merged_into IS NOT NULL THEN 'merged'
                 WHEN p.stage = 'left' THEN 'left'
                 WHEN p.stage = 'discarded' THEN 'discarded'
                 WHEN an.granted IS FALSE THEN 'refused'
                 WHEN ad.id IS NULL THEN 'no_email'
               END AS left_out) v
  $$;

-- The press (spec §6): an active admin, through the staff app, sends a draft to the people the API found with the
-- criteria. Whoever the audience leaves out isn't queued, whatever was passed; nobody at all is refused. One row per
-- recipient, the email sending, its sender and time stamped. Returns how many it went to.
CREATE FUNCTION private.queue_mailing(mailing uuid, people uuid[]) RETURNS integer
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  DECLARE
    draft app.mailings;
    queued integer;
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF cardinality(queue_mailing.people) > 5000 THEN
      RAISE EXCEPTION 'an email goes to 5,000 people at most' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    SELECT m.* INTO draft FROM app.mailings m WHERE m.id = queue_mailing.mailing FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'no such email' USING ERRCODE = 'no_data_found';
    END IF;
    IF draft.status <> 'draft' THEN
      RAISE EXCEPTION 'email % went out already', draft.id USING ERRCODE = 'object_not_in_prerequisite_state';
    END IF;
    INSERT INTO app.mailing_recipients (mailing_id, person_id, identity_id)
    SELECT draft.id, a.person_id, a.identity_id
      FROM private.mailing_audience(queue_mailing.people) a
     WHERE a.left_out IS NULL;
    GET DIAGNOSTICS queued = ROW_COUNT;
    IF queued = 0 THEN
      RAISE EXCEPTION 'nobody would get email %', draft.id USING ERRCODE = 'cardinality_violation';
    END IF;
    UPDATE app.mailings m SET status = 'sending', sent_by = private.current_user_id(), sent_at = now()
     WHERE m.id = draft.id;
    RETURN queued;
  END
  $$;

-- An email whose rows are all closed (none queued or being sent) is sent, unless it was stopped. Internal.
CREATE FUNCTION private.finish_mailings() RETURNS void
  LANGUAGE sql
  SET search_path = ''
  AS $$
    UPDATE app.mailings m SET status = 'sent'
     WHERE m.status = 'sending'
       AND NOT EXISTS (SELECT 1 FROM app.mailing_recipients q
                        WHERE q.mailing_id = m.id AND q.status IN ('queued', 'sending'))
  $$;

-- Delivery's first half (spec §6), for the API and its job, outside any actor: the next rows to send, as many as the
-- tokens' hashes given and the budget allows (rows handed over in the last 24 hours against daily_limit), oldest email
-- first. Before that, a row handed over an hour ago and never closed becomes unconfirmed (never sent again), and an
-- email whose sender is no longer an active admin stops. A row whose person, followed through merges, may no longer
-- get it, or whose address is gone or no longer theirs, is skipped with the reason and costs nothing. Each claimed row
-- is being sent, with its token's hash, and comes back with its address, the name to greet and the email itself.
CREATE FUNCTION private.mailing_claim(token_hashes text[], daily_limit integer)
  RETURNS TABLE (recipient_id uuid, token_hash text, address text, name text, subject text, body text,
                 body_nameless text, reply_to text)
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  DECLARE
    room integer;
    taken integer := 0;
    pick record;
    who uuid;
    verdict record;
  BEGIN
    IF private.current_channel() IS NOT NULL THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF daily_limit IS NULL OR daily_limit NOT BETWEEN 1 AND 10000 OR token_hashes IS NULL
       OR cardinality(token_hashes) > 500 OR array_position(token_hashes, NULL) IS NOT NULL
       OR EXISTS (SELECT 1 FROM unnest(token_hashes) t WHERE t !~ '^[0-9a-f]{64}$') THEN
      RAISE EXCEPTION 'up to 500 tokens'' hashes and a daily limit of 1 to 10,000'
        USING ERRCODE = 'invalid_parameter_value';
    END IF;
    -- One claim at a time, so two never spend the same budget.
    PERFORM pg_advisory_xact_lock(hashtext('app.mailing_claim'));

    UPDATE app.mailing_recipients q SET status = 'unconfirmed'
     WHERE q.status = 'sending' AND q.claimed_at < now() - interval '1 hour';
    UPDATE app.mailings m SET status = 'stopped'
     WHERE m.status = 'sending'
       AND NOT EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                        WHERE s.user_id = m.sent_by AND s.active AND r.role = 'admin');

    room := least(cardinality(token_hashes),
                  daily_limit - (SELECT count(*)::integer FROM app.mailing_recipients q
                                  WHERE q.claimed_at > now() - interval '24 hours'));
    FOR pick IN
      SELECT q.id, q.person_id, q.identity_id, m.subject, m.body, m.body_nameless, m.reply_to
        FROM app.mailing_recipients q JOIN app.mailings m ON m.id = q.mailing_id
       WHERE q.status = 'queued' AND m.status = 'sending'
       ORDER BY m.sent_at, m.id, q.id
         FOR UPDATE OF q SKIP LOCKED
    LOOP
      EXIT WHEN taken >= room;
      who := private.survivor(pick.person_id);
      SELECT a.* INTO verdict FROM private.mailing_audience(ARRAY[who]) a;
      IF NOT FOUND THEN
        UPDATE app.mailing_recipients q SET status = 'skipped', reason = 'erased' WHERE q.id = pick.id;
        CONTINUE;
      END IF;
      IF verdict.left_out IS NOT NULL THEN
        UPDATE app.mailing_recipients q SET status = 'skipped', reason = verdict.left_out WHERE q.id = pick.id;
        CONTINUE;
      END IF;
      IF pick.identity_id IS NULL OR NOT EXISTS (
           SELECT 1 FROM app.identities i WHERE i.id = pick.identity_id AND i.person_id = who AND i.kind = 'email') THEN
        UPDATE app.mailing_recipients q SET status = 'skipped', reason = 'no_email' WHERE q.id = pick.id;
        CONTINUE;
      END IF;
      taken := taken + 1;
      UPDATE app.mailing_recipients q
         SET status = 'sending', claimed_at = now(), tries = q.tries + 1, token_hash = token_hashes[taken]
       WHERE q.id = pick.id;
      RETURN QUERY
        SELECT pick.id, token_hashes[taken], i.value, coalesce(p.preferred_name, p.full_name),
               pick.subject, pick.body, pick.body_nameless, pick.reply_to
          FROM app.identities i, app.people p
         WHERE i.id = pick.identity_id AND p.id = who;
    END LOOP;
    PERFORM private.finish_mailings();
  END
  $$;

-- Delivery's second half, outside any actor: how a row being sent went. Sent: the time, and the person's history says
-- so (the survivor's, with the email's subject). Failed: for good (the mail server refused it), with its code. Retry:
-- back in the queue, unless it has had its 3 tries. False when the row wasn't being sent.
CREATE FUNCTION private.mailing_done(recipient uuid, outcome text, failure text DEFAULT NULL) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  DECLARE
    target record;
  BEGIN
    IF private.current_channel() IS NOT NULL THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF outcome IS NULL OR outcome NOT IN ('sent', 'failed', 'retry') THEN
      RAISE EXCEPTION 'an outcome is sent, failed or retry' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    SELECT q.id, q.person_id, q.mailing_id, q.status, q.tries, m.subject INTO target
      FROM app.mailing_recipients q JOIN app.mailings m ON m.id = q.mailing_id
     WHERE q.id = mailing_done.recipient
       FOR UPDATE OF q;
    IF NOT FOUND OR target.status <> 'sending' THEN
      RETURN false;
    END IF;
    IF outcome = 'sent' THEN
      UPDATE app.mailing_recipients q SET status = 'sent', sent_at = now(), failure = NULL WHERE q.id = target.id;
      INSERT INTO app.person_events (person_id, kind, data)
      VALUES (private.survivor(target.person_id), 'emailed',
              jsonb_build_object('mailing', target.mailing_id, 'subject', target.subject));
    ELSE
      UPDATE app.mailing_recipients q
         SET status = CASE WHEN outcome = 'retry' AND target.tries < 3 THEN 'queued' ELSE 'failed' END::app.mailing_recipient_status,
             failure = mailing_done.failure
       WHERE q.id = target.id;
    END IF;
    PERFORM private.finish_mailings();
    RETURN true;
  END
  $$;

-- The link at the end of an email (spec §7), for the public role alone: the row its token was given to, its person
-- followed through merges, says no to email from now on, unless they were erased or already said no. True when the
-- token was one; the forms app answers the same either way.
CREATE FUNCTION private.unsubscribe(token_hash text) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  DECLARE
    who uuid;
  BEGIN
    IF unsubscribe.token_hash IS NULL OR unsubscribe.token_hash !~ '^[0-9a-f]{64}$' THEN
      RETURN false;
    END IF;
    SELECT q.person_id INTO who FROM app.mailing_recipients q WHERE q.token_hash = unsubscribe.token_hash;
    IF NOT FOUND THEN
      RETURN false;
    END IF;
    who := private.survivor(who);
    IF EXISTS (SELECT 1 FROM app.people p WHERE p.id = who AND p.anonymised_at IS NULL)
       AND NOT (SELECT a.refused FROM private.mailing_audience(ARRAY[who]) a) THEN
      INSERT INTO app.consents (person_id, kind, granted, wording_version, source)
      VALUES (who, 'email', false, 'baja', 'unsubscribe');
    END IF;
    RETURN true;
  END
  $$;

REVOKE ALL ON FUNCTION private.mailing_audience(uuid[]), private.queue_mailing(uuid, uuid[]),
  private.finish_mailings(), private.mailing_claim(text[], integer), private.mailing_done(uuid, text, text),
  private.unsubscribe(text), private.mailing_rules() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.mailing_audience(uuid[]), private.queue_mailing(uuid, uuid[]),
  private.mailing_claim(text[], integer), private.mailing_done(uuid, text, text)
  TO pauseai_backoffice_app;
GRANT EXECUTE ON FUNCTION private.unsubscribe(text) TO pauseai_backoffice_public;

-- A person's answer to email, recorded by staff at their request (spec §7): admins and onboarding, email alone, from
-- the staff app. The census's answers and the link's come through their own functions.
GRANT INSERT (person_id, kind, granted, wording_version, source) ON app.consents TO pauseai_backoffice_app;
CREATE POLICY onboarding_email_answer ON app.consents FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('admin', 'onboarding'))
              AND kind = 'email' AND source = 'manual' AND wording_version = 'staff');

-- Who the emails come from and where replies go, set by admins in Ajustes (spec §5).
ALTER TABLE app.settings
  ADD COLUMN mailing_from_name text
    CHECK (btrim(mailing_from_name) <> '' AND length(mailing_from_name) <= 80 AND mailing_from_name !~ '[[:cntrl:]]'),
  ADD COLUMN mailing_reply_to text
    CHECK (mailing_reply_to = lower(mailing_reply_to) AND length(mailing_reply_to) <= 254
           AND mailing_reply_to ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$');
COMMENT ON COLUMN app.settings.mailing_reply_to IS 'personal data';
GRANT UPDATE (mailing_from_name, mailing_reply_to) ON app.settings TO pauseai_backoffice_app;

-- Erasure also forgets which emails went to them (personal data spec §8b): their rows go before their identities.
CREATE OR REPLACE FUNCTION private.anonymise_person(person uuid) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  DECLARE
    subject app.people;
    chain uuid[];
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    SELECT p.* INTO subject FROM app.people p WHERE p.id = private.survivor(anonymise_person.person) FOR UPDATE;
    IF NOT FOUND OR subject.anonymised_at IS NOT NULL THEN
      RETURN false;
    END IF;
    -- The person and every duplicate merged into them, at any depth.
    WITH RECURSIVE merged (id) AS (
      SELECT subject.id
      UNION
      SELECT p.id FROM app.people p JOIN merged m ON p.merged_into = m.id)
    SELECT array_agg(m.id) INTO chain FROM merged m;
    PERFORM 1 FROM app.people p WHERE p.id = ANY (chain) FOR UPDATE;

    UPDATE app.community_presence c SET chat = NULL WHERE c.person_id = ANY (chain);
    DELETE FROM app.mailing_recipients q WHERE q.person_id = ANY (chain);
    DELETE FROM app.identities i WHERE i.person_id = ANY (chain);
    DELETE FROM app.person_options o WHERE o.person_id = ANY (chain);
    DELETE FROM app.census_links l WHERE l.person_id = ANY (chain);
    -- The account stays (it is someone's sign-in), but no longer names who they were.
    UPDATE app.staff s SET person_id = NULL WHERE s.person_id = ANY (chain);
    -- Their own records forget the payload, and keep only a hash of their external id (above).
    UPDATE app.intake_records r
       SET payload = '{}', conflicts = '{}', candidates = '{}',
           external_id = CASE WHEN r.external_id LIKE 'erased:%' THEN r.external_id
                              ELSE private.erased_ref(r.source, r.external_id) END
     WHERE r.person_id = ANY (chain);
    -- Someone else's arrival that only named them as a possible duplicate just stops naming them.
    UPDATE app.intake_records r
       SET candidates = ARRAY(SELECT c FROM unnest(r.candidates) AS c WHERE c <> ALL (chain))
     WHERE r.candidates && chain AND (r.person_id IS NULL OR NOT (r.person_id = ANY (chain)));
    UPDATE app.people p
       SET full_name = 'Persona anonimizada', preferred_name = NULL, province = NULL, town = NULL,
           country = NULL, origin_country = NULL, origin_province = NULL, languages = '{}',
           pronouns = NULL, availability = NULL, how_heard = NULL, next_action = NULL, next_action_due = NULL,
           skills_other = NULL, interests_other = NULL, summary = NULL, owner_id = NULL, anonymised_at = now()
     WHERE p.id = ANY (chain) AND p.anonymised_at IS NULL;
    -- Last, so the events the update above just wrote are redacted too.
    PERFORM set_config('app.redact', 'on', true);
    UPDATE app.person_events e SET body = NULL, data = '{}' WHERE e.person_id = ANY (chain);
    PERFORM set_config('app.redact', '', true);
    RETURN true;
  END
  $$;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

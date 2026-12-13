-- migrate:up

-- Who an email to members comes from is who pressed send (PLAN R103; Dani, 2026-12-13: "no quiero que me
-- impersonen"): "Ana Ejemplo vía PauseAI España", the association's name from the deployment, never a name in Ajustes
-- that any admin could set to someone else's. The claim hands over, as `from_name`, the display name of the admin who
-- pressed send; the API adds the association's. Same result, so the function is replaced in place, its grant kept.
CREATE OR REPLACE FUNCTION private.mailing_claim(token_hashes text[], daily_limit integer)
  RETURNS TABLE (recipient_id uuid, token_hash text, address text, name text, subject text, body text,
                 body_nameless text, reply_to text, from_name text)
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  DECLARE
    room integer;
    taken integer := 0;
    pick record;
    who uuid;
    verdict record;
    sender record;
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

    SELECT st.mailing_reply_to AS reply_to INTO sender FROM app.settings st;

    room := least(cardinality(token_hashes),
                  daily_limit - (SELECT count(*)::integer FROM app.mailing_recipients q
                                  WHERE q.claimed_at > now() - interval '24 hours'));
    FOR pick IN
      SELECT q.id, q.person_id, q.identity_id, m.subject, m.body, m.body_nameless, m.reply_to,
             s.display_name AS sent_by_name
        FROM app.mailing_recipients q JOIN app.mailings m ON m.id = q.mailing_id
        LEFT JOIN app.staff s ON s.user_id = m.sent_by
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
               pick.subject, pick.body, pick.body_nameless, coalesce(pick.reply_to, sender.reply_to),
               pick.sent_by_name
          FROM app.identities i, app.people p
         WHERE i.id = pick.identity_id AND p.id = who;
    END LOOP;
    PERFORM private.finish_mailings();
  END
  $$;

-- Ajustes' sender's name is no longer read; it goes in a later migration, once no running version reads it.
COMMENT ON COLUMN app.settings.mailing_from_name IS 'unused since PLAN R103: emails come from who pressed send';

-- And nobody changes someone else's display name, an admin neither: it is how their emails and their history name
-- them. Each person changes their own; the database's own work (no actor) is untouched.
CREATE FUNCTION private.own_display_name() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF NEW.display_name IS DISTINCT FROM OLD.display_name AND private.current_user_id() IS NOT NULL
       AND private.current_user_id() IS DISTINCT FROM NEW.user_id THEN
      RAISE EXCEPTION 'only its own person changes a display name'
        USING ERRCODE = 'insufficient_privilege', HINT = 'ownName';
    END IF;
    RETURN NEW;
  END
  $$;
REVOKE ALL ON FUNCTION private.own_display_name() FROM PUBLIC;
CREATE TRIGGER own_display_name BEFORE UPDATE OF display_name ON app.staff
  FOR EACH ROW EXECUTE FUNCTION private.own_display_name();

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

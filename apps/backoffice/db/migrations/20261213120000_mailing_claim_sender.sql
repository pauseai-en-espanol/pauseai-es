-- migrate:up

-- Delivery runs outside any actor (member emails spec §6), so it can't read Ajustes, which only staff see: the claim
-- hands over, with each email, who it comes from (the display name in Ajustes, or none: the product's) and where
-- replies go (the email's own, else Ajustes'). Its result gains a column, which CREATE OR REPLACE can't change: the
-- function is made again, with the same rules and grant. Nothing calls it yet (delivery is step E3).
DROP FUNCTION private.mailing_claim(text[], integer);

CREATE FUNCTION private.mailing_claim(token_hashes text[], daily_limit integer)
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

    SELECT st.mailing_from_name AS from_name, st.mailing_reply_to AS reply_to INTO sender
      FROM app.settings st;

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
               pick.subject, pick.body, pick.body_nameless, coalesce(pick.reply_to, sender.reply_to),
               sender.from_name
          FROM app.identities i, app.people p
         WHERE i.id = pick.identity_id AND p.id = who;
    END LOOP;
    PERFORM private.finish_mailings();
  END
  $$;

REVOKE ALL ON FUNCTION private.mailing_claim(text[], integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.mailing_claim(text[], integer) TO pauseai_backoffice_app;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

-- migrate:up

-- A writing assistant for the site's pages (ADR-0008): a staff member's own AI assistant reads the pages and saves
-- drafts of them through the API's MCP endpoint, with a personal key, as that person. It is a third way in beside the
-- staff app and the bot, so it is a channel of its own, closed by default as the bot's: `assistant`, which no policy
-- admits unless it names private.assistant_can on purpose. It never publishes, moves or withdraws a page, nor touches
-- the menu, the notices, a byline or anyone's data.

-- The channel a request came through: 'web' (the staff app), 'bot' (the Telegram bot, ADR-0004) or 'assistant'
-- (ADR-0008). Anything else, unset included, is no channel, which no policy admits.
CREATE OR REPLACE FUNCTION private.current_channel() RETURNS text
  LANGUAGE sql STABLE PARALLEL SAFE
  SET search_path = ''
  AS $$
    SELECT CASE current_setting('app.channel', true)
             WHEN 'web' THEN 'web' WHEN 'bot' THEN 'bot' WHEN 'assistant' THEN 'assistant' END
  $$;

-- True only through the assistant, at aal 2, for an active staff member who holds one of the roles: staff_can's and
-- bot_can's counterpart. SECURITY DEFINER as they are, so policies on the staff tables don't recurse.
CREATE FUNCTION private.assistant_can(VARIADIC roles app.staff_role[]) RETURNS boolean
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT private.current_channel() IS NOT DISTINCT FROM 'assistant'
       AND private.current_aal() = 2
       AND EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.user_id = private.current_user_id() AND s.active AND r.role = ANY (roles))
  $$;
REVOKE ALL ON FUNCTION private.assistant_can(app.staff_role[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.assistant_can(app.staff_role[]) TO pauseai_backoffice_app;

ALTER TABLE app.audit_log
  DROP CONSTRAINT audit_log_channel_check,
  ADD CONSTRAINT audit_log_channel_check CHECK (channel IN ('web', 'bot', 'assistant'));

-- Which way each version came, so the versions of a page say which ones an assistant wrote. Every version until now
-- was saved through the staff app; stamped from here on, never written by the caller.
ALTER TABLE app.content_revisions ADD COLUMN channel text DEFAULT 'web' CHECK (channel IN ('web', 'assistant'));
ALTER TABLE app.content_revisions ALTER COLUMN channel DROP DEFAULT;
CREATE TRIGGER stamp_channel BEFORE INSERT ON app.content_revisions
  FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();

-- What the assistant may do: read the pages (never the articles, which carry bylines), their versions and what the
-- site shows of them; add a page; and save a version of one, unsigned. The redirects only so a new page never takes
-- an address that redirects (private.content_item_rules looks for them as the caller).
CREATE POLICY assistant_read ON app.content_items FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')) AND kind = 'page');
CREATE POLICY assistant_insert ON app.content_items FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.assistant_can('redaccion', 'publicacion')) AND kind = 'page');
CREATE POLICY assistant_read ON app.content_revisions FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion'))
         AND EXISTS (SELECT 1 FROM app.content_items i WHERE i.id = item_id));
CREATE POLICY assistant_insert ON app.content_revisions FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.assistant_can('redaccion', 'publicacion')) AND byline IS NULL
              AND EXISTS (SELECT 1 FROM app.content_items i WHERE i.id = item_id));
CREATE POLICY assistant_read ON app.content_publications FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion'))
         AND EXISTS (SELECT 1 FROM app.content_items i WHERE i.id = item_id));
CREATE POLICY assistant_read ON app.redirects FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')));

-- A staff member's keys for their assistant: credentials, in `auth`, for Better Auth's role alone, as the Telegram
-- links. Each is 256 random bits kept only as its SHA-256 (hex), and lasts at most 90 days. Revoking one deletes it.
CREATE TABLE auth.assistant_keys (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id       uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  key_hash      text NOT NULL UNIQUE CHECK (key_hash ~ '^[0-9a-f]{64}$'),
  -- What its person calls it, to tell it apart: "Claude Code, portátil".
  name          text NOT NULL CHECK (btrim(name) <> '' AND length(name) <= 60),
  created_at    timestamptz NOT NULL DEFAULT now(),
  expires_at    timestamptz NOT NULL,
  last_used_at  timestamptz,
  CHECK (expires_at > created_at AND expires_at <= created_at + interval '90 days')
);
COMMENT ON COLUMN auth.assistant_keys.name IS 'personal data';
CREATE INDEX assistant_keys_user_id_idx ON auth.assistant_keys (user_id);
GRANT SELECT, INSERT, DELETE, UPDATE (last_used_at) ON auth.assistant_keys TO pauseai_backoffice_auth;

-- A key is only for active staff who write or publish the pages, with their second factor. The rows are locked, so a
-- role taken away at the same moment waits for the key, then revokes it. SECURITY DEFINER: Better Auth's role, which
-- writes the keys, doesn't see the staff tables (as private.telegram_needs_onboarding).
CREATE FUNCTION private.assistant_key_rules() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  BEGIN
    PERFORM 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
     WHERE s.user_id = NEW.user_id AND s.active AND r.role IN ('redaccion', 'publicacion')
       FOR SHARE OF s, r;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'an assistant''s key is for who writes the site''s pages'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
    PERFORM 1 FROM auth.users u WHERE u.id = NEW.user_id AND u.two_factor_enabled FOR SHARE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'an assistant''s key needs its account''s second factor'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN NEW;
  END
  $$;
REVOKE ALL ON FUNCTION private.assistant_key_rules() FROM PUBLIC;
CREATE TRIGGER rules BEFORE INSERT ON auth.assistant_keys
  FOR EACH ROW EXECUTE FUNCTION private.assistant_key_rules();

-- Losing both roles, or being deactivated, revokes every key, whoever does it. The policies already refuse them (the
-- role is checked at every request); this leaves no credential behind to work again if the role came back. SECURITY
-- DEFINER: the app role, through which admins do both, doesn't reach `auth` (as private.unlink_telegram).
CREATE FUNCTION private.revoke_assistant_keys() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.user_id = OLD.user_id AND s.active AND r.role IN ('redaccion', 'publicacion')) THEN
      DELETE FROM auth.assistant_keys k WHERE k.user_id = OLD.user_id;
    END IF;
    RETURN NULL;
  END
  $$;
REVOKE ALL ON FUNCTION private.revoke_assistant_keys() FROM PUBLIC;
CREATE TRIGGER revokes_assistant_keys AFTER DELETE OR UPDATE ON app.staff_roles
  FOR EACH ROW WHEN (OLD.role IN ('redaccion', 'publicacion')) EXECUTE FUNCTION private.revoke_assistant_keys();
CREATE TRIGGER revokes_assistant_keys AFTER UPDATE OF active ON app.staff
  FOR EACH ROW WHEN (OLD.active AND NOT NEW.active) EXECUTE FUNCTION private.revoke_assistant_keys();

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

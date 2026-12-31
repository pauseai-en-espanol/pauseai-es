-- migrate:up

-- The writing assistant drafts the home page and the menu with the footer too (ADR-0008, amended 2026-12-31), in its
-- person's name: it reads their versions and which one the site shows, and adds others. It publishes none, and what the
-- home page's feeds are stays closed to it, as the notices do.
CREATE POLICY assistant_read ON app.site_home_revisions FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')));
CREATE POLICY assistant_insert ON app.site_home_revisions FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.assistant_can('redaccion', 'publicacion')));
CREATE POLICY assistant_read ON app.site_home_publication FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')));
CREATE POLICY assistant_read ON app.site_navigation_revisions FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')));
CREATE POLICY assistant_insert ON app.site_navigation_revisions FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.assistant_can('redaccion', 'publicacion')));
CREATE POLICY assistant_read ON app.site_navigation_publication FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')));

-- Which way each version came, so the staff app says which ones an assistant wrote, as with the pages'. None until now
-- did; stamped from here on, never written by the caller.
ALTER TABLE app.site_home_revisions ADD COLUMN channel text DEFAULT 'web' CHECK (channel IN ('web', 'assistant'));
ALTER TABLE app.site_home_revisions ALTER COLUMN channel DROP DEFAULT;
CREATE TRIGGER stamp_channel BEFORE INSERT ON app.site_home_revisions
  FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();
ALTER TABLE app.site_navigation_revisions
  ADD COLUMN channel text DEFAULT 'web' CHECK (channel IN ('web', 'assistant'));
ALTER TABLE app.site_navigation_revisions ALTER COLUMN channel DROP DEFAULT;
CREATE TRIGGER stamp_channel BEFORE INSERT ON app.site_navigation_revisions
  FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

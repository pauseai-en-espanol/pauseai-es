-- migrate:up

-- The writing assistant adds pictures to the library too (ADR-0008, amended 2026-12-28), in its person's name: a draft
-- of its own then has them. It changes nothing of one that is there, and deletes none; and nobody outside the team sees
-- one until a person publishes a page with it.
CREATE POLICY assistant_insert ON app.content_images FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.assistant_can('redaccion', 'publicacion')));

-- Which way each came, so the library says which ones an assistant added and described. Every one until now came through
-- the staff app; stamped from here on, never written by the caller.
ALTER TABLE app.content_images ADD COLUMN channel text DEFAULT 'web' CHECK (channel IN ('web', 'assistant'));
ALTER TABLE app.content_images ALTER COLUMN channel DROP DEFAULT;
CREATE TRIGGER stamp_channel BEFORE INSERT ON app.content_images
  FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

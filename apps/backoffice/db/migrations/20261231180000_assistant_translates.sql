-- migrate:up

-- The writing assistant translates the site's short texts too (ADR-0008, amended 2026-12-31; ADR-0005 of the
-- repository, point 5), as drafts: what the site says is a person's to publish, and a draft isn't its to take away.
-- A page's or a doubt's translation is a page of its own, which its policies let it save already.
CREATE POLICY assistant_read ON app.site_texts FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')));
CREATE POLICY assistant_insert ON app.site_texts FOR INSERT TO pauseai_backoffice_app
  WITH CHECK (NOT published AND (SELECT private.assistant_can('redaccion', 'publicacion')));
CREATE POLICY assistant_update ON app.site_texts FOR UPDATE TO pauseai_backoffice_app
  USING (NOT published AND (SELECT private.assistant_can('redaccion', 'publicacion')));

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

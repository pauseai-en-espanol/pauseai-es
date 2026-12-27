-- migrate:up

-- The site's menu, footer and channels, and the notice over them (content spec §3b): what surrounds its pages, written
-- in the backoffice as the pages are. Redacción prepares the navigation and Publicación publishes it; the notices are
-- Publicación's, since one is on the site from the moment its time comes. Nobody else reads or writes either, admins
-- as such included (PLAN R105), nor the bot.

-- Every saved version of the menu, the footer and the channels, one document, never changed nor deleted: the latest is
-- the draft. The API checks its shape (@backoffice/domain/navigation); it names pages by id, so a page that moves
-- keeps its links.
CREATE TABLE app.site_navigation_revisions (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  document    jsonb NOT NULL CHECK (jsonb_typeof(document) = 'object' AND length(document::text) <= 50000),
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- The version the site shows: one row, once the first is published.
CREATE TABLE app.site_navigation_publication (
  singleton    boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  revision_id  uuid NOT NULL REFERENCES app.site_navigation_revisions (id),
  updated_by   uuid,
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- A line over the site's header for as long as its dates say, with a link or none. Never deleted: one no longer wanted
-- ends now.
CREATE TABLE app.site_notices (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  text        text NOT NULL CHECK (btrim(text) <> '' AND length(text) <= 160),
  -- Where it leads: one of the site's pages, another site, or nowhere.
  page_id     uuid REFERENCES app.content_items (id),
  url         text CHECK (url ~ '^https://[^\s]+$' AND length(url) <= 500),
  starts_at   timestamptz NOT NULL,
  ends_at     timestamptz,
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  uuid,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (page_id IS NULL OR url IS NULL),
  CHECK (ends_at >= starts_at)
);
CREATE INDEX site_notices_page_idx ON app.site_notices (page_id);

CREATE TRIGGER stamp BEFORE INSERT ON app.site_navigation_revisions
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');
CREATE TRIGGER forbid_mutation BEFORE UPDATE OR DELETE ON app.site_navigation_revisions
  FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();
CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.site_navigation_revisions
  FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.site_navigation_revisions
  FOR EACH ROW EXECUTE FUNCTION private.audit();

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_navigation_publication
  FOR EACH ROW EXECUTE FUNCTION private.stamp('updated_by', 'updated_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.site_navigation_publication
  FOR EACH ROW EXECUTE FUNCTION private.audit();

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_notices
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.site_notices
  FOR EACH ROW EXECUTE FUNCTION private.audit();

ALTER TABLE app.site_navigation_revisions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (document) ON app.site_navigation_revisions TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.site_navigation_revisions FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY content_insert ON app.site_navigation_revisions FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('redaccion', 'publicacion')));

ALTER TABLE app.site_navigation_publication ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (revision_id), UPDATE (revision_id) ON app.site_navigation_publication TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.site_navigation_publication FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY publicacion_insert ON app.site_navigation_publication FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('publicacion')));
CREATE POLICY publicacion_update ON app.site_navigation_publication FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('publicacion')))
  WITH CHECK ((SELECT private.staff_can('publicacion')));

ALTER TABLE app.site_notices ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (text, page_id, url, starts_at, ends_at), UPDATE (text, page_id, url, starts_at, ends_at)
  ON app.site_notices TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.site_notices FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY publicacion_insert ON app.site_notices FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('publicacion')));
CREATE POLICY publicacion_update ON app.site_notices FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('publicacion')))
  WITH CHECK ((SELECT private.staff_can('publicacion')));

-- What the site reads of them, as pauseai_backoffice_public (content spec §6): the published version, never a draft or
-- who wrote it, with the address of every published page, by id, for the API to put in the place of the ids. A page
-- the site doesn't show isn't there, and its links go with it.
CREATE FUNCTION private.published_navigation()
  RETURNS TABLE (document jsonb, pages jsonb)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT v.document,
           coalesce((SELECT jsonb_object_agg(i.id, i.path)
                       FROM app.content_items i
                       JOIN app.content_publications p ON p.item_id = i.id
                      WHERE p.published_revision_id IS NOT NULL), '{}'::jsonb)
      FROM app.site_navigation_publication n
      JOIN app.site_navigation_revisions v ON v.id = n.revision_id
  $$;

-- The notice for this moment, the last to start when there are several; never one still to come. Its page's address
-- only while the site shows that page.
CREATE FUNCTION private.current_notice()
  RETURNS TABLE (id uuid, text text, path text, url text)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT n.id, n.text, CASE WHEN p.published_revision_id IS NOT NULL THEN i.path END, n.url
      FROM app.site_notices n
      LEFT JOIN app.content_items i ON i.id = n.page_id
      LEFT JOIN app.content_publications p ON p.item_id = i.id
     WHERE n.starts_at <= now() AND (n.ends_at IS NULL OR n.ends_at > now())
     ORDER BY n.starts_at DESC, n.id DESC
     LIMIT 1
  $$;

REVOKE ALL ON FUNCTION private.published_navigation(), private.current_notice() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_navigation(), private.current_notice() TO pauseai_backoffice_public;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

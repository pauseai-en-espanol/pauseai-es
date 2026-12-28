-- migrate:up

-- The site's home page (content spec §3c): blocks one under another, written, saved in versions and published as the menu
-- is (migration site_navigation_and_notices), by the same people: Redacción prepares it and Publicación publishes it.
-- Nobody else, admins as such included (PLAN R105), nor the bot, nor the writing assistant.

-- Every saved version, one document, never changed nor deleted: the latest is the draft. The API checks its shape
-- (@backoffice/domain/home); it names pages and feeds by id.
CREATE TABLE app.site_home_revisions (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  document    jsonb NOT NULL CHECK (jsonb_typeof(document) = 'object' AND length(document::text) <= 200000),
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- The version the site shows: one row, once the first is published.
CREATE TABLE app.site_home_publication (
  singleton    boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  revision_id  uuid NOT NULL REFERENCES app.site_home_revisions (id),
  updated_by   uuid,
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER stamp BEFORE INSERT ON app.site_home_revisions
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');
CREATE TRIGGER forbid_mutation BEFORE UPDATE OR DELETE ON app.site_home_revisions
  FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();
CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.site_home_revisions
  FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.site_home_revisions
  FOR EACH ROW EXECUTE FUNCTION private.audit();

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_home_publication
  FOR EACH ROW EXECUTE FUNCTION private.stamp('updated_by', 'updated_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.site_home_publication
  FOR EACH ROW EXECUTE FUNCTION private.audit();

ALTER TABLE app.site_home_revisions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (document) ON app.site_home_revisions TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.site_home_revisions FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY content_insert ON app.site_home_revisions FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('redaccion', 'publicacion')));

ALTER TABLE app.site_home_publication ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (revision_id), UPDATE (revision_id) ON app.site_home_publication TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.site_home_publication FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY publicacion_insert ON app.site_home_publication FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('publicacion')));
CREATE POLICY publicacion_update ON app.site_home_publication FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('publicacion')))
  WITH CHECK ((SELECT private.staff_can('publicacion')));

-- What the site reads of it, as pauseai_backoffice_public (content spec §6): the published version, never a draft or who
-- wrote it; the address of every published page, by id; and, of the feeds its blocks name and nobody removed, what
-- there is to show, each picture by its version, without what was hidden.
CREATE FUNCTION private.published_home()
  RETURNS TABLE (document jsonb, pages jsonb, feeds jsonb)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT v.document,
           coalesce((SELECT jsonb_object_agg(i.id, i.path)
                       FROM app.content_items i
                       JOIN app.content_publications p ON p.item_id = i.id
                      WHERE p.published_revision_id IS NOT NULL), '{}'::jsonb),
           coalesce((SELECT jsonb_agg(jsonb_build_object(
                              'id', f.id, 'kind', f.kind, 'name', f.name, 'url', f.url,
                              'items', coalesce((
                                SELECT jsonb_agg(jsonb_build_object(
                                         'id', i.id, 'title', i.title, 'url', i.url, 'summary', i.summary,
                                         'at', i.happens_at, 'endsAt', i.ends_at, 'place', i.place,
                                         'image', i.image_version) ORDER BY i.happens_at DESC, i.id)
                                  FROM app.site_feed_items i
                                 WHERE i.feed_id = f.id
                                   AND NOT EXISTS (SELECT 1 FROM app.site_feed_hidden_items h
                                                    WHERE h.feed_id = i.feed_id AND h.key = i.key)), '[]'::jsonb))
                              ORDER BY f.id)
                       FROM app.site_feeds f
                      WHERE NOT f.removed
                        AND f.id::text IN (
                              SELECT named #>> '{}'
                                FROM jsonb_path_query(v.document,
                                       '$.blocks[*] ? (!(@.hidden == true)).feeds[*]') AS named)), '[]'::jsonb)
      FROM app.site_home_publication h
      JOIN app.site_home_revisions v ON v.id = h.revision_id
  $$;

-- A picture of a feed's thing, by the version the answer above gave: nothing once it's hidden, its feed is removed or
-- it's another.
CREATE FUNCTION private.feed_image(item uuid, version text)
  RETURNS bytea
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.image
      FROM app.site_feed_items i
      JOIN app.site_feeds f ON f.id = i.feed_id
     WHERE i.id = item AND i.image_version = version AND NOT f.removed
       AND NOT EXISTS (SELECT 1 FROM app.site_feed_hidden_items h WHERE h.feed_id = i.feed_id AND h.key = i.key)
  $$;

REVOKE ALL ON FUNCTION private.published_home(), private.feed_image(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_home(), private.feed_image(uuid, text) TO pauseai_backoffice_public;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

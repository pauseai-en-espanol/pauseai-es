-- migrate:up

-- The pictures the site's pages show (content spec §3): each uploaded in the staff app by Redacción or Publicación,
-- drawn anew by the API in a few widths, and kept as files on its images volume by the picture's id. A text names one as
-- `imagen:<id>`. Nobody else reads or writes any of it, admins as such included (PLAN R105), nor the bot; the writing
-- assistant sees which there are, to put them in a draft (ADR-0008).

CREATE TABLE app.content_images (
  -- The API's, which writes the files first.
  id          uuid PRIMARY KEY,
  -- What is seen in it, for whoever can't see it (WCAG 2.2 AA); empty on purpose for one that only decorates.
  alt         text NOT NULL CHECK (btrim(alt) = alt AND length(alt) <= 300),
  -- Of the widest kept.
  width       integer NOT NULL CHECK (width BETWEEN 1 AND 2400),
  height      integer NOT NULL CHECK (height BETWEEN 1 AND 3600),
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  uuid,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.content_images
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.content_images
  FOR EACH ROW EXECUTE FUNCTION private.audit();

ALTER TABLE app.content_images ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (id, alt, width, height), UPDATE (alt), DELETE ON app.content_images TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.content_images FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY content_insert ON app.content_images FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY content_update ON app.content_images FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')))
  WITH CHECK ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY content_delete ON app.content_images FOR DELETE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY assistant_read ON app.content_images FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')));

-- One is deleted for good, whoever is in it having asked, say; never while a page's or the home page's latest version, or
-- the one the site shows or will show, has it. Older versions stay as they were written, without it.
CREATE FUNCTION private.image_is_unused()
  RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  DECLARE
    named constant text := 'imagen:' || OLD.id;
  BEGIN
    IF EXISTS (SELECT 1 FROM app.content_items i
                CROSS JOIN LATERAL (SELECT r.body FROM app.content_revisions r WHERE r.item_id = i.id
                                     ORDER BY r.created_at DESC, r.id DESC LIMIT 1) latest
                WHERE strpos(latest.body, named) > 0)
       OR EXISTS (SELECT 1 FROM app.content_publications p
                    JOIN app.content_revisions r ON r.id IN (p.published_revision_id, p.scheduled_revision_id)
                   WHERE strpos(r.body, named) > 0)
       OR EXISTS (SELECT 1 FROM (SELECT r.document FROM app.site_home_revisions r
                                  ORDER BY r.created_at DESC, r.id DESC LIMIT 1) latest
                   WHERE strpos(latest.document::text, named) > 0)
       OR EXISTS (SELECT 1 FROM app.site_home_publication p JOIN app.site_home_revisions r ON r.id = p.revision_id
                   WHERE strpos(r.document::text, named) > 0) THEN
      RAISE EXCEPTION 'a page has that picture' USING ERRCODE = 'check_violation', HINT = 'imageUsed';
    END IF;
    RETURN OLD;
  END
  $$;
CREATE TRIGGER unused BEFORE DELETE ON app.content_images
  FOR EACH ROW EXECUTE FUNCTION private.image_is_unused();

-- What is saved or shown has only pictures there are: an older version may have one deleted since.
CREATE FUNCTION private.images_are_there()
  RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  DECLARE
    written text;
  BEGIN
    CASE TG_TABLE_NAME
      WHEN 'content_revisions' THEN
        written := NEW.body;
      WHEN 'content_publications' THEN
        SELECT string_agg(r.body, ' ') INTO written FROM app.content_revisions r
         WHERE r.id IN (NEW.published_revision_id, NEW.scheduled_revision_id);
      WHEN 'site_home_revisions' THEN
        written := NEW.document::text;
      WHEN 'site_home_publication' THEN
        SELECT r.document::text INTO written FROM app.site_home_revisions r WHERE r.id = NEW.revision_id;
    END CASE;
    IF EXISTS (SELECT 1 FROM regexp_matches(written, 'imagen:([\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})', 'g') AS m (ids)
                WHERE NOT EXISTS (SELECT 1 FROM app.content_images i WHERE i.id = m.ids[1]::uuid)) THEN
      RAISE EXCEPTION 'there is no such picture' USING ERRCODE = 'check_violation', HINT = 'imageGone';
    END IF;
    RETURN NULL;
  END
  $$;
CREATE TRIGGER images AFTER INSERT ON app.content_revisions
  FOR EACH ROW EXECUTE FUNCTION private.images_are_there();
CREATE TRIGGER images AFTER INSERT OR UPDATE ON app.content_publications
  FOR EACH ROW EXECUTE FUNCTION private.images_are_there();
CREATE TRIGGER images AFTER INSERT ON app.site_home_revisions
  FOR EACH ROW EXECUTE FUNCTION private.images_are_there();
CREATE TRIGGER images AFTER INSERT OR UPDATE ON app.site_home_publication
  FOR EACH ROW EXECUTE FUNCTION private.images_are_there();

-- What the site reads of them, as pauseai_backoffice_public (content spec §6): of those asked for, the ones something it
-- shows has, never one that only a draft does.
CREATE FUNCTION private.published_images(images uuid[])
  RETURNS TABLE (id uuid, alt text, width integer, height integer)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.id, i.alt, i.width, i.height
      FROM app.content_images i
     WHERE i.id = ANY (images)
       AND (EXISTS (SELECT 1 FROM app.content_publications p
                      JOIN app.content_revisions r ON r.id = p.published_revision_id
                     WHERE strpos(r.body, 'imagen:' || i.id) > 0)
            OR EXISTS (SELECT 1 FROM app.site_home_publication p
                         JOIN app.site_home_revisions r ON r.id = p.revision_id
                        WHERE strpos(r.document::text, 'imagen:' || i.id) > 0))
  $$;

REVOKE ALL ON FUNCTION private.published_images(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_images(uuid[]) TO pauseai_backoffice_public;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

-- migrate:up

-- A page's cover (content spec §3, PLAN R130): the picture on the cards that lead to it and on the one a social network
-- shows when it's shared. One of the library's, with the point of it, in hundredths of its width and its height, that
-- stays in sight however it's cropped. A doubt has none: nothing leads to it with a card. No foreign key, as for a
-- text's pictures: an older version stays as it was written when a picture nothing has any more is deleted.
ALTER TABLE app.content_revisions
  ADD COLUMN cover_image uuid,
  ADD COLUMN cover_x smallint CHECK (cover_x BETWEEN 0 AND 100),
  ADD COLUMN cover_y smallint CHECK (cover_y BETWEEN 0 AND 100),
  ADD CONSTRAINT content_revisions_cover
    CHECK (num_nonnulls(cover_image, cover_x, cover_y) IN (0, 3) AND (cover_image IS NULL OR theme IS NULL));
GRANT INSERT (cover_image, cover_x, cover_y) ON app.content_revisions TO pauseai_backoffice_app;

-- A cover is a use of a picture as any in a text: it isn't deleted meanwhile,
CREATE OR REPLACE FUNCTION private.image_is_unused()
  RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  DECLARE
    named constant text := 'imagen:' || OLD.id;
  BEGIN
    IF EXISTS (SELECT 1 FROM app.content_items i
                CROSS JOIN LATERAL (SELECT r.body, r.cover_image FROM app.content_revisions r WHERE r.item_id = i.id
                                     ORDER BY r.created_at DESC, r.id DESC LIMIT 1) latest
                WHERE strpos(latest.body, named) > 0 OR latest.cover_image = OLD.id)
       OR EXISTS (SELECT 1 FROM app.content_publications p
                    JOIN app.content_revisions r ON r.id IN (p.published_revision_id, p.scheduled_revision_id)
                   WHERE strpos(r.body, named) > 0 OR r.cover_image = OLD.id)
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

-- what is saved or shown has only one there is,
CREATE OR REPLACE FUNCTION private.images_are_there()
  RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  DECLARE
    written text;
  BEGIN
    CASE TG_TABLE_NAME
      WHEN 'content_revisions' THEN
        written := concat_ws(' ', NEW.body, 'imagen:' || NEW.cover_image);
      WHEN 'content_publications' THEN
        SELECT string_agg(concat_ws(' ', r.body, 'imagen:' || r.cover_image), ' ') INTO written
          FROM app.content_revisions r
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

-- and the site reads it once the page is shown.
CREATE OR REPLACE FUNCTION private.published_images(images uuid[])
  RETURNS TABLE (id uuid, alt text, width integer, height integer, credit text, credit_url text)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.id, i.alt, i.width, i.height, i.credit, i.credit_url
      FROM app.content_images i
     WHERE i.id = ANY (images)
       AND (EXISTS (SELECT 1 FROM app.content_publications p
                      JOIN app.content_revisions r ON r.id = p.published_revision_id
                     WHERE strpos(r.body, 'imagen:' || i.id) > 0 OR r.cover_image = i.id)
            OR EXISTS (SELECT 1 FROM app.site_home_publication p
                         JOIN app.site_home_revisions r ON r.id = p.revision_id
                        WHERE strpos(r.document::text, 'imagen:' || i.id) > 0))
  $$;

DROP FUNCTION private.published_content(text);
CREATE FUNCTION private.published_content(content_path text)
  RETURNS TABLE (
    kind app.content_kind,
    path text,
    title text,
    description text,
    description_shown boolean,
    body text,
    happened_on date,
    byline text,
    published_at timestamptz,
    theme text,
    claim text,
    answer text,
    sources text,
    cover_image uuid,
    cover_x smallint,
    cover_y smallint
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.kind, i.path, r.title, r.description, r.description_shown, r.body, r.happened_on, r.byline, p.published_at,
           coalesce(t.name, r.theme), r.claim, r.answer, r.sources, r.cover_image, r.cover_x, r.cover_y
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      LEFT JOIN app.doubt_themes t ON t.id = r.theme_id
     WHERE i.path = published_content.content_path
  $$;

DROP FUNCTION private.published_index(app.content_kind);
CREATE FUNCTION private.published_index(content_kind app.content_kind)
  RETURNS TABLE (
    kind app.content_kind,
    path text,
    title text,
    description text,
    happened_on date,
    byline text,
    published_at timestamptz,
    cover_image uuid,
    cover_x smallint,
    cover_y smallint
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.kind, i.path, r.title, r.description, r.happened_on, r.byline, p.published_at,
           r.cover_image, r.cover_x, r.cover_y
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
     WHERE i.kind = published_index.content_kind
     ORDER BY coalesce(r.happened_on, (p.published_at AT TIME ZONE 'Europe/Madrid')::date) DESC, i.path
  $$;
REVOKE ALL ON FUNCTION private.published_content(text), private.published_index(app.content_kind) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_content(text), private.published_index(app.content_kind)
  TO pauseai_backoffice_public;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

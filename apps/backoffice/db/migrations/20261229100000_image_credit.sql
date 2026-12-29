-- migrate:up

-- Whose each picture of the library is, as it's to be read beside it, and where to find them if they want to be found
-- (content spec §3; PLAN R122): said once, and shown wherever the site shows the picture. A name published with it, as
-- a page's byline is with the page.
ALTER TABLE app.content_images
  ADD COLUMN credit text CHECK (btrim(credit) = credit AND length(credit) BETWEEN 1 AND 200),
  ADD COLUMN credit_url text CHECK (credit_url ~ '^https://[^\s/.]+\.\S+$' AND length(credit_url) <= 500),
  ADD CONSTRAINT content_images_credit_of_someone CHECK (credit_url IS NULL OR credit IS NOT NULL);
COMMENT ON COLUMN app.content_images.credit IS 'personal data';
COMMENT ON COLUMN app.content_images.credit_url IS 'personal data';
GRANT INSERT (credit, credit_url), UPDATE (credit, credit_url) ON app.content_images TO pauseai_backoffice_app;

-- The site reads it with the rest of what it's told of a picture (migration content_images, whose rule stays: only of
-- those something it shows has). What a function returns can't be added to, so it's made anew.
DROP FUNCTION private.published_images(uuid[]);
CREATE FUNCTION private.published_images(images uuid[])
  RETURNS TABLE (id uuid, alt text, width integer, height integer, credit text, credit_url text)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.id, i.alt, i.width, i.height, i.credit, i.credit_url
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

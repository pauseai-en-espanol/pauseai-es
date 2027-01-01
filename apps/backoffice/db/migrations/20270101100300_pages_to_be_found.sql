-- migrate:up

-- Whether a page is to be found: in the site's search, in its sitemap and by search engines (content spec §6; PLAN R145).
-- It is, unless its version says not. A translation is as its original.
ALTER TABLE app.content_revisions ADD COLUMN findable boolean NOT NULL DEFAULT true;
GRANT INSERT (findable) ON app.content_revisions TO pauseai_backoffice_app;

CREATE OR REPLACE FUNCTION private.content_revision_translation() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  DECLARE
    original_id uuid;
    original app.content_revisions;
  BEGIN
    SELECT i.translation_of INTO original_id FROM app.content_items i WHERE i.id = NEW.item_id;
    IF original_id IS NULL THEN
      IF NEW.translated_from IS NOT NULL THEN
        RAISE EXCEPTION 'only a translation is made from another text''s version'
          USING ERRCODE = 'check_violation', HINT = 'translatedFrom';
      END IF;
      RETURN NEW;
    END IF;
    SELECT * INTO original FROM app.content_revisions r WHERE r.id = NEW.translated_from AND r.item_id = original_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'a translation is made from a version of its original'
        USING ERRCODE = 'check_violation', HINT = 'translatedFrom';
    END IF;
    IF NEW.translated_by IS NULL THEN
      RAISE EXCEPTION 'a translation says how it was translated' USING ERRCODE = 'check_violation', HINT = 'translatedBy';
    END IF;
    NEW.written_by := original.written_by;
    NEW.theme := original.theme;
    NEW.theme_id := NULL;
    NEW.description_shown := original.description_shown;
    NEW.findable := original.findable;
    NEW.happened_on := NULL;
    NEW.byline := NULL;
    NEW.cover_image := NULL;
    NEW.cover_x := NULL;
    NEW.cover_y := NULL;
    RETURN NEW;
  END
  $$;

-- The site is told. Only what it reads changes, so both are made anew.
DROP FUNCTION private.published_page(text);
CREATE FUNCTION private.published_page(page_path text)
  RETURNS TABLE (
    path text,
    title text,
    description text,
    description_shown boolean,
    body text,
    published_at timestamptz,
    theme text,
    claim text,
    answer text,
    sources text,
    cover_image uuid,
    cover_x smallint,
    cover_y smallint,
    written_by text,
    translated_by text,
    language text,
    original_path text,
    is_behind boolean,
    findable boolean
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.path, r.title, r.description, o.description_shown, r.body, p.published_at,
           t.name, r.claim, r.answer, r.sources, o.cover_image, o.cover_x, o.cover_y,
           r.written_by, r.translated_by, i.language,
           CASE WHEN i.translation_of IS NOT NULL THEN original.path END,
           i.translation_of IS NOT NULL AND private.words_have_changed(r.translated_from), o.findable
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      JOIN app.content_items original ON original.id = coalesce(i.translation_of, i.id)
      JOIN app.content_publications op ON op.item_id = original.id
      JOIN app.content_revisions o ON o.id = op.published_revision_id
      LEFT JOIN app.section_themes t ON t.id = o.theme_id AND t.page_id = private.section_of(original)
     WHERE i.path = published_page.page_path AND private.may_be_shown(i)
  $$;
REVOKE ALL ON FUNCTION private.published_page(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_page(text) TO pauseai_backoffice_public;

DROP FUNCTION private.published_pages();
CREATE FUNCTION private.published_pages()
  RETURNS TABLE (
    path text,
    title text,
    description text,
    published_at timestamptz,
    theme text,
    "position" integer,
    claim text,
    answer text,
    keywords text,
    has_more boolean,
    cover_image uuid,
    cover_x smallint,
    cover_y smallint,
    language text,
    original_path text,
    findable boolean
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.path, r.title, r.description, p.published_at, t.name, t.position, r.claim, r.answer, r.keywords,
           btrim(r.body) <> '', o.cover_image, o.cover_x, o.cover_y,
           i.language, CASE WHEN i.translation_of IS NOT NULL THEN original.path END, o.findable
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      JOIN app.content_items original ON original.id = coalesce(i.translation_of, i.id)
      JOIN app.content_publications op ON op.item_id = original.id
      JOIN app.content_revisions o ON o.id = op.published_revision_id
      LEFT JOIN app.section_themes t ON t.id = o.theme_id AND t.page_id = private.section_of(original)
     WHERE private.may_be_shown(i)
     ORDER BY i.path
  $$;
REVOKE ALL ON FUNCTION private.published_pages() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_pages() TO pauseai_backoffice_public;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

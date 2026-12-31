-- migrate:up

-- The site in Spain's other languages (ADR-0005 of the repository): a translation is a page or a doubt of its own, in its
-- language and at an address that starts with it, which knows the Spanish one it translates, one for each language. Who
-- may write and publish it is what it was for any other.
ALTER TABLE app.content_items
  ADD COLUMN language text NOT NULL DEFAULT 'es' CHECK (language IN ('es', 'ca', 'gl', 'eu')),
  ADD COLUMN translation_of uuid REFERENCES app.content_items (id),
  ADD CONSTRAINT content_items_translation CHECK ((language = 'es') = (translation_of IS NULL)),
  ADD CONSTRAINT content_items_one_translation UNIQUE (translation_of, language),
  ADD CONSTRAINT content_items_language_path
    CHECK (CASE language WHEN 'es' THEN path !~ '^/(ca|gl|eu)(/|$)' ELSE starts_with(path, '/' || language || '/') END);
GRANT INSERT (language, translation_of) ON app.content_items TO pauseai_backoffice_app;

CREATE OR REPLACE FUNCTION private.content_item_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM app.redirects r WHERE r.from_path = NEW.path) THEN
      RAISE EXCEPTION 'that address redirects' USING ERRCODE = 'check_violation', HINT = 'redirected';
    END IF;
    -- An article is left in the language it was published in.
    IF NEW.translation_of IS NOT NULL AND NOT EXISTS (
         SELECT 1 FROM app.content_items i
          WHERE i.id = NEW.translation_of AND i.language = 'es' AND i.kind = NEW.kind AND i.kind <> 'article') THEN
      RAISE EXCEPTION 'a translation is of a page or a doubt in Spanish, and is what that is'
        USING ERRCODE = 'check_violation', HINT = 'translationOf';
    END IF;
    RETURN NEW;
  END
  $$;

-- Each version of a translation, made from a version of the original's: once the site shows another with other words, the
-- translation is behind.
ALTER TABLE app.content_revisions ADD COLUMN translated_from uuid REFERENCES app.content_revisions (id);
GRANT INSERT (translated_from) ON app.content_revisions TO pauseai_backoffice_app;

-- Only its words are a translation's own, and how they were translated. The rest is the original's: the site reads it
-- there, for a new cover or theme to reach every language at once, and it isn't kept here, where it would grow old. What a
-- row can't do without (a doubt's theme) and what a version says of itself (who wrote it) are those it was made from.
-- Its name puts it after the other triggers, which it has the last word over.
CREATE FUNCTION private.content_revision_translation() RETURNS trigger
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
    NEW.happened_on := NULL;
    NEW.byline := NULL;
    NEW.cover_image := NULL;
    NEW.cover_x := NULL;
    NEW.cover_y := NULL;
    RETURN NEW;
  END
  $$;
CREATE TRIGGER translation BEFORE INSERT ON app.content_revisions
  FOR EACH ROW EXECUTE FUNCTION private.content_revision_translation();

-- What there is to translate of a version: its words, and nothing else of it.
CREATE FUNCTION private.content_words(version app.content_revisions) RETURNS text[]
  LANGUAGE sql IMMUTABLE
  SET search_path = ''
  AS $$
    SELECT ARRAY[version.title, version.description, version.body, version.claim, version.answer, version.sources,
                 version.keywords]
  $$;
-- Whether what the site shows of a text says other words than this version of it: a translation made from it is behind.
CREATE FUNCTION private.words_have_changed(version uuid) RETURNS boolean
  LANGUAGE sql STABLE
  SET search_path = ''
  AS $$
    SELECT EXISTS (
      SELECT 1
        FROM app.content_revisions was
        JOIN app.content_publications p ON p.item_id = was.item_id
        JOIN app.content_revisions shown ON shown.id = p.published_revision_id
       WHERE was.id = words_have_changed.version
         AND private.content_words(shown) IS DISTINCT FROM private.content_words(was))
  $$;

GRANT EXECUTE ON FUNCTION private.content_words(app.content_revisions), private.words_have_changed(uuid)
  TO pauseai_backoffice_app;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

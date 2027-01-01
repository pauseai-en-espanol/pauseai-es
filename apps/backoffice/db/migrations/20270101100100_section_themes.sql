-- migrate:up

-- The themes are a section's (content spec §3d; PLAN R144): any page with others under its address may have them, and
-- a page is under one of those of the section its address puts it in. One moved elsewhere leaves its theme behind.

ALTER TABLE app.doubt_themes RENAME TO section_themes;
ALTER TABLE app.section_themes RENAME CONSTRAINT doubt_themes_pkey TO section_themes_pkey;
ALTER TABLE app.section_themes RENAME CONSTRAINT doubt_themes_name_check TO section_themes_name_check;
ALTER TABLE app.section_themes RENAME CONSTRAINT doubt_themes_page_id_fkey TO section_themes_page_id_fkey;
ALTER INDEX app.doubt_themes_name RENAME TO section_themes_name;

-- For the API of before this one, while both are there. The next release drops it.
CREATE VIEW app.doubt_themes WITH (security_invoker = true) AS SELECT * FROM app.section_themes;
GRANT SELECT, INSERT (page_id, name), UPDATE (name, position, removed) ON app.doubt_themes TO pauseai_backoffice_app;

-- The section a page is in: the page in Spanish its address hangs from, or its original's does.
CREATE FUNCTION private.section_of(item app.content_items) RETURNS uuid
  LANGUAGE sql STABLE
  SET search_path = ''
  AS $$
    SELECT section.id
      FROM app.content_items original
      JOIN app.content_items section ON section.path = regexp_replace(original.path, '/[^/]*$', '')
     WHERE original.id = coalesce(item.translation_of, item.id)
  $$;
REVOKE ALL ON FUNCTION private.section_of(app.content_items) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.section_of(app.content_items) TO pauseai_backoffice_app;

-- Whether a page of the section is under it, by its draft, by what the site shows of it or by what it will show.
ALTER FUNCTION private.doubt_theme_used(uuid) RENAME TO section_theme_used;
CREATE OR REPLACE FUNCTION private.section_theme_used(theme uuid) RETURNS boolean
  LANGUAGE sql STABLE
  SET search_path = ''
  AS $$
    SELECT EXISTS (
      SELECT 1
        FROM app.section_themes t
        JOIN app.content_revisions v ON v.theme_id = t.id
        JOIN app.content_items i ON i.id = v.item_id
        LEFT JOIN app.content_publications p ON p.item_id = i.id
       WHERE t.id = section_theme_used.theme
         AND private.section_of(i) = t.page_id
         AND v.id IN (p.published_revision_id, p.scheduled_revision_id,
                      (SELECT latest.id FROM app.content_revisions latest
                        WHERE latest.item_id = i.id ORDER BY latest.created_at DESC, latest.id DESC LIMIT 1)))
  $$;

ALTER FUNCTION private.doubt_theme_rules() RENAME TO section_theme_rules;
CREATE OR REPLACE FUNCTION private.section_theme_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF TG_OP = 'INSERT' THEN
      NEW.position := coalesce((SELECT max(t.position) + 1 FROM app.section_themes t WHERE t.page_id = NEW.page_id), 0);
    ELSIF NEW.removed AND NOT OLD.removed AND private.section_theme_used(NEW.id) THEN
      RAISE EXCEPTION 'a page is under this theme' USING ERRCODE = 'check_violation', HINT = 'themeUsed';
    END IF;
    RETURN NEW;
  END
  $$;

-- A translation's themes are its original's. After the row, as before: this looks for the page as the caller.
ALTER FUNCTION private.doubt_theme_page() RENAME TO section_theme_page;
CREATE OR REPLACE FUNCTION private.section_theme_page() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM app.content_items i WHERE i.id = NEW.page_id AND i.translation_of IS NULL) THEN
      RAISE EXCEPTION 'a theme is of a page in Spanish' USING ERRCODE = 'check_violation', HINT = 'noPage';
    END IF;
    RETURN NULL;
  END
  $$;

-- A version keeps what its theme is called when it's saved, and none is saved under one that is gone or is another
-- section's: without its name, the row's own checks refuse it, once its policies have refused whoever may not write it.
CREATE OR REPLACE FUNCTION private.content_revision_theme() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    NEW.theme := (
      SELECT t.name
        FROM app.section_themes t
        JOIN app.content_items i ON i.id = NEW.item_id AND private.section_of(i) = t.page_id
       WHERE t.id = NEW.theme_id AND NOT t.removed);
    RETURN NEW;
  END
  $$;

CREATE OR REPLACE FUNCTION private.content_publication_theme() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM app.content_revisions v JOIN app.section_themes t ON t.id = v.theme_id
                WHERE v.id IN (NEW.published_revision_id, NEW.scheduled_revision_id) AND t.removed) THEN
      RAISE EXCEPTION 'its theme is gone' USING ERRCODE = 'check_violation', HINT = 'themeGone';
    END IF;
    RETURN NEW;
  END
  $$;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

-- migrate:up

-- The doubts' themes are the team's to define (content spec §3d; PLAN R118; Dani, 2026-12-28): a page that shows
-- doubts has its own, in an order, and each doubt is under one of them. So a theme renamed has its new name in all
-- its doubts, and a page of its own can have others. What is changed here is on the site at once, so it's
-- Publicación's; adding one, which nobody sees until a doubt is published under it, is Redacción's too.

-- Never deleted: older versions of the doubts are under them. One no longer wanted is removed, once no doubt has it.
CREATE TABLE app.doubt_themes (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  -- The page that shows its doubts: `::dudas`, in its text.
  page_id     uuid NOT NULL REFERENCES app.content_items (id),
  name        text NOT NULL CHECK (btrim(name) = name AND name <> '' AND length(name) <= 60),
  -- Its place among the page's.
  position    integer NOT NULL DEFAULT 0,
  removed     boolean NOT NULL DEFAULT false,
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  uuid,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX doubt_themes_name ON app.doubt_themes (page_id, lower(name)) WHERE NOT removed;

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.doubt_themes
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.doubt_themes
  FOR EACH ROW EXECUTE FUNCTION private.audit();

-- Which of them a doubt's version is under. `theme` is from now on what that one was called when it was saved.
ALTER TABLE app.content_revisions
  ADD COLUMN theme_id uuid REFERENCES app.doubt_themes (id),
  -- No list has them with commas between any more.
  DROP CONSTRAINT content_revisions_theme_check,
  ADD CONSTRAINT content_revisions_theme_check CHECK (btrim(theme) = theme AND theme <> '' AND length(theme) <= 60),
  ADD CONSTRAINT content_revisions_theme_id_check CHECK (theme_id IS NULL OR theme IS NOT NULL);
GRANT INSERT (theme_id) ON app.content_revisions TO pauseai_backoffice_app;

-- The themes there are, by their names: those of the page each doubt hangs from, in the order its block gave them,
-- and any it didn't name after, by their letters. By nobody, in the audit log.
WITH doubts AS (
  SELECT page.id AS page_id, v.theme
    FROM app.content_items i
    JOIN app.content_revisions v ON v.item_id = i.id
    JOIN app.content_items page ON page.kind = 'page' AND page.path = regexp_replace(i.path, '/[^/]*$', '')
   WHERE i.kind = 'doubt'
), named AS (
  SELECT page.page_id,
         regexp_split_to_array(lower(substring(draft.body FROM '::dudas\{[^}\n]*temas="([^"]*)"')), '\s*,\s*') AS names
    FROM (SELECT DISTINCT page_id FROM doubts) page
    JOIN LATERAL (
      SELECT v.body FROM app.content_revisions v
       WHERE v.item_id = page.page_id ORDER BY v.created_at DESC, v.id DESC LIMIT 1
    ) draft ON true
)
INSERT INTO app.doubt_themes (page_id, name, position)
SELECT d.page_id, min(d.theme),
       row_number() OVER (PARTITION BY d.page_id
                          ORDER BY array_position(n.names, lower(d.theme)) NULLS LAST, lower(d.theme)) - 1
  FROM doubts d LEFT JOIN named n ON n.page_id = d.page_id
 GROUP BY d.page_id, lower(d.theme), n.names;

-- Each version gets the one it names, and nothing that anyone wrote in it changes: so its triggers, which keep it as
-- it was saved and tell the audit log, stay out of it.
ALTER TABLE app.content_revisions DISABLE TRIGGER USER;
UPDATE app.content_revisions v
   SET theme_id = t.id
  FROM app.content_items i, app.content_items page, app.doubt_themes t
 WHERE i.id = v.item_id AND i.kind = 'doubt' AND page.path = regexp_replace(i.path, '/[^/]*$', '')
   AND t.page_id = page.id AND lower(t.name) = lower(v.theme);
ALTER TABLE app.content_revisions ENABLE TRIGGER USER;

-- Whether a doubt is under it, by its draft, by what the site shows of it or by what it will show.
CREATE FUNCTION private.doubt_theme_used(theme uuid) RETURNS boolean
  LANGUAGE sql STABLE
  SET search_path = ''
  AS $$
    SELECT EXISTS (
      SELECT 1
        FROM app.content_items i
        LEFT JOIN app.content_publications p ON p.item_id = i.id
        JOIN LATERAL (
          SELECT v.id FROM app.content_revisions v WHERE v.item_id = i.id ORDER BY v.created_at DESC, v.id DESC LIMIT 1
        ) draft ON true
        JOIN app.content_revisions v ON v.id IN (draft.id, p.published_revision_id, p.scheduled_revision_id)
       WHERE i.kind = 'doubt' AND v.theme_id = doubt_theme_used.theme)
  $$;
REVOKE ALL ON FUNCTION private.doubt_theme_used(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.doubt_theme_used(uuid) TO pauseai_backoffice_app;

-- Those only older versions have.
UPDATE app.doubt_themes t SET removed = true WHERE NOT private.doubt_theme_used(t.id);

-- A theme starts after those its page has. One that a doubt has isn't removed: its doubts go to another first.
CREATE FUNCTION private.doubt_theme_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF TG_OP = 'INSERT' THEN
      NEW.position := coalesce((SELECT max(t.position) + 1 FROM app.doubt_themes t WHERE t.page_id = NEW.page_id), 0);
    ELSIF NEW.removed AND NOT OLD.removed AND private.doubt_theme_used(NEW.id) THEN
      RAISE EXCEPTION 'a doubt is under this theme' USING ERRCODE = 'check_violation', HINT = 'themeUsed';
    END IF;
    RETURN NEW;
  END
  $$;
CREATE TRIGGER rules BEFORE INSERT OR UPDATE ON app.doubt_themes
  FOR EACH ROW EXECUTE FUNCTION private.doubt_theme_rules();

-- It's a page's, not an article's or a doubt's. After the row, so its policies refuse whoever may not write it first:
-- this looks for the page as the caller.
CREATE FUNCTION private.doubt_theme_page() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM app.content_items i WHERE i.id = NEW.page_id AND i.kind = 'page') THEN
      RAISE EXCEPTION 'a theme is a page''s' USING ERRCODE = 'check_violation', HINT = 'noPage';
    END IF;
    RETURN NULL;
  END
  $$;
CREATE TRIGGER page AFTER INSERT ON app.doubt_themes
  FOR EACH ROW EXECUTE FUNCTION private.doubt_theme_page();

-- A version keeps what its theme is called when it's saved, and none is saved under one that is gone: without its
-- name, the row's own checks refuse it, once its policies have refused whoever may not write it. One that says its
-- name alone, as an API from before the themes does while both are released, is under the one so called of the page
-- its address hangs from, or under none.
CREATE FUNCTION private.content_revision_theme() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF NEW.theme_id IS NOT NULL THEN
      SELECT t.name INTO NEW.theme FROM app.doubt_themes t WHERE t.id = NEW.theme_id AND NOT t.removed;
    ELSIF NEW.theme IS NOT NULL THEN
      SELECT t.id INTO NEW.theme_id
        FROM app.content_items i
        JOIN app.content_items page ON page.path = regexp_replace(i.path, '/[^/]*$', '')
        JOIN app.doubt_themes t ON t.page_id = page.id AND NOT t.removed AND lower(t.name) = lower(NEW.theme)
       WHERE i.id = NEW.item_id;
    END IF;
    RETURN NEW;
  END
  $$;
CREATE TRIGGER theme BEFORE INSERT ON app.content_revisions
  FOR EACH ROW EXECUTE FUNCTION private.content_revision_theme();

-- An older version isn't shown again under a theme that is gone: it would be nowhere among the page's.
CREATE FUNCTION private.content_publication_theme() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM app.content_revisions v JOIN app.doubt_themes t ON t.id = v.theme_id
                WHERE v.id IN (NEW.published_revision_id, NEW.scheduled_revision_id) AND t.removed) THEN
      RAISE EXCEPTION 'its theme is gone' USING ERRCODE = 'check_violation', HINT = 'themeGone';
    END IF;
    RETURN NEW;
  END
  $$;
CREATE TRIGGER theme BEFORE INSERT OR UPDATE ON app.content_publications
  FOR EACH ROW EXECUTE FUNCTION private.content_publication_theme();

-- Who sees the pages sees their themes, the writing assistant too, which saves a doubt under one there is and adds
-- none (ADR-0008).
ALTER TABLE app.doubt_themes ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (page_id, name), UPDATE (name, position, removed) ON app.doubt_themes TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.doubt_themes FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY assistant_read ON app.doubt_themes FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')));
CREATE POLICY content_insert ON app.doubt_themes FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY publicacion_update ON app.doubt_themes FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('publicacion')))
  WITH CHECK ((SELECT private.staff_can('publicacion')));

-- What the site shows at an address: a doubt's theme by the name it has now.
CREATE OR REPLACE FUNCTION private.published_content(content_path text)
  RETURNS TABLE (
    kind app.content_kind,
    path text,
    title text,
    description text,
    body text,
    happened_on date,
    byline text,
    published_at timestamptz,
    theme text,
    claim text,
    answer text,
    sources text
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.kind, i.path, r.title, r.description, r.body, r.happened_on, r.byline, p.published_at,
           coalesce(t.name, r.theme), r.claim, r.answer, r.sources
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      LEFT JOIN app.doubt_themes t ON t.id = r.theme_id
     WHERE i.path = published_content.content_path
  $$;

-- Every published doubt, with the page that shows it, where the site shows that one, and its theme's place in it.
DROP FUNCTION private.published_doubts();
CREATE FUNCTION private.published_doubts()
  RETURNS TABLE (
    path text,
    title text,
    theme text,
    claim text,
    answer text,
    keywords text,
    has_more boolean,
    page text,
    "position" integer
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.path, r.title, coalesce(t.name, r.theme), r.claim, r.answer, r.keywords, btrim(r.body) <> '',
           CASE WHEN shown.published_revision_id IS NOT NULL THEN page.path END, coalesce(t.position, 0)
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      LEFT JOIN app.doubt_themes t ON t.id = r.theme_id
      LEFT JOIN app.content_items page ON page.id = t.page_id
      LEFT JOIN app.content_publications shown ON shown.item_id = page.id
     WHERE i.kind = 'doubt'
     ORDER BY i.path
  $$;
REVOKE ALL ON FUNCTION private.published_doubts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_doubts() TO pauseai_backoffice_public;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

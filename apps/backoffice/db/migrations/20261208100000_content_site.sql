-- migrate:up

-- The site's content, part two (content spec §3 and §6, step C3): redirects, moving a page, and what the site reads.

-- An address the site had, sent on to where its page is now (content spec §3): only for a page that moved, never for
-- dropped content, which answers 404 (pauseai-es PLAN D10).
CREATE TABLE app.redirects (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  from_path   text NOT NULL UNIQUE CHECK (from_path ~ '^(/[a-z0-9]+(-[a-z0-9]+)*)+$' AND length(from_path) <= 200),
  to_path     text NOT NULL CHECK (to_path ~ '^(/[a-z0-9]+(-[a-z0-9]+)*)+$' AND length(to_path) <= 200),
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  uuid,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (from_path <> to_path)
);

-- A redirect never starts at a page's address, and always leads to one: since no page ever takes an address that
-- redirects (below), no redirect leads to another. Pages are never deleted, and moving one takes its redirects along.
-- After the row, so its policies refuse whoever may not write redirects first: this looks for pages as the caller.
CREATE FUNCTION private.redirect_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM app.content_items i WHERE i.path = NEW.from_path) THEN
      RAISE EXCEPTION 'a page is at that address' USING ERRCODE = 'check_violation', HINT = 'pageThere';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM app.content_items i WHERE i.path = NEW.to_path) THEN
      RAISE EXCEPTION 'no page is at that address' USING ERRCODE = 'check_violation', HINT = 'noPage';
    END IF;
    RETURN NULL;
  END
  $$;

-- A new page never takes an address that redirects: Publicación removes the redirect first.
CREATE FUNCTION private.content_item_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM app.redirects r WHERE r.from_path = NEW.path) THEN
      RAISE EXCEPTION 'that address redirects' USING ERRCODE = 'check_violation', HINT = 'redirected';
    END IF;
    RETURN NEW;
  END
  $$;

-- Moving a page (Publicación and admins): its old address redirects to the new one, in the same transaction; what
-- redirected to the old address now redirects to the new one; and a redirect from the new address, left by an
-- earlier move, goes, since the page is there again.
CREATE FUNCTION private.content_moved() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    DELETE FROM app.redirects r WHERE r.from_path = NEW.path;
    UPDATE app.redirects r SET to_path = NEW.path WHERE r.to_path = OLD.path;
    INSERT INTO app.redirects (from_path, to_path) VALUES (OLD.path, NEW.path);
    RETURN NULL;
  END
  $$;

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.redirects
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');
CREATE TRIGGER rules AFTER INSERT OR UPDATE ON app.redirects
  FOR EACH ROW EXECUTE FUNCTION private.redirect_rules();
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.redirects
  FOR EACH ROW EXECUTE FUNCTION private.audit();

CREATE TRIGGER rules BEFORE INSERT ON app.content_items
  FOR EACH ROW EXECUTE FUNCTION private.content_item_rules();
CREATE TRIGGER moved AFTER UPDATE OF path ON app.content_items
  FOR EACH ROW WHEN (OLD.path IS DISTINCT FROM NEW.path) EXECUTE FUNCTION private.content_moved();

-- Redacción, Publicación and admins read the redirects; Publicación and admins write them and move pages, through
-- the staff app. A redirect's starting address is fixed once written; where it leads may change.
ALTER TABLE app.redirects ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (from_path, to_path), UPDATE (to_path), DELETE ON app.redirects TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.redirects FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin', 'redaccion', 'publicacion')));
CREATE POLICY publicacion_insert ON app.redirects FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('admin', 'publicacion')));
CREATE POLICY publicacion_update ON app.redirects FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin', 'publicacion')))
  WITH CHECK ((SELECT private.staff_can('admin', 'publicacion')));
CREATE POLICY publicacion_delete ON app.redirects FOR DELETE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin', 'publicacion')));

GRANT UPDATE (path) ON app.content_items TO pauseai_backoffice_app;
CREATE POLICY publicacion_update ON app.content_items FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin', 'publicacion')))
  WITH CHECK ((SELECT private.staff_can('admin', 'publicacion')));

-- What the site reads (content spec §6), through the API's port of its own, as pauseai_backoffice_public, which can
-- do nothing else here: what is published and the redirects, never a draft, a schedule or who wrote or published
-- what (a byline is the writer's own, published with the page). As the owner, past the policies, which the public
-- role passes none of.

-- The page or article the site shows at an address, as published; nothing when none is.
CREATE FUNCTION private.published_content(content_path text)
  RETURNS TABLE (
    kind app.content_kind,
    path text,
    title text,
    description text,
    body text,
    happened_on date,
    byline text,
    published_at timestamptz
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.kind, i.path, r.title, r.description, r.body, r.happened_on, r.byline, p.published_at
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
     WHERE i.path = published_content.content_path
  $$;

-- Every published page or article of a kind, the latest first (an article by its day): for the articles' index, the
-- sitemap and the feed. Without bodies.
CREATE FUNCTION private.published_index(content_kind app.content_kind)
  RETURNS TABLE (
    kind app.content_kind,
    path text,
    title text,
    description text,
    happened_on date,
    byline text,
    published_at timestamptz
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.kind, i.path, r.title, r.description, r.happened_on, r.byline, p.published_at
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
     WHERE i.kind = published_index.content_kind
     ORDER BY coalesce(r.happened_on, (p.published_at AT TIME ZONE 'Europe/Madrid')::date) DESC, i.path
  $$;

-- Every redirect, for the site to answer an old address with.
CREATE FUNCTION private.content_redirects()
  RETURNS TABLE (from_path text, to_path text)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT r.from_path, r.to_path FROM app.redirects r ORDER BY r.from_path
  $$;

REVOKE ALL ON FUNCTION private.published_content(text), private.published_index(app.content_kind),
  private.content_redirects() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_content(text), private.published_index(app.content_kind),
  private.content_redirects() TO pauseai_backoffice_public;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

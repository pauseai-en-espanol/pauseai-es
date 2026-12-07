-- migrate:up

-- The site's content, part one (pauseai-es ADR-0003; content spec §3, step C1): pages and articles, every version of
-- them, and what the site shows. Redacción writes, Publicación publishes, admins do both (PLAN D11); onboarding,
-- outreach, tesorería and the bot see nothing (no policy names private.bot_can). The site reads what is published
-- through functions of its own (step C3); images (C4), redirects and moving a page (C3), search and scheduled
-- publishing's job (C5) come with their steps.
CREATE TYPE app.content_kind AS ENUM ('page', 'article');

-- A page (stands alone) or an article (dated, in the articles' index), at the address the site shows it. The address
-- is fixed once written: moving a page comes with its redirect (C3).
CREATE TABLE app.content_items (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  kind        app.content_kind NOT NULL,
  -- Lower case letters, digits and single hyphens, in segments, no trailing slash: /pausa, /riesgos/empleo.
  path        text NOT NULL UNIQUE CHECK (path ~ '^(/[a-z0-9]+(-[a-z0-9]+)*)+$' AND length(path) <= 200),
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Every saved version, never changed nor deleted: undoing is publishing an earlier one again (spec §5). The latest is
-- the draft. Its body is Markdown with the site's named blocks (spec §4), which the API checks; the database bounds it.
CREATE TABLE app.content_revisions (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  item_id      uuid NOT NULL REFERENCES app.content_items (id),
  title        text NOT NULL CHECK (btrim(title) <> '' AND length(title) <= 200),
  -- What search engines and social cards show.
  description  text CHECK (btrim(description) <> '' AND length(description) <= 300),
  body         text NOT NULL CHECK (length(body) <= 200000),
  -- An article's day, never in the future (the rules below).
  happened_on  date,
  -- Who wrote an article, named with their agreement, when they want to be (D11).
  byline       text CHECK (btrim(byline) <> '' AND length(byline) <= 200),
  created_by   uuid,
  created_at   timestamptz NOT NULL DEFAULT now(),
  -- What a publication's foreign keys name, so it can only show a revision of its own item.
  UNIQUE (item_id, id)
);
COMMENT ON COLUMN app.content_revisions.byline IS 'personal data';
CREATE INDEX content_revisions_item_idx ON app.content_revisions (item_id, id DESC);

-- What the site shows of an item, and what it will show when: a row once the item is first published or scheduled.
-- Publishing is writing here, so who may publish is who may write here (Publicación and admins), and nothing else.
CREATE TABLE app.content_publications (
  item_id                uuid PRIMARY KEY REFERENCES app.content_items (id),
  -- What the site shows; null once withdrawn.
  published_revision_id  uuid,
  -- When what the site shows last changed: set by the rules, never written.
  published_at           timestamptz,
  -- What goes live at publish_at, both or neither; the job that makes it live comes with step C5.
  scheduled_revision_id  uuid,
  publish_at             timestamptz,
  updated_by             uuid,
  updated_at             timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (item_id, published_revision_id) REFERENCES app.content_revisions (item_id, id),
  FOREIGN KEY (item_id, scheduled_revision_id) REFERENCES app.content_revisions (item_id, id),
  CHECK ((scheduled_revision_id IS NULL) = (publish_at IS NULL)),
  CHECK ((published_revision_id IS NULL) = (published_at IS NULL))
);

-- An article's day is what someone says, never in the future (data model spec, conventions).
CREATE FUNCTION private.content_revision_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF NEW.happened_on > current_date THEN
      RAISE EXCEPTION 'an article''s day can''t be in the future' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END
  $$;

-- When what the site shows changes, published_at is now, and null once withdrawn; otherwise it stays as it was. A
-- schedule set or moved is in the future.
CREATE FUNCTION private.content_publication_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF TG_OP = 'INSERT' OR NEW.published_revision_id IS DISTINCT FROM OLD.published_revision_id THEN
      NEW.published_at := CASE WHEN NEW.published_revision_id IS NULL THEN NULL ELSE now() END;
    ELSE
      NEW.published_at := OLD.published_at;
    END IF;
    IF NEW.publish_at IS NOT NULL AND NEW.publish_at <= now()
       AND (TG_OP = 'INSERT' OR NEW.publish_at IS DISTINCT FROM OLD.publish_at) THEN
      RAISE EXCEPTION 'a page is scheduled for later' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END
  $$;

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.content_items
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.content_items
  FOR EACH ROW EXECUTE FUNCTION private.audit();

CREATE TRIGGER stamp BEFORE INSERT ON app.content_revisions
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');
CREATE TRIGGER rules BEFORE INSERT ON app.content_revisions
  FOR EACH ROW EXECUTE FUNCTION private.content_revision_rules();
CREATE TRIGGER forbid_mutation BEFORE UPDATE OR DELETE ON app.content_revisions
  FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();
CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.content_revisions
  FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.content_revisions
  FOR EACH ROW EXECUTE FUNCTION private.audit();

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.content_publications
  FOR EACH ROW EXECUTE FUNCTION private.stamp('updated_by', 'updated_at');
CREATE TRIGGER rules BEFORE INSERT OR UPDATE ON app.content_publications
  FOR EACH ROW EXECUTE FUNCTION private.content_publication_rules();
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.content_publications
  FOR EACH ROW EXECUTE FUNCTION private.audit();

-- Redacción, Publicación and admins read and write items and revisions, through the staff app; Publicación and admins
-- alone write publications. Nothing is deleted: an item no longer wanted is withdrawn (published_revision_id null).
ALTER TABLE app.content_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (kind, path) ON app.content_items TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.content_items FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin', 'redaccion', 'publicacion')));
CREATE POLICY content_insert ON app.content_items FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('admin', 'redaccion', 'publicacion')));

ALTER TABLE app.content_revisions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (item_id, title, description, body, happened_on, byline)
  ON app.content_revisions TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.content_revisions FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin', 'redaccion', 'publicacion')));
CREATE POLICY content_insert ON app.content_revisions FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('admin', 'redaccion', 'publicacion')));

ALTER TABLE app.content_publications ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (item_id, published_revision_id, scheduled_revision_id, publish_at),
  UPDATE (published_revision_id, scheduled_revision_id, publish_at)
  ON app.content_publications TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.content_publications FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin', 'redaccion', 'publicacion')));
CREATE POLICY publicacion_insert ON app.content_publications FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('admin', 'publicacion')));
CREATE POLICY publicacion_update ON app.content_publications FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('admin', 'publicacion')))
  WITH CHECK ((SELECT private.staff_can('admin', 'publicacion')));

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

-- migrate:up

-- Everything the site has is a page (content spec §3; PLAN R144; Dani, 2027-01-01): a doubt was one with a few texts
-- more, and nobody writes articles. So any page may have a short answer, how what it answers is usually said, its
-- sources, its search words and a theme, whatever section it's in; and it's its section that says how its pages are seen.
--
-- `kind` stays for a release, all of them 'page', for the API of before this one while both are there. The next drops
-- it, with the articles' day and byline.

ALTER TABLE app.content_items ALTER COLUMN kind SET DEFAULT 'page';

CREATE OR REPLACE FUNCTION private.content_item_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    -- Whatever the API of before says it is.
    NEW.kind := 'page';
    IF EXISTS (SELECT 1 FROM app.redirects r WHERE r.from_path = NEW.path) THEN
      RAISE EXCEPTION 'that address redirects' USING ERRCODE = 'check_violation', HINT = 'redirected';
    END IF;
    IF NEW.translation_of IS NOT NULL AND NOT EXISTS (
         SELECT 1 FROM app.content_items i WHERE i.id = NEW.translation_of AND i.language = 'es') THEN
      RAISE EXCEPTION 'a translation is of a page in Spanish'
        USING ERRCODE = 'check_violation', HINT = 'translationOf';
    END IF;
    RETURN NEW;
  END
  $$;

DROP TRIGGER kind ON app.content_revisions;
DROP FUNCTION private.content_revision_kind();
ALTER TABLE app.content_revisions
  DROP CONSTRAINT content_revisions_doubt,
  DROP CONSTRAINT content_revisions_cover,
  ADD CONSTRAINT content_revisions_cover CHECK (num_nonnulls(cover_image, cover_x, cover_y) IN (0, 3));

-- The writing assistant reads and adds pages (ADR-0008), whatever they were.
DROP POLICY assistant_read ON app.content_items;
CREATE POLICY assistant_read ON app.content_items FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')));
DROP POLICY assistant_insert ON app.content_items;
CREATE POLICY assistant_insert ON app.content_items FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.assistant_can('redaccion', 'publicacion')));

-- Nothing anyone wrote changes, so the audit log isn't told.
ALTER TABLE app.content_items DISABLE TRIGGER USER;
UPDATE app.content_items SET kind = 'page' WHERE kind <> 'page';
ALTER TABLE app.content_items ENABLE TRIGGER USER;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

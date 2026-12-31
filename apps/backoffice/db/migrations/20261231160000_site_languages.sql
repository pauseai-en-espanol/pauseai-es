-- migrate:up

-- The site in its other languages (ADR-0005 of the repository): which of them it's offered in, which Publicación says,
-- and what it reads of a translation. None is until someone turns it on: a language with three pages isn't one yet.
CREATE TABLE app.site_languages (
  language    text PRIMARY KEY CHECK (language IN ('ca', 'gl', 'eu')),
  shown       boolean NOT NULL DEFAULT false,
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  uuid,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
INSERT INTO app.site_languages (language) VALUES ('ca'), ('gl'), ('eu');

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_languages
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.site_languages
  FOR EACH ROW EXECUTE FUNCTION private.audit();

-- The three there are: another one needs the site's own words in it, so it's a change of code.
ALTER TABLE app.site_languages ENABLE ROW LEVEL SECURITY;
CREATE POLICY site_languages_select ON app.site_languages FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY site_languages_update ON app.site_languages FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('publicacion')))
  WITH CHECK ((SELECT private.staff_can('publicacion')));
GRANT SELECT ON app.site_languages TO pauseai_backoffice_app;
GRANT UPDATE (shown) ON app.site_languages TO pauseai_backoffice_app;

-- Whether the site may show an item, once it's published: a translation, while its language is on and its original is
-- there too, so that taking a page off the site takes it off in every language.
CREATE FUNCTION private.may_be_shown(item app.content_items) RETURNS boolean
  LANGUAGE sql STABLE
  SET search_path = ''
  AS $$
    SELECT item.translation_of IS NULL
        OR (EXISTS (SELECT 1 FROM app.site_languages l WHERE l.language = item.language AND l.shown)
            AND EXISTS (SELECT 1 FROM app.content_publications p
                         WHERE p.item_id = item.translation_of AND p.published_revision_id IS NOT NULL))
  $$;
REVOKE ALL ON FUNCTION private.may_be_shown(app.content_items) FROM PUBLIC;

-- The languages the site offers besides Spanish.
CREATE FUNCTION private.site_languages() RETURNS TABLE (language text)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT l.language FROM app.site_languages l WHERE l.shown ORDER BY l.language
  $$;
REVOKE ALL ON FUNCTION private.site_languages() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.site_languages() TO pauseai_backoffice_public;

-- What the site reads says its language and what it translates; what isn't words is the original's as the site shows it
-- now: its cover, its theme and whether its description is under the title.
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
    cover_y smallint,
    written_by text,
    translated_by text,
    language text,
    original_path text,
    is_behind boolean
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.kind, i.path, r.title, r.description, o.description_shown, r.body, r.happened_on, r.byline, p.published_at,
           coalesce(t.name, o.theme), r.claim, r.answer, r.sources, o.cover_image, o.cover_x, o.cover_y,
           r.written_by, r.translated_by, i.language,
           CASE WHEN i.translation_of IS NOT NULL THEN original.path END,
           i.translation_of IS NOT NULL AND private.words_have_changed(r.translated_from)
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      JOIN app.content_items original ON original.id = coalesce(i.translation_of, i.id)
      JOIN app.content_publications op ON op.item_id = original.id
      JOIN app.content_revisions o ON o.id = op.published_revision_id
      LEFT JOIN app.doubt_themes t ON t.id = o.theme_id
     WHERE i.path = published_content.content_path AND private.may_be_shown(i)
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
    cover_y smallint,
    language text,
    original_path text
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.kind, i.path, r.title, r.description, r.happened_on, r.byline, p.published_at,
           o.cover_image, o.cover_x, o.cover_y, i.language, CASE WHEN i.translation_of IS NOT NULL THEN original.path END
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      JOIN app.content_items original ON original.id = coalesce(i.translation_of, i.id)
      JOIN app.content_publications op ON op.item_id = original.id
      JOIN app.content_revisions o ON o.id = op.published_revision_id
     WHERE i.kind = published_index.content_kind AND private.may_be_shown(i)
     ORDER BY coalesce(r.happened_on, (p.published_at AT TIME ZONE 'Europe/Madrid')::date) DESC, i.path
  $$;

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
    -- The page that shows it, in Spanish, for a translation too.
    page text,
    "position" integer,
    language text,
    original_path text
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.path, r.title, coalesce(t.name, o.theme), r.claim, r.answer, r.keywords, btrim(r.body) <> '',
           CASE WHEN shown.published_revision_id IS NOT NULL THEN page.path END, coalesce(t.position, 0),
           i.language, CASE WHEN i.translation_of IS NOT NULL THEN original.path END
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      JOIN app.content_items original ON original.id = coalesce(i.translation_of, i.id)
      JOIN app.content_publications op ON op.item_id = original.id
      JOIN app.content_revisions o ON o.id = op.published_revision_id
      LEFT JOIN app.doubt_themes t ON t.id = o.theme_id
      LEFT JOIN app.content_items page ON page.id = t.page_id
      LEFT JOIN app.content_publications shown ON shown.item_id = page.id
     WHERE i.kind = 'doubt' AND private.may_be_shown(i)
     ORDER BY i.path
  $$;
REVOKE ALL ON FUNCTION private.published_content(text), private.published_index(app.content_kind),
  private.published_doubts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_content(text), private.published_index(app.content_kind),
  private.published_doubts() TO pauseai_backoffice_public;

CREATE OR REPLACE FUNCTION private.published_images(images uuid[])
  RETURNS TABLE (id uuid, alt text, width integer, height integer, credit text, credit_url text)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.id, i.alt, i.width, i.height, i.credit, i.credit_url
      FROM app.content_images i
     WHERE i.id = ANY (images)
       AND (EXISTS (SELECT 1 FROM app.content_items c
                      JOIN app.content_publications p ON p.item_id = c.id
                      JOIN app.content_revisions r ON r.id = p.published_revision_id
                     WHERE (strpos(r.body, 'imagen:' || i.id) > 0 OR r.cover_image = i.id)
                       AND private.may_be_shown(c))
            OR EXISTS (SELECT 1 FROM app.site_home_publication p
                         JOIN app.site_home_revisions r ON r.id = p.revision_id
                        WHERE strpos(r.document::text, 'imagen:' || i.id) > 0))
  $$;

-- An address a translation had leads nowhere while the site doesn't show it.
CREATE OR REPLACE FUNCTION private.content_redirects()
  RETURNS TABLE (from_path text, to_path text)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT r.from_path, r.to_path
      FROM app.redirects r
      JOIN app.content_items i ON i.path = r.to_path
     WHERE private.may_be_shown(i)
     ORDER BY r.from_path
  $$;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

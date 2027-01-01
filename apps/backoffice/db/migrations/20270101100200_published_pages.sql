-- migrate:up

-- What the site reads of its pages (content spec §6; PLAN R144), now that they are all of a kind: one at its address, and
-- what its lists need of every one. A translation's theme, cover and place are its original's, as before.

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
    is_behind boolean
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.path, r.title, r.description, o.description_shown, r.body, p.published_at,
           t.name, r.claim, r.answer, r.sources, o.cover_image, o.cover_x, o.cover_y,
           r.written_by, r.translated_by, i.language,
           CASE WHEN i.translation_of IS NOT NULL THEN original.path END,
           i.translation_of IS NOT NULL AND private.words_have_changed(r.translated_from)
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
    original_path text
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.path, r.title, r.description, p.published_at, t.name, t.position, r.claim, r.answer, r.keywords,
           btrim(r.body) <> '', o.cover_image, o.cover_x, o.cover_y,
           i.language, CASE WHEN i.translation_of IS NOT NULL THEN original.path END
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

-- What they were before, for the API of then while both are there: a page with a theme was a doubt. The next release
-- drops all three.
CREATE OR REPLACE FUNCTION private.published_content(content_path text)
  RETURNS TABLE (
    kind app.content_kind, path text, title text, description text, description_shown boolean, body text,
    happened_on date, byline text, published_at timestamptz, theme text, claim text, answer text, sources text,
    cover_image uuid, cover_x smallint, cover_y smallint, written_by text, translated_by text, language text,
    original_path text, is_behind boolean
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT CASE WHEN p.theme IS NULL THEN 'page' ELSE 'doubt' END::app.content_kind, p.path, p.title, p.description,
           p.description_shown, p.body, NULL::date, NULL::text, p.published_at, p.theme, p.claim,
           CASE WHEN p.theme IS NULL THEN p.answer ELSE coalesce(p.answer, p.description, p.title) END, p.sources,
           p.cover_image, p.cover_x, p.cover_y, p.written_by, p.translated_by, p.language, p.original_path, p.is_behind
      FROM private.published_page(published_content.content_path) p
  $$;
CREATE OR REPLACE FUNCTION private.published_doubts()
  RETURNS TABLE (
    path text, title text, theme text, claim text, answer text, keywords text, has_more boolean, page text,
    "position" integer, language text, original_path text
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT p.path, p.title, p.theme, p.claim, coalesce(p.answer, p.description, p.title), p.keywords, p.has_more,
           section.path, p.position, p.language, p.original_path
      FROM private.published_pages() p
      LEFT JOIN private.published_pages() section
        ON section.path = regexp_replace(coalesce(p.original_path, p.path), '/[^/]*$', '')
     WHERE p.theme IS NOT NULL
     ORDER BY p.path
  $$;
CREATE OR REPLACE FUNCTION private.published_index(content_kind app.content_kind)
  RETURNS TABLE (
    kind app.content_kind, path text, title text, description text, happened_on date, byline text,
    published_at timestamptz, cover_image uuid, cover_x smallint, cover_y smallint, language text, original_path text
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT published_index.content_kind, p.path, p.title, p.description, NULL::date, NULL::text, p.published_at,
           p.cover_image, p.cover_x, p.cover_y, p.language, p.original_path
      FROM private.published_pages() p
     WHERE published_index.content_kind = CASE WHEN p.theme IS NULL THEN 'page' ELSE 'doubt' END::app.content_kind
     ORDER BY (p.published_at AT TIME ZONE 'Europe/Madrid')::date DESC, p.path
  $$;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

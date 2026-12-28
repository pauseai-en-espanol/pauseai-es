-- migrate:up

-- Whether a page has its description under its title, or keeps it for search engines and social cards (content spec §3;
-- PLAN R118; Dani, 2026-12-28). Every version there is has it there, as the site has drawn it until now.
ALTER TABLE app.content_revisions ADD COLUMN description_shown boolean NOT NULL DEFAULT true;
GRANT INSERT (description_shown) ON app.content_revisions TO pauseai_backoffice_app;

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
    sources text
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.kind, i.path, r.title, r.description, r.description_shown, r.body, r.happened_on, r.byline, p.published_at,
           coalesce(t.name, r.theme), r.claim, r.answer, r.sources
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      LEFT JOIN app.doubt_themes t ON t.id = r.theme_id
     WHERE i.path = published_content.content_path
  $$;
REVOKE ALL ON FUNCTION private.published_content(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_content(text) TO pauseai_backoffice_public;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

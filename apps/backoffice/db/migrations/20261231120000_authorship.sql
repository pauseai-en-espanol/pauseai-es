-- migrate:up

-- How a text was made (content spec §3e, PLAN R136): how it was written and, where it's a translation, how it was
-- translated. Each version says its own, for the site to show it with the text; null where nobody has said it.
--
-- What the writing assistant saves (ADR-0008) never says people wrote it, translated it or read it through: that's for
-- one of them to say. A translation of its may say that people wrote the original.
ALTER TABLE app.content_revisions
  ADD COLUMN written_by text CHECK (written_by IN ('people', 'people_with_ai', 'ai_reviewed', 'ai')),
  ADD COLUMN translated_by text CHECK (translated_by IN ('people', 'ai_reviewed', 'ai')),
  ADD CONSTRAINT content_revisions_assistant_authorship
    CHECK (CASE WHEN channel IS DISTINCT FROM 'assistant' THEN true
                WHEN translated_by IS NULL THEN written_by IN ('people_with_ai', 'ai')
                ELSE translated_by = 'ai' END);
GRANT INSERT (written_by, translated_by) ON app.content_revisions TO pauseai_backoffice_app;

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
    translated_by text
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.kind, i.path, r.title, r.description, r.description_shown, r.body, r.happened_on, r.byline, p.published_at,
           coalesce(t.name, r.theme), r.claim, r.answer, r.sources, r.cover_image, r.cover_x, r.cover_y,
           r.written_by, r.translated_by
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

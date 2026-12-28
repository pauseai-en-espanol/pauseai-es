-- migrate:up

-- The doubts the site answers (content spec §3d): each is a question at an address of its own, with a short answer, a
-- long one or none, and its sources. They are content as the pages are: the same versions, publications, redirects and
-- roles, with a few fields of their own. Its title is the question, and its body the long answer, which may be empty.
ALTER TABLE app.content_revisions
  -- What the site's explorer groups it under. It is listed with others in the explorer's block, with commas between.
  ADD COLUMN theme     text CHECK (theme ~ '^[^\s,"{}]([^,"{}]*[^\s,"{}])?$' AND length(theme) <= 60),
  -- How it's usually said.
  ADD COLUMN claim     text CHECK (btrim(claim) <> '' AND length(claim) <= 200),
  -- The short answer, in Markdown, and where it all comes from.
  ADD COLUMN answer    text CHECK (btrim(answer) <> '' AND length(answer) <= 3000),
  ADD COLUMN sources   text CHECK (btrim(sources) <> '' AND length(sources) <= 5000),
  -- Words people look for it with that are nowhere else in it.
  ADD COLUMN keywords  text CHECK (btrim(keywords) <> '' AND length(keywords) <= 300),
  -- A doubt has a theme and an answer, and nothing of a page's or an article's; what isn't one has none of these.
  ADD CONSTRAINT content_revisions_doubt CHECK (
    CASE WHEN theme IS NULL
         THEN answer IS NULL AND claim IS NULL AND sources IS NULL AND keywords IS NULL
         ELSE answer IS NOT NULL AND description IS NULL AND happened_on IS NULL AND byline IS NULL
    END);
GRANT INSERT (theme, claim, answer, sources, keywords) ON app.content_revisions TO pauseai_backoffice_app;

-- A doubt's versions are a doubt's, and no other item's are. After the row, so its policies refuse whoever may not
-- write it first: this looks for the item as the caller.
CREATE FUNCTION private.content_revision_kind() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM app.content_items i
                    WHERE i.id = NEW.item_id AND (i.kind = 'doubt') = (NEW.theme IS NOT NULL)) THEN
      RAISE EXCEPTION 'a doubt has a theme and an answer, and nothing else does'
        USING ERRCODE = 'check_violation', HINT = 'doubt';
    END IF;
    RETURN NULL;
  END
  $$;
CREATE TRIGGER kind AFTER INSERT ON app.content_revisions
  FOR EACH ROW EXECUTE FUNCTION private.content_revision_kind();

-- A writing assistant writes them as it does the pages (ADR-0008): drafts, for a person to publish. They are never
-- signed (above), so it still sees no byline.
ALTER POLICY assistant_read ON app.content_items
  USING ((SELECT private.assistant_can('redaccion', 'publicacion')) AND kind IN ('page', 'doubt'));
ALTER POLICY assistant_insert ON app.content_items
  WITH CHECK ((SELECT private.assistant_can('redaccion', 'publicacion')) AND kind IN ('page', 'doubt'));

-- What the site shows at an address, with a doubt's own fields. Its search words are the explorer's alone.
DROP FUNCTION private.published_content(text);
CREATE FUNCTION private.published_content(content_path text)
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
           r.theme, r.claim, r.answer, r.sources
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
     WHERE i.path = published_content.content_path
  $$;

-- Every published doubt with its short answer, for the site to be looked through.
CREATE FUNCTION private.published_doubts()
  RETURNS TABLE (
    path text,
    title text,
    theme text,
    claim text,
    answer text,
    keywords text,
    has_more boolean
  )
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT i.path, r.title, r.theme, r.claim, r.answer, r.keywords, btrim(r.body) <> ''
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
     WHERE i.kind = 'doubt'
     ORDER BY i.path
  $$;

REVOKE ALL ON FUNCTION private.published_content(text), private.published_doubts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.published_content(text), private.published_doubts()
  TO pauseai_backoffice_public;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

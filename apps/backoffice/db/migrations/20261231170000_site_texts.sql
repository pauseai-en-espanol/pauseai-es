-- migrate:up

-- The site's short texts in its other languages (ADR-0005 of the repository): the menu, the footer, the home page, the
-- notices, the themes and what is seen in the pictures. Each is kept by its words in Spanish, so the menu is arranged
-- once for all, and one whose Spanish changes has none until someone gives it one. What someone is working on and what
-- the site shows are two rows: only Publicación writes the second.
CREATE TABLE app.site_texts (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  language    text NOT NULL REFERENCES app.site_languages (language),
  published   boolean NOT NULL DEFAULT false,
  -- As long as the longest of the home page's texts.
  spanish     text NOT NULL CHECK (btrim(spanish) <> '' AND length(spanish) <= 10000),
  text        text NOT NULL CHECK (btrim(text) <> '' AND length(text) <= 10000),
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  uuid,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
-- By what they come to: the words may be longer than an index takes.
CREATE UNIQUE INDEX site_texts_one ON app.site_texts (language, published, md5(spanish));

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_texts
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.site_texts
  FOR EACH ROW EXECUTE FUNCTION private.audit();

ALTER TABLE app.site_texts ENABLE ROW LEVEL SECURITY;
CREATE POLICY site_texts_select ON app.site_texts FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY site_texts_insert ON app.site_texts FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('publicacion'))
              OR (NOT published AND (SELECT private.staff_can('redaccion'))));
CREATE POLICY site_texts_update ON app.site_texts FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('publicacion'))
         OR (NOT published AND (SELECT private.staff_can('redaccion'))));
CREATE POLICY site_texts_delete ON app.site_texts FOR DELETE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('publicacion'))
         OR (NOT published AND (SELECT private.staff_can('redaccion'))));
GRANT SELECT, INSERT (language, published, spanish, text), UPDATE (text), DELETE
  ON app.site_texts TO pauseai_backoffice_app;

-- What the site says in a language it's offered in, by its words in Spanish.
CREATE FUNCTION private.site_texts(in_language text) RETURNS TABLE (spanish text, text text)
  LANGUAGE sql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
    SELECT t.spanish, t.text
      FROM app.site_texts t
      JOIN app.site_languages l ON l.language = t.language
     WHERE t.language = site_texts.in_language AND t.published AND l.shown
     ORDER BY t.id
  $$;
REVOKE ALL ON FUNCTION private.site_texts(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.site_texts(text) TO pauseai_backoffice_public;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

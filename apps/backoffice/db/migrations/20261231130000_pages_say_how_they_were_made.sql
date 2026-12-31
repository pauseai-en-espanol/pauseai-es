-- migrate:up

-- The site's pages say how they were made (content spec §3e; Dani, 2026-12-31), in a new version of each that the site
-- shows at once: some had it written by hand at their end, which goes. By nobody, in the audit log.
--
-- Only a page whose latest version is the one the site shows, and that says nothing of it yet: one that someone is
-- changing, or has said it of, is left to them.
DO $$
DECLARE
  -- «✍️*Esta página fue redactada al 100% por un humano*», and as the articles had it.
  by_hand constant text :=
    '\u270D\uFE0F?\*Est[ea] (?:página|documento) fue redactad[oa] al 100% por (?:un humano|humanos)\.?\*\.?';
  page record;
  made uuid;
BEGIN
  FOR page IN
    SELECT i.id AS item, m.written_by, m.translated_by, latest.*
      FROM (VALUES
             -- Their own words said so.
             ('/debate',                     'people', NULL),
             ('/inscripcion',                'people', NULL),
             ('/nosotros',                   'people', NULL),
             ('/pausa',                      'people', NULL),
             ('/riesgos/empleo',             'people', NULL),
             ('/riesgos/la-carrera',         'people', NULL),
             ('/riesgos/noticias-falsas',    'people', NULL),
             -- PauseAI Global's, from English, and compared with it since.
             ('/aprender',                   'people', 'ai_reviewed'),
             ('/encuestas',                  'people', 'ai_reviewed'),
             ('/estrategia-de-comunicacion', 'people', 'ai_reviewed'),
             ('/propuesta',                  'people', 'ai_reviewed'),
             ('/riesgo-existencial',         'people', 'ai_reviewed'),
             ('/urgencia',                   'people', 'ai_reviewed'),
             ('/valores',                    'people', 'ai_reviewed'),
             ('/viabilidad',                 'people', 'ai_reviewed')
             -- The doubts, each a page of its own.
             UNION ALL
             SELECT path, 'people', NULL FROM app.content_items WHERE kind = 'doubt'
           ) AS m (path, written_by, translated_by)
      JOIN app.content_items i ON i.path = m.path
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN LATERAL (
        SELECT r.id AS revision, r.title, r.description, r.description_shown, r.body, r.happened_on, r.byline,
               r.cover_image, r.cover_x, r.cover_y, r.theme_id, r.theme, r.claim, r.answer, r.sources, r.keywords,
               r.written_by AS said_written, r.translated_by AS said_translated
          FROM app.content_revisions r
         WHERE r.item_id = i.id
         ORDER BY r.created_at DESC, r.id DESC
         LIMIT 1
      ) latest ON latest.revision = p.published_revision_id
     WHERE num_nonnulls(latest.said_written, latest.said_translated) = 0
  LOOP
    -- At the end of a text, with the rule over it if it was alone under one; elsewhere, the line.
    page.body := regexp_replace(page.body, '(?:\n+---)?\n+' || by_hand || '\s*$', '');
    page.body := regexp_replace(page.body, by_hand || '\n+', '');
    -- What one page said of all the others isn't so any more.
    page.body := replace(page.body,
      'Al final de cada página de esta web encontrarás detalles sobre cómo se redactaron los textos. Las páginas que no '
      'incluyen dicha información son traducciones automáticas de contenidos de PauseAI en inglés.',
      'Bajo el título de cada página de esta web encontrarás detalles sobre cómo se redactó el texto y, si es una '
      'traducción, cómo se tradujo.');

    INSERT INTO app.content_revisions
           (item_id, title, description, description_shown, body, happened_on, byline, cover_image, cover_x, cover_y,
            theme_id, theme, claim, answer, sources, keywords, written_by, translated_by)
    VALUES (page.item, page.title, page.description, page.description_shown, page.body, page.happened_on, page.byline,
            page.cover_image, page.cover_x, page.cover_y, page.theme_id, page.theme, page.claim, page.answer,
            page.sources, page.keywords, page.written_by, page.translated_by)
    RETURNING id INTO made;
    UPDATE app.content_publications SET published_revision_id = made WHERE item_id = page.item;
  END LOOP;
END
$$;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

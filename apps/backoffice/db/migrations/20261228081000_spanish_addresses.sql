-- migrate:up

-- The site's pages have their addresses in Spanish (pauseai-es PLAN D12). Those kept from the current site came with
-- its English ones, which people have linked to for years: moving each page leaves its old address redirecting to the
-- new one (private.content_moved). By nobody, in the audit log.
--
-- A page that isn't there, or whose new address is taken, is left as it is: someone moved it first.
UPDATE app.content_items i
   SET path = m.new_path
  FROM (VALUES
         ('/counterarguments',  '/contraargumentos'),
         ('/feasibility',       '/viabilidad'),
         ('/learn',             '/aprender'),
         ('/polls-and-surveys', '/encuestas'),
         ('/privacy',           '/privacidad'),
         ('/proposal',          '/propuesta'),
         ('/terms',             '/terminos'),
         ('/urgency',           '/urgencia'),
         ('/xrisk',             '/riesgo-existencial'),
         ('/riesgos/fake-news', '/riesgos/noticias-falsas')
       ) AS m (old_path, new_path)
 WHERE i.path = m.old_path
   AND NOT EXISTS (SELECT 1 FROM app.content_items other WHERE other.path = m.new_path);

-- The other addresses the current site redirects to pages that are kept: they lead to them here too.
INSERT INTO app.redirects (from_path, to_path)
SELECT m.from_path, m.to_path
  FROM (VALUES
         ('/about',              '/nosotros'),
         ('/about-us',           '/nosotros'),
         ('/people',             '/nosotros'),
         ('/join',               '/inscripcion'),
         ('/risks',              '/riesgos'),
         ('/dangers',            '/riesgos'),
         ('/polls',              '/encuestas'),
         ('/surveys',            '/encuestas'),
         ('/riesgos/secretismo', '/riesgos/la-carrera')
       ) AS m (from_path, to_path)
 WHERE EXISTS (SELECT 1 FROM app.content_items i WHERE i.path = m.to_path)
   AND NOT EXISTS (SELECT 1 FROM app.content_items i WHERE i.path = m.from_path)
ON CONFLICT (from_path) DO NOTHING;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

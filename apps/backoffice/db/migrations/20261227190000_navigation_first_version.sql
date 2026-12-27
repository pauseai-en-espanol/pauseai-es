-- migrate:up

-- The site's menu, footer and channels as they are today become the first published version, so the backoffice alone
-- says what they are (content spec §3b, PLAN R108): until now the site showed these same links from its code, while
-- nobody had published. A release after this one empties them there.
--
-- Nothing where a version is published already. Where one is only saved, it stays the draft: this one goes before it,
-- which is why its date is written here and not stamped. By nobody, in the versions and in the audit log.
ALTER TABLE app.site_navigation_revisions DISABLE TRIGGER stamp;

WITH first AS (
  INSERT INTO app.site_navigation_revisions (document, created_at)
  SELECT $menu$
    {
      "menu": [
        {"label": "Noticias", "url": "https://pauseaispanish.substack.com"},
        {
          "label": "Más info",
          "links": [
            {"label": "Presentaciones", "url": "https://pauseai.es/presentaciones/"},
            {"label": "Podcast", "url": "https://www.youtube.com/@pauseai-es"}
          ]
        },
        {
          "label": "Actúa",
          "highlighted": true,
          "links": [
            {"label": "Eventos", "url": "https://lu.ma/pauseai-es"},
            {"label": "¡Haz tu camiseta!", "url": "https://merchandise.pauseai.es/"},
            {"label": "Dona", "url": "https://pauseai.info/donate"}
          ]
        }
      ],
      "footer": {
        "button": null,
        "columns": [
          {
            "label": "Actúa",
            "links": [
              {"label": "Dona", "url": "https://pauseai.info/donate"},
              {"label": "¡Haz tu camiseta!", "url": "https://merchandise.pauseai.es/"}
            ]
          }
        ]
      },
      "channels": [
        {"channel": "email", "url": "mailto:contacto@pauseai.es"},
        {"channel": "whatsapp", "url": "https://chat.whatsapp.com/KEgD22LEo6xEVvjH4fD8br"},
        {"channel": "discord", "url": "https://discord.gg/2XXWXvErfA"},
        {"channel": "x", "url": "https://x.com/pauseai_es"},
        {"channel": "linkedin", "url": "https://www.linkedin.com/company/pauseai-en-espa%C3%B1ol/"},
        {"channel": "tiktok", "url": "https://www.tiktok.com/@pauseai_es"},
        {"channel": "instagram", "url": "https://www.instagram.com/pauseai_es/"},
        {"channel": "youtube", "url": "https://www.youtube.com/@pauseai-es"},
        {"channel": "substack", "url": "https://pauseaispanish.substack.com/"},
        {"channel": "mastodon", "url": "https://mastodon.social/@pauseai_es"},
        {"channel": "spotify", "url": "https://open.spotify.com/show/59tP3Q3B4MS70s58IKnvVe"}
      ]
    }
  $menu$::jsonb,
         coalesce((SELECT min(r.created_at) FROM app.site_navigation_revisions r), now()) - interval '1 second'
   WHERE NOT EXISTS (SELECT 1 FROM app.site_navigation_publication)
  RETURNING id
)
INSERT INTO app.site_navigation_publication (revision_id) SELECT id FROM first;

ALTER TABLE app.site_navigation_revisions ENABLE TRIGGER stamp;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

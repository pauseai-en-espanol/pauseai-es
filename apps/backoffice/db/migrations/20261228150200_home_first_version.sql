-- migrate:up

-- The home page as it was agreed (content spec §3c, PLAN R113) becomes its first published version, with the feeds its
-- blocks show: the site stops having any of its words in its code in the same release. By nobody, in the version and in
-- the audit log. Its pages are named by their address, and by id where there's such a page; where there isn't, as in a
-- database without the site's content, by its public address.
DO $migration$
DECLARE
  letter uuid;
  videos uuid;
  shorts uuid;
  events uuid;
  revision uuid;
  page record;
  document text := $home$
    {
      "blocks": [
        {
          "type": "hero",
          "kicker": "PauseAI en Español",
          "title": "Súmate al movimiento para pausar la IA",
          "lead": "Pedimos una pausa internacional en el desarrollo de la IA más potente, hasta que sepamos cómo hacerla segura.",
          "buttons": [
            {"label": "Únete", "page": "/inscripcion", "highlighted": true},
            {"label": "Dona", "url": "https://pauseai.info/donate"}
          ]
        },
        {
          "type": "cards",
          "title": "",
          "columns": 3,
          "cards": [
            {
              "kicker": "01 / El problema",
              "title": "Nos arriesgamos a perder el control",
              "text": "La IA puede tener enormes beneficios, pero también podría erosionar nuestra democracia, desestabilizar nuestra economía y servir para crear potentes ciberarmas.",
              "link": {"label": "Conoce los riesgos", "page": "/riesgos"}
            },
            {
              "kicker": "02 / La propuesta",
              "title": "Necesitamos una pausa",
              "text": "Detener el desarrollo de los sistemas de IA general más potentes hasta que sepamos cómo hacerlos seguros. Esto tiene que ocurrir a nivel internacional, y tiene que ocurrir pronto.",
              "link": {"label": "Lee la propuesta", "page": "/pausa"}
            },
            {
              "kicker": "03 / Qué puedes hacer",
              "title": "Tú puedes ayudar",
              "text": "Demasiada poca gente está bien informada sobre los posibles riesgos de la IA. Informa a otras personas y ayuda a detener esta carrera al abismo.",
              "link": {"label": "Pasa a la acción", "page": "/inscripcion"}
            }
          ]
        },
        {
          "type": "events",
          "title": "Próximos eventos",
          "feeds": ["feed:events"],
          "count": 3,
          "look": "list",
          "columns": 3,
          "photo": true,
          "feedLinks": false,
          "link": {"label": "Ver el calendario", "url": "https://luma.com/pauseai-es"},
          "empty": ""
        },
        {
          "type": "news",
          "title": "Últimas noticias",
          "feeds": ["feed:letter", "feed:videos", "feed:shorts"],
          "count": 6,
          "look": "carousel",
          "columns": 3,
          "photo": true,
          "feedLinks": true,
          "link": null,
          "order": "turns",
          "date": true,
          "summary": false
        },
        {
          "type": "quotes",
          "title": "Qué dicen quienes la conocen",
          "columns": 1,
          "quotes": [
            {
              "text": "Si tomas en serio el riesgo existencial, como lo hago yo ahora, podría ser muy sensato dejar de desarrollar estas cosas.",
              "who": "Geoffrey Hinton",
              "role": "Ganador del premio Nobel y «padre de la IA»"
            },
            {
              "text": "La IA descontrolada puede ser peligrosa para toda la humanidad. Prohibir los sistemas de IA poderosos (digamos más allá de las capacidades de GPT-4) que se les da autonomía y agencia sería un buen comienzo.",
              "who": "Yoshua Bengio",
              "role": "Ganador del premio Turing de IA"
            },
            {
              "text": "Mitigar el riesgo de extinción de la IA debe ser una prioridad global junto con otros riesgos a escala social como las pandemias y la guerra nuclear.",
              "who": "Declaración sobre el riesgo de IA",
              "role": "Firmada por cientos de expertos"
            },
            {
              "text": "Si seguimos [con nuestro enfoque actual], eventualmente perderemos el control sobre las máquinas.",
              "who": "Stuart Russell",
              "role": "Autor del manual de referencia sobre IA"
            }
          ]
        },
        {
          "type": "stats",
          "title": "",
          "columns": 2,
          "stats": [
            {
              "figure": "86 %",
              "text": "de los investigadores de IA encuestados considera importante el problema de control",
              "source": {"label": "AI Impacts, 2023", "page": "/encuestas"}
            },
            {
              "figure": "72 %",
              "text": "de la ciudadanía de Estados Unidos quiere que la IA vaya más despacio",
              "source": {"label": "YouGov, 2023", "page": "/encuestas"}
            }
          ]
        },
        {
          "type": "press",
          "title": "Han hablado de PauseAI",
          "outlets": [
            {
              "name": "Time",
              "url": "https://time.com/6295879/ai-pause-is-humanitys-best-bet-for-preventing-extinction/"
            },
            {"name": "Wired", "url": "https://www.wired.com/story/pause-ai-existential-risk/"},
            {
              "name": "The Verge",
              "url": "https://www.theverge.com/2023/5/24/23735982/sam-altman-openai-superintelligent-benefits-talk-london-ucl-protests"
            },
            {
              "name": "Bloomberg",
              "url": "https://www.bloomberg.com/news/newsletters/2024-02-13/ai-protest-at-openai-hq-in-san-francisco-focuses-on-military-work"
            },
            {
              "name": "Fortune",
              "url": "https://fortune.com/2023/05/24/openai-ceo-sam-altman-credits-elon-musk-with-teaching-him-the-importance-of-deep-tech-investing-but-he-has-no-interest-in-living-on-mars/"
            },
            {
              "name": "Politico",
              "url": "https://www.politico.eu/article/microsoft-brussels-elon-musk-anti-ai-protesters-well-five-of-them-descend-on-brussels/"
            }
          ]
        },
        {
          "type": "letter",
          "title": "Suscríbete a nuestro boletín",
          "text": "Mantente al día sobre nuestros esfuerzos por una IA segura.",
          "link": {"label": "Suscribirse", "url": "https://pauseaispanish.substack.com/subscribe"}
        }
      ]
    }
  $home$;
BEGIN
  INSERT INTO app.site_feeds (kind, name, url, source_url)
  VALUES ('substack', 'Boletín', 'https://pauseaispanish.substack.com', 'https://pauseaispanish.substack.com/feed')
  RETURNING id INTO letter;
  INSERT INTO app.site_feeds (kind, name, url, source_url)
  VALUES ('youtube_videos', 'Vídeo', 'https://www.youtube.com/@pauseai-es',
          'https://www.youtube.com/feeds/videos.xml?playlist_id=UULFkFWXrI5RNVTolgtogZZ3Cw')
  RETURNING id INTO videos;
  INSERT INTO app.site_feeds (kind, name, url, source_url)
  VALUES ('youtube_shorts', 'Short', 'https://www.youtube.com/@pauseai-es',
          'https://www.youtube.com/feeds/videos.xml?playlist_id=UUSHkFWXrI5RNVTolgtogZZ3Cw')
  RETURNING id INTO shorts;
  INSERT INTO app.site_feeds (kind, name, url, source_url)
  VALUES ('luma', 'Eventos', 'https://luma.com/pauseai-es',
          'https://api.lu.ma/calendar/get-items?calendar_api_id=cal-WkYLEl4u2moAjGV&period=future')
  RETURNING id INTO events;

  document := replace(document, 'feed:letter', letter::text);
  document := replace(document, 'feed:videos', videos::text);
  document := replace(document, 'feed:shorts', shorts::text);
  document := replace(document, 'feed:events', events::text);
  FOR page IN
    SELECT named.path, i.id
      FROM unnest(ARRAY['/inscripcion', '/riesgos', '/pausa', '/encuestas']) AS named (path)
      LEFT JOIN app.content_items i ON i.path = named.path
  LOOP
    document := replace(document, format('"page": "%s"', page.path),
      CASE WHEN page.id IS NULL THEN format('"url": "https://pauseai.es%s"', page.path)
           ELSE format('"page": "%s"', page.id) END);
  END LOOP;

  INSERT INTO app.site_home_revisions (document) VALUES (document::jsonb) RETURNING id INTO revision;
  INSERT INTO app.site_home_publication (revision_id) VALUES (revision);
END
$migration$;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

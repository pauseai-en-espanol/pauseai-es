-- migrate:up

-- Whether the links of what the site shows to other sites still lead somewhere (content spec §4), looked at by a job
-- each night: every one once a week, and the new and the missing ones each time. Redacción and Publicación read it, to
-- mend them; nobody writes it but the job, and neither the bot nor the writing assistant reads it.

CREATE TABLE app.outside_links (
  -- As a browser writes it, without the part of the page it leads to.
  url         text PRIMARY KEY CHECK (url ~ '^https?://[^\s#]+$' AND length(url) <= 2000),
  checked_at  timestamptz NOT NULL,
  -- `gone`, there's no such page or site; `unclear`, it wouldn't say, as many don't to a program.
  answer      text NOT NULL CHECK (answer IN ('there', 'gone', 'unclear')),
  -- How many times it has been found gone since it was last there, and when the first was. One alone may be a bad night.
  gone_times  integer NOT NULL DEFAULT 0 CHECK (gone_times >= 0),
  gone_since  timestamptz,
  CHECK ((gone_times = 0) = (gone_since IS NULL)),
  CHECK (answer <> 'gone' OR gone_times > 0),
  CHECK (answer <> 'there' OR gone_times = 0)
);

ALTER TABLE app.outside_links ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON app.outside_links TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.outside_links FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));

-- The job's (ADR-0002 §7), without an actor: what the site shows, which is anyone's to read there, for its links to be
-- found in it. A page's or a doubt's texts, or the home page's or the menu's document.
CREATE FUNCTION private.texts_with_links()
  RETURNS TABLE (texts text[], document jsonb)
  LANGUAGE plpgsql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
  BEGIN
    IF private.current_channel() IS NOT NULL THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN QUERY
      SELECT array_remove(ARRAY[r.body, r.answer, r.sources], NULL), NULL::jsonb
        FROM app.content_publications p
        JOIN app.content_revisions r ON r.id = p.published_revision_id
      UNION ALL
      SELECT NULL::text[], v.document
        FROM app.site_home_publication h
        JOIN app.site_home_revisions v ON v.id = h.revision_id
      UNION ALL
      SELECT NULL::text[], v.document
        FROM app.site_navigation_publication n
        JOIN app.site_navigation_revisions v ON v.id = n.revision_id;
  END
  $$;

-- Of the links the site has, those to look at tonight: the new ones, those last found gone, and those not looked at for
-- a week, less half a day so a night that starts early doesn't leave them for the next.
CREATE FUNCTION private.links_to_check(links text[])
  RETURNS SETOF text
  LANGUAGE plpgsql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
  BEGIN
    IF private.current_channel() IS NOT NULL THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN QUERY
      SELECT DISTINCT asked.url
        FROM unnest(links) AS asked (url)
        LEFT JOIN app.outside_links l ON l.url = asked.url
       WHERE l.url IS NULL OR l.gone_times > 0 OR l.checked_at < now() - interval '6 days 12 hours'
       ORDER BY asked.url;
  END
  $$;

-- What the night's look found, `{"https://…": "gone"}`. A link the site no longer has is forgotten.
CREATE FUNCTION private.record_link_checks(links text[], answers jsonb)
  RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  BEGIN
    IF private.current_channel() IS NOT NULL THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    DELETE FROM app.outside_links l WHERE l.url <> ALL (links);
    INSERT INTO app.outside_links AS l (url, checked_at, answer, gone_times, gone_since)
    SELECT found.key, now(), found.value,
           CASE WHEN found.value = 'gone' THEN 1 ELSE 0 END,
           CASE WHEN found.value = 'gone' THEN now() END
      FROM jsonb_each_text(answers) AS found
     WHERE found.key = ANY (links)
    ON CONFLICT (url) DO UPDATE
       SET checked_at = excluded.checked_at,
           answer = excluded.answer,
           -- One that won't say changes nothing of what was known.
           gone_times = CASE excluded.answer WHEN 'there' THEN 0 WHEN 'gone' THEN l.gone_times + 1 ELSE l.gone_times END,
           gone_since = CASE excluded.answer WHEN 'there' THEN NULL
                                             WHEN 'gone' THEN coalesce(l.gone_since, excluded.gone_since)
                                             ELSE l.gone_since END;
  END
  $$;

REVOKE ALL ON FUNCTION private.texts_with_links(), private.links_to_check(text[]),
  private.record_link_checks(text[], jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.texts_with_links(), private.links_to_check(text[]),
  private.record_link_checks(text[], jsonb) TO pauseai_backoffice_app;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

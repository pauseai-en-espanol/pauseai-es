-- migrate:up

-- What the site shows of what is published elsewhere (content spec §3c): the newsletter, the videos, the events. A feed
-- is added, renamed and removed by Publicación, since what it brings is on the site as it comes; Redacción reads them,
-- to choose among them in the home page's blocks. Nobody else reads or writes any of it, admins as such included (PLAN
-- R105), nor the bot, nor the writing assistant.

CREATE TYPE app.feed_kind AS ENUM ('youtube_videos', 'youtube_shorts', 'substack', 'luma', 'rss');

-- Never deleted: versions of the home page name them by id. One no longer wanted is removed, and the site drops what it
-- brought; added again, it's the same one.
CREATE TABLE app.site_feeds (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  kind        app.feed_kind NOT NULL,
  -- What a visitor reads over each of its things.
  name        text NOT NULL CHECK (btrim(name) = name AND name <> '' AND length(name) <= 40),
  -- Its own page, where a visitor is led to see the rest.
  url         text NOT NULL CHECK (url ~ '^https://[^\s]+$' AND length(url) <= 500),
  -- What the API reads.
  source_url  text NOT NULL UNIQUE CHECK (source_url ~ '^https://[^\s]+$' AND length(source_url) <= 500),
  removed     boolean NOT NULL DEFAULT false,
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  uuid,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- What each feed had when it was last read well: a copy, replaced by the next reading through
-- private.record_feed_read alone. Its pictures are the API's own, small and drawn anew, never the file it was given.
CREATE TABLE app.site_feed_items (
  id             uuid PRIMARY KEY DEFAULT uuidv7(),
  feed_id        uuid NOT NULL REFERENCES app.site_feeds (id),
  -- The feed's own name for it, the same from one reading to the next.
  key            text NOT NULL CHECK (key <> '' AND length(key) <= 500),
  title          text NOT NULL CHECK (btrim(title) <> '' AND length(title) <= 300),
  url            text NOT NULL CHECK (url ~ '^https://[^\s]+$' AND length(url) <= 1000),
  summary        text CHECK (length(summary) <= 500),
  -- When it was published or, an event, when it starts.
  happens_at     timestamptz NOT NULL,
  ends_at        timestamptz,
  place          text CHECK (length(place) <= 200),
  -- The picture, and the address it was drawn from.
  image_url      text CHECK (length(image_url) <= 2000),
  image          bytea CHECK (octet_length(image) <= 300000),
  image_version  text GENERATED ALWAYS AS (left(encode(sha256(image), 'hex'), 16)) STORED,
  UNIQUE (feed_id, key)
);

-- The things of a feed's that Publicación doesn't want on the site, by the feed's name for each: it stays hidden
-- however many times the feed is read.
CREATE TABLE app.site_feed_hidden_items (
  feed_id    uuid NOT NULL REFERENCES app.site_feeds (id),
  key        text NOT NULL CHECK (key <> '' AND length(key) <= 500),
  hidden_by  uuid,
  hidden_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (feed_id, key)
);

-- How each feed's last reading went, for Fuentes to say. `problem`, the API's name for what went wrong; the site goes on
-- with what the last good one brought.
CREATE TABLE app.site_feed_reads (
  feed_id       uuid PRIMARY KEY REFERENCES app.site_feeds (id),
  read_at       timestamptz NOT NULL,
  succeeded_at  timestamptz,
  problem       text CHECK (problem ~ '^[a-zA-Z]{1,40}$')
);

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_feeds
  FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.site_feeds
  FOR EACH ROW EXECUTE FUNCTION private.audit();
CREATE TRIGGER stamp BEFORE INSERT ON app.site_feed_hidden_items
  FOR EACH ROW EXECUTE FUNCTION private.stamp('hidden_by', 'hidden_at');
CREATE TRIGGER audit AFTER INSERT OR UPDATE OR DELETE ON app.site_feed_hidden_items
  FOR EACH ROW EXECUTE FUNCTION private.audit();

ALTER TABLE app.site_feeds ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (kind, name, url, source_url), UPDATE (name, removed) ON app.site_feeds TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.site_feeds FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY publicacion_insert ON app.site_feeds FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('publicacion')));
CREATE POLICY publicacion_update ON app.site_feeds FOR UPDATE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('publicacion')))
  WITH CHECK ((SELECT private.staff_can('publicacion')));

ALTER TABLE app.site_feed_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON app.site_feed_items TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.site_feed_items FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));

ALTER TABLE app.site_feed_hidden_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT (feed_id, key), DELETE ON app.site_feed_hidden_items TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.site_feed_hidden_items FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));
CREATE POLICY publicacion_insert ON app.site_feed_hidden_items FOR INSERT TO pauseai_backoffice_app
  WITH CHECK ((SELECT private.staff_can('publicacion')));
CREATE POLICY publicacion_delete ON app.site_feed_hidden_items FOR DELETE TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('publicacion')));

ALTER TABLE app.site_feed_reads ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON app.site_feed_reads TO pauseai_backoffice_app;
CREATE POLICY content_read ON app.site_feed_reads FOR SELECT TO pauseai_backoffice_app
  USING ((SELECT private.staff_can('redaccion', 'publicacion')));

-- The reading (ADR-0002 §7), by the job or by the API once it has checked who asks: without an actor either way, and on
-- these tables alone. What there is to read: every feed, or one, with the pictures it has already, by the address each
-- was drawn from, so none is fetched twice.
CREATE FUNCTION private.feeds_to_read(only_feed uuid DEFAULT NULL)
  RETURNS TABLE (id uuid, kind text, source_url text, images jsonb)
  LANGUAGE plpgsql STABLE SECURITY DEFINER
  SET search_path = ''
  AS $$
  BEGIN
    IF private.current_channel() IS NOT NULL THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN QUERY
      SELECT f.id, f.kind::text, f.source_url,
             coalesce((SELECT jsonb_object_agg(i.key, i.image_url) FROM app.site_feed_items i
                        WHERE i.feed_id = f.id AND i.image IS NOT NULL), '{}'::jsonb)
        FROM app.site_feeds f
       WHERE NOT f.removed AND (only_feed IS NULL OR f.id = only_feed)
       ORDER BY f.id;
  END
  $$;

-- What a reading brought, all the feed has now, or the problem it met, which changes nothing the site shows. A picture
-- comes as base64 when it's new; without it, one drawn from the same address stays. Whether anything changed, for the
-- site to be told.
CREATE FUNCTION private.record_feed_read(feed uuid, failure text, things jsonb)
  RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = ''
  AS $$
  DECLARE
    gone bigint;
    written bigint;
  BEGIN
    IF private.current_channel() IS NOT NULL THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF (failure IS NULL) = (things IS NULL)
       OR (things IS NOT NULL AND (jsonb_typeof(things) <> 'array' OR jsonb_array_length(things) > 50)) THEN
      RAISE EXCEPTION 'either a problem or up to 50 things' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    -- One reading of a feed at a time; nothing of one removed meanwhile.
    PERFORM 1 FROM app.site_feeds f WHERE f.id = feed AND NOT f.removed FOR UPDATE;
    IF NOT FOUND THEN
      RETURN false;
    END IF;

    INSERT INTO app.site_feed_reads AS r (feed_id, read_at, succeeded_at, problem)
    VALUES (feed, now(), CASE WHEN failure IS NULL THEN now() END, failure)
    ON CONFLICT (feed_id) DO UPDATE
       SET read_at = excluded.read_at, succeeded_at = coalesce(excluded.succeeded_at, r.succeeded_at),
           problem = excluded.problem;
    IF failure IS NOT NULL THEN
      RETURN false;
    END IF;

    DELETE FROM app.site_feed_items i
     WHERE i.feed_id = feed
       AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(things) e WHERE e ->> 'key' = i.key);
    GET DIAGNOSTICS gone = ROW_COUNT;

    INSERT INTO app.site_feed_items AS i
           (feed_id, key, title, url, summary, happens_at, ends_at, place, image_url, image)
    SELECT feed, e.key, e.title, e.url, e.summary, e.at, e."endsAt", e.place, e."imageUrl", decode(e.image, 'base64')
      FROM jsonb_to_recordset(things) AS e (key text, title text, url text, summary text, at timestamptz,
                                           "endsAt" timestamptz, place text, "imageUrl" text, image text)
    ON CONFLICT (feed_id, key) DO UPDATE
       SET title = excluded.title, url = excluded.url, summary = excluded.summary, happens_at = excluded.happens_at,
           ends_at = excluded.ends_at, place = excluded.place, image_url = excluded.image_url,
           image = CASE WHEN excluded.image IS NULL AND i.image_url = excluded.image_url THEN i.image
                        ELSE excluded.image END
     WHERE (i.title, i.url, i.summary, i.happens_at, i.ends_at, i.place, i.image_url)
             IS DISTINCT FROM (excluded.title, excluded.url, excluded.summary, excluded.happens_at, excluded.ends_at,
                               excluded.place, excluded.image_url)
        OR excluded.image IS NOT NULL;
    GET DIAGNOSTICS written = ROW_COUNT;
    RETURN gone + written > 0;
  END
  $$;

REVOKE ALL ON FUNCTION private.feeds_to_read(uuid), private.record_feed_read(uuid, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.feeds_to_read(uuid), private.record_feed_read(uuid, text, jsonb)
  TO pauseai_backoffice_app;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

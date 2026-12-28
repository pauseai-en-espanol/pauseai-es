-- migrate:up

-- The doubts the site answers (content spec §3d): a third kind of content beside pages and articles. On its own, since
-- a new value of a type can't be used in the transaction that adds it.
ALTER TYPE app.content_kind ADD VALUE 'doubt';

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

-- migrate:up

-- Redacción and Publicación, the staff roles of the site's content (pauseai-es ADR-0003 and PLAN D11; content spec
-- §2): Redacción writes, Publicación decides what the site shows, admins do both. Their own migration: a new enum
-- value can't be used in the transaction that adds it, and the next ones' policies name them.
ALTER TYPE app.staff_role ADD VALUE 'redaccion';
ALTER TYPE app.staff_role ADD VALUE 'publicacion';

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

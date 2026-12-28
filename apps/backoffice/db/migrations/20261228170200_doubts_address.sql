-- migrate:up

-- The page of arguments and their answers becomes the doubts' (content spec §3d; Dani, 2026-12-28), which its text
-- explores. Its address and those that led to it lead there (private.content_moved). By nobody, in the audit log.
--
-- Where there's no such page, or something is at the new address already, nothing moves.
UPDATE app.content_items i
   SET path = '/dudas'
 WHERE i.path = '/contraargumentos'
   AND NOT EXISTS (SELECT 1 FROM app.content_items other WHERE other.path = '/dudas');

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

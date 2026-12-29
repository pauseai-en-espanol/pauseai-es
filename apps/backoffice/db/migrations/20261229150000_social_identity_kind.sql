-- migrate:up

-- Someone's profile on a social network as a contact detail, next to phone, email and Discord (PLAN R123). Its own
-- migration, as Discord's was: a new enum value can't be used in the transaction that adds it, and the next
-- migration's check uses it.
ALTER TYPE app.identity_kind ADD VALUE 'social';

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

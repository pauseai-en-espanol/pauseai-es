-- migrate:up

-- Emails to members (ADR-0007; member emails spec §3, step E1): a person's history says when an email went to them,
-- and a "no" to email may come from the link at the end of one. Their own migration: a new enum value can't be used in
-- the transaction that adds it, and the next migration's functions use both.
ALTER TYPE app.event_kind ADD VALUE 'emailed';
ALTER TYPE app.source_kind ADD VALUE 'unsubscribe';

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

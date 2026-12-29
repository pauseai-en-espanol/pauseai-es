-- migrate:up

-- Two entries written and posted at once no longer stop each other. Writing a draft holds its year's row as a foreign
-- key does (FOR KEY SHARE), and posting it locked that row whole (migration journal), so each waited for the other's
-- draft until the database refused one. The lock that is enough still makes a posting wait for another in the same
-- year, for its number, but not for a draft. Nothing else of the function changes.
CREATE OR REPLACE FUNCTION private.journal_entry_rules() RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  DECLARE
    entry_year integer;
    debits bigint;
    credits bigint;
    line_count integer;
    original app.journal_entries;
  BEGIN
    IF TG_OP = 'DELETE' THEN
      IF OLD.status = 'posted' THEN
        RAISE EXCEPTION 'a posted entry is never deleted: reverse it' USING ERRCODE = 'restrict_violation';
      END IF;
      RETURN OLD;
    END IF;
    IF TG_OP = 'UPDATE' AND OLD.status = 'posted' THEN
      RAISE EXCEPTION 'a posted entry never changes: reverse it' USING ERRCODE = 'restrict_violation';
    END IF;
    IF TG_OP = 'INSERT' AND NEW.status <> 'draft' THEN
      RAISE EXCEPTION 'an entry is written as a draft, then posted' USING ERRCODE = 'restrict_violation';
    END IF;
    NEW.number := NULL;
    NEW.posted_by := NULL;
    NEW.posted_at := NULL;
    IF NEW.status = 'draft' THEN
      RETURN NEW;
    END IF;

    SELECT coalesce(sum(l.debit_cents), 0), coalesce(sum(l.credit_cents), 0), count(*)
      INTO debits, credits, line_count
      FROM app.journal_lines l WHERE l.entry_id = NEW.id;
    -- Both sides more than zero follows: every line has one side more than zero.
    IF line_count < 2 OR debits <> credits THEN
      RAISE EXCEPTION 'a posted entry balances, with two lines or more'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'journal_entries_balanced';
    END IF;

    IF NEW.reverses IS NOT NULL THEN
      SELECT * INTO original FROM app.journal_entries e WHERE e.id = NEW.reverses;
      IF original.status IS DISTINCT FROM 'posted' OR original.kind IN ('reversal', 'opening', 'closing')
         OR NEW.entry_date < original.entry_date THEN
        RAISE EXCEPTION 'a reversal corrects a posted entry of a form, on its date or later'
          USING ERRCODE = 'check_violation', CONSTRAINT = 'journal_entries_reversal';
      END IF;
      IF EXISTS (
        (SELECT l.account_id, l.project_id, l.debit_cents, l.credit_cents
           FROM app.journal_lines l WHERE l.entry_id = NEW.id
         EXCEPT ALL
         SELECT l.account_id, l.project_id, l.credit_cents, l.debit_cents
           FROM app.journal_lines l WHERE l.entry_id = original.id)
        UNION ALL
        (SELECT l.account_id, l.project_id, l.credit_cents, l.debit_cents
           FROM app.journal_lines l WHERE l.entry_id = original.id
         EXCEPT ALL
         SELECT l.account_id, l.project_id, l.debit_cents, l.credit_cents
           FROM app.journal_lines l WHERE l.entry_id = NEW.id)) THEN
        RAISE EXCEPTION 'a reversal mirrors the lines of the entry it reverses'
          USING ERRCODE = 'check_violation', CONSTRAINT = 'journal_entries_reversal';
      END IF;
    END IF;

    entry_year := extract(year FROM NEW.entry_date)::integer;
    -- Not FOR UPDATE, which would also wait for whoever has written a draft of the year and is about to post it.
    PERFORM 1 FROM app.fiscal_years y WHERE y.year = entry_year FOR NO KEY UPDATE;
    SELECT coalesce(max(e.number), 0) + 1 INTO NEW.number
      FROM app.journal_entries e WHERE e.fiscal_year = entry_year;
    NEW.posted_by := private.current_user_id();
    NEW.posted_at := now();
    RETURN NEW;
  END
  $$;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

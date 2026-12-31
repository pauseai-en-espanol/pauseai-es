-- migrate:up

-- Today is Spain's (data model spec, conventions). These two took the session's, which is UTC's: from midnight there to
-- one in the morning, two in summer, today's date was still the future, and an article of the day wasn't saved nor a
-- year closed. Nothing else in them changes.
CREATE OR REPLACE FUNCTION private.content_revision_rules()
  RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  BEGIN
    IF NEW.happened_on > (now() AT TIME ZONE 'Europe/Madrid')::date THEN
      RAISE EXCEPTION 'an article''s day can''t be in the future' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END
  $$;

CREATE OR REPLACE FUNCTION private.fiscal_year_rules()
  RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
  AS $$
  DECLARE
    result_account uuid;
    entry uuid;
    account uuid;
    balance bigint;
    total bigint := 0;
  BEGIN
    IF TG_OP = 'INSERT' THEN
      IF EXISTS (SELECT 1 FROM app.fiscal_years)
         AND NEW.year IS DISTINCT FROM (SELECT max(y.year) + 1 FROM app.fiscal_years y) THEN
        RAISE EXCEPTION 'a fiscal year opens right after the last one'
          USING ERRCODE = 'check_violation', CONSTRAINT = 'fiscal_years_consecutive';
      END IF;
      RETURN NEW;
    END IF;

    IF OLD.status = 'closed' THEN
      RAISE EXCEPTION 'fiscal year % is closed for good', OLD.year USING ERRCODE = 'restrict_violation';
    END IF;
    IF NEW.status = 'open' THEN
      RETURN NEW;
    END IF;

    -- Closing. The table's checks want the assembly's date, after the year; it can't be in the future either.
    IF NEW.assembly_on > (now() AT TIME ZONE 'Europe/Madrid')::date THEN
      RAISE EXCEPTION 'a year closes after the assembly that approved it has met'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'fiscal_years_assembly_on';
    END IF;
    IF EXISTS (SELECT 1 FROM app.fiscal_years y WHERE y.year < OLD.year AND y.status = 'open') THEN
      RAISE EXCEPTION 'the years before % close first', OLD.year
        USING ERRCODE = 'check_violation', CONSTRAINT = 'fiscal_years_in_order';
    END IF;
    IF EXISTS (SELECT 1 FROM app.journal_entries e WHERE e.fiscal_year = OLD.year AND e.status = 'draft') THEN
      RAISE EXCEPTION 'a year with drafts doesn''t close: post or delete them'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'fiscal_years_drafts';
    END IF;
    SELECT a.id INTO result_account FROM app.ledger_accounts a WHERE a.year_result;
    IF result_account IS NULL THEN
      RAISE EXCEPTION 'the chart has no account for the year''s result'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'fiscal_years_result_account';
    END IF;

    -- The closing entry: each income and expense account back to zero, the difference to the year's result.
    entry := NULL;
    FOR account, balance IN
      SELECT l.account_id, sum(l.debit_cents - l.credit_cents)
        FROM app.journal_lines l
        JOIN app.journal_entries e ON e.id = l.entry_id
        JOIN app.ledger_accounts a ON a.id = l.account_id
       WHERE e.fiscal_year = OLD.year AND e.status = 'posted' AND a.kind IN ('income', 'expense')
       GROUP BY l.account_id
      HAVING sum(l.debit_cents - l.credit_cents) <> 0
    LOOP
      IF entry IS NULL THEN
        INSERT INTO app.journal_entries (entry_date, description, kind)
        VALUES (make_date(OLD.year, 12, 31), 'Regularización del ejercicio ' || OLD.year, 'closing')
        RETURNING id INTO entry;
      END IF;
      INSERT INTO app.journal_lines (entry_id, account_id, debit_cents, credit_cents)
      VALUES (entry, account, greatest(-balance, 0), greatest(balance, 0));
      total := total + balance;
    END LOOP;
    IF entry IS NOT NULL THEN
      IF total <> 0 THEN
        INSERT INTO app.journal_lines (entry_id, account_id, debit_cents, credit_cents)
        VALUES (entry, result_account, greatest(total, 0), greatest(-total, 0));
      END IF;
      UPDATE app.journal_entries SET status = 'posted' WHERE id = entry;
    END IF;

    -- The next year, with what the balance sheet's accounts hold carried forward.
    IF NOT EXISTS (SELECT 1 FROM app.fiscal_years y WHERE y.year = OLD.year + 1) THEN
      INSERT INTO app.fiscal_years (year) VALUES (OLD.year + 1);
    END IF;
    entry := NULL;
    FOR account, balance IN
      SELECT l.account_id, sum(l.debit_cents - l.credit_cents)
        FROM app.journal_lines l
        JOIN app.journal_entries e ON e.id = l.entry_id
        JOIN app.ledger_accounts a ON a.id = l.account_id
       WHERE e.fiscal_year = OLD.year AND e.status = 'posted' AND a.kind IN ('asset', 'liability', 'equity')
       GROUP BY l.account_id
      HAVING sum(l.debit_cents - l.credit_cents) <> 0
    LOOP
      IF entry IS NULL THEN
        INSERT INTO app.journal_entries (entry_date, description, kind)
        VALUES (make_date(OLD.year + 1, 1, 1), 'Apertura del ejercicio ' || (OLD.year + 1), 'opening')
        RETURNING id INTO entry;
      END IF;
      INSERT INTO app.journal_lines (entry_id, account_id, debit_cents, credit_cents)
      VALUES (entry, account, greatest(balance, 0), greatest(-balance, 0));
    END LOOP;
    IF entry IS NOT NULL THEN
      UPDATE app.journal_entries SET status = 'posted' WHERE id = entry;
    END IF;

    NEW.closed_at := now();
    NEW.closed_by := private.current_user_id();
    RETURN NEW;
  END
  $$;

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

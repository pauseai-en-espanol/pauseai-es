--
-- PostgreSQL database dump
--

\restrict schema

-- Dumped from database version 19.0 (Debian 19.0-2.pgdg13+1)
-- Dumped by pg_dump version 19.0 (Debian 19.0-2.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: app; Type: SCHEMA; Schema: -; Owner: pauseai_backoffice_owner
--

CREATE SCHEMA app;


ALTER SCHEMA app OWNER TO pauseai_backoffice_owner;

--
-- Name: auth; Type: SCHEMA; Schema: -; Owner: pauseai_backoffice_owner
--

CREATE SCHEMA auth;


ALTER SCHEMA auth OWNER TO pauseai_backoffice_owner;

--
-- Name: SCHEMA auth; Type: COMMENT; Schema: -; Owner: pauseai_backoffice_owner
--

COMMENT ON SCHEMA auth IS 'Better Auth''s tables: only pauseai_backoffice_auth reaches them (ADR-0002)';


--
-- Name: extensions; Type: SCHEMA; Schema: -; Owner: pauseai_backoffice_owner
--

CREATE SCHEMA extensions;


ALTER SCHEMA extensions OWNER TO pauseai_backoffice_owner;

--
-- Name: private; Type: SCHEMA; Schema: -; Owner: pauseai_backoffice_owner
--

CREATE SCHEMA private;


ALTER SCHEMA private OWNER TO pauseai_backoffice_owner;

--
-- Name: pg_trgm; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;


--
-- Name: EXTENSION pg_trgm; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pg_trgm IS 'text similarity measurement and index searching based on trigrams';


--
-- Name: account_kind; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.account_kind AS ENUM (
    'asset',
    'liability',
    'equity',
    'income',
    'expense'
);


ALTER TYPE app.account_kind OWNER TO pauseai_backoffice_owner;

--
-- Name: availability; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.availability AS ENUM (
    'occasional',
    'under_2h',
    'from_2_to_5h',
    'over_5h'
);


ALTER TYPE app.availability OWNER TO pauseai_backoffice_owner;

--
-- Name: contact_channel; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.contact_channel AS ENUM (
    'whatsapp',
    'phone',
    'video',
    'email',
    'telegram',
    'discord',
    'in_person',
    'other'
);


ALTER TYPE app.contact_channel OWNER TO pauseai_backoffice_owner;

--
-- Name: contact_event_kind; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.contact_event_kind AS ENUM (
    'created',
    'imported',
    'note',
    'stage_changed',
    'owner_changed',
    'status_changed',
    'sent',
    'reviewed',
    'shared'
);


ALTER TYPE app.contact_event_kind OWNER TO pauseai_backoffice_owner;

--
-- Name: contact_outcome; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.contact_outcome AS ENUM (
    'no_answer',
    'replied',
    'left_message',
    'wrong_number',
    'declined'
);


ALTER TYPE app.contact_outcome OWNER TO pauseai_backoffice_owner;

--
-- Name: contact_stage; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.contact_stage AS ENUM (
    'to_contact',
    'contacted',
    'engaged',
    'ally',
    'declined'
);


ALTER TYPE app.contact_stage OWNER TO pauseai_backoffice_owner;

--
-- Name: content_kind; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.content_kind AS ENUM (
    'page',
    'article',
    'doubt'
);


ALTER TYPE app.content_kind OWNER TO pauseai_backoffice_owner;

--
-- Name: counterparty_kind; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.counterparty_kind AS ENUM (
    'person',
    'organisation'
);


ALTER TYPE app.counterparty_kind OWNER TO pauseai_backoffice_owner;

--
-- Name: entry_kind; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.entry_kind AS ENUM (
    'income',
    'expense',
    'transfer',
    'manual',
    'reversal',
    'opening',
    'closing'
);


ALTER TYPE app.entry_kind OWNER TO pauseai_backoffice_owner;

--
-- Name: entry_status; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.entry_status AS ENUM (
    'draft',
    'posted'
);


ALTER TYPE app.entry_status OWNER TO pauseai_backoffice_owner;

--
-- Name: event_kind; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.event_kind AS ENUM (
    'created',
    'note',
    'contact_attempt',
    'stage_changed',
    'owner_changed',
    'next_action_set',
    'joined',
    'left',
    'reported',
    'imported',
    'merged',
    'profile_updated',
    'form_submitted',
    'emailed'
);


ALTER TYPE app.event_kind OWNER TO pauseai_backoffice_owner;

--
-- Name: feed_kind; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.feed_kind AS ENUM (
    'youtube_videos',
    'youtube_shorts',
    'substack',
    'luma',
    'rss'
);


ALTER TYPE app.feed_kind OWNER TO pauseai_backoffice_owner;

--
-- Name: fiscal_year_status; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.fiscal_year_status AS ENUM (
    'open',
    'closed'
);


ALTER TYPE app.fiscal_year_status OWNER TO pauseai_backoffice_owner;

--
-- Name: identity_kind; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.identity_kind AS ENUM (
    'email',
    'phone',
    'airtable',
    'discord',
    'social'
);


ALTER TYPE app.identity_kind OWNER TO pauseai_backoffice_owner;

--
-- Name: intake_status; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.intake_status AS ENUM (
    'pending',
    'attached',
    'created',
    'review',
    'conflict',
    'discarded'
);


ALTER TYPE app.intake_status OWNER TO pauseai_backoffice_owner;

--
-- Name: mailing_recipient_status; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.mailing_recipient_status AS ENUM (
    'queued',
    'sending',
    'sent',
    'failed',
    'skipped',
    'unconfirmed'
);


ALTER TYPE app.mailing_recipient_status OWNER TO pauseai_backoffice_owner;

--
-- Name: mailing_status; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.mailing_status AS ENUM (
    'draft',
    'sending',
    'stopped',
    'sent'
);


ALTER TYPE app.mailing_status OWNER TO pauseai_backoffice_owner;

--
-- Name: message_purpose; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.message_purpose AS ENUM (
    'welcome',
    'census_link'
);


ALTER TYPE app.message_purpose OWNER TO pauseai_backoffice_owner;

--
-- Name: organisation_kind; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.organisation_kind AS ENUM (
    'party',
    'union',
    'ngo',
    'university',
    'media',
    'company',
    'public_body',
    'association',
    'other'
);


ALTER TYPE app.organisation_kind OWNER TO pauseai_backoffice_owner;

--
-- Name: source_kind; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.source_kind AS ENUM (
    'airtable',
    'telegram',
    'census',
    'manual',
    'csv',
    'unsubscribe'
);


ALTER TYPE app.source_kind OWNER TO pauseai_backoffice_owner;

--
-- Name: staff_role; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.staff_role AS ENUM (
    'admin',
    'onboarding',
    'outreach',
    'tesoreria',
    'redaccion',
    'publicacion'
);


ALTER TYPE app.staff_role OWNER TO pauseai_backoffice_owner;

--
-- Name: stage; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.stage AS ENUM (
    'new',
    'contacting',
    'welcomed',
    'active',
    'dormant',
    'unresponsive',
    'left',
    'discarded'
);


ALTER TYPE app.stage OWNER TO pauseai_backoffice_owner;

--
-- Name: target_status; Type: TYPE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TYPE app.target_status AS ENUM (
    'pending',
    'ready',
    'sent',
    'replied',
    'meeting',
    'declined',
    'bounced',
    'no_response',
    'skip'
);


ALTER TYPE app.target_status OWNER TO pauseai_backoffice_owner;

--
-- Name: accept_invitation(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.accept_invitation(token_hash text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    actor uuid := private.current_user_id();
    invitation app.invitations;
    account_name text;
  BEGIN
    IF actor IS NULL OR accept_invitation.token_hash IS NULL
       OR private.current_channel() IS DISTINCT FROM 'web' THEN
      RETURN false;
    END IF;
    SELECT i.* INTO invitation
      FROM app.invitations i
     WHERE i.token_hash = accept_invitation.token_hash
       AND i.accepted_at IS NULL
       AND i.revoked_at IS NULL
       AND i.expires_at > now()
       AND EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.user_id = i.created_by AND s.active AND r.role = 'admin')
       FOR UPDATE OF i;
    IF NOT FOUND THEN
      RETURN false;
    END IF;
    SELECT btrim(u.name) INTO account_name
      FROM auth.users u
     WHERE u.id = actor AND u.email_verified AND lower(u.email) = invitation.email;
    IF NOT FOUND THEN
      RETURN false;
    END IF;
    INSERT INTO app.staff AS s (user_id, display_name, invited_by)
    VALUES (actor, left(account_name, 200), invitation.created_by)
    ON CONFLICT (user_id) DO UPDATE SET active = true WHERE NOT s.active;
    -- Holding a role already is no reason to refuse: the invitation is still accepted, once.
    INSERT INTO app.staff_roles (user_id, role)
    SELECT actor, r.role FROM unnest(invitation.roles) AS r(role)
    ON CONFLICT DO NOTHING;
    UPDATE app.invitations i SET accepted_at = now(), accepted_by = actor WHERE i.id = invitation.id;
    RETURN true;
  END
  $$;


ALTER FUNCTION private.accept_invitation(token_hash text) OWNER TO pauseai_backoffice_owner;

--
-- Name: anonymise_contact(uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.anonymise_contact(contact uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    subject app.contacts;
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    SELECT c.* INTO subject FROM app.contacts c WHERE c.id = contact FOR UPDATE;
    IF NOT FOUND OR subject.anonymised_at IS NOT NULL THEN
      RETURN false;
    END IF;
    UPDATE app.campaign_targets t SET notes = NULL, next_action = NULL, next_action_due = NULL
     WHERE t.contact_id = contact;
    UPDATE app.contacts c
       SET person_name = NULL, role = NULL, emails = '{}', phones = '{}', websites = '{}', socials = '{}',
           owner_id = NULL, anonymised_at = now()
     WHERE c.id = contact;
    -- Last, so the events the update above just wrote are redacted too.
    PERFORM set_config('app.redact', 'on', true);
    UPDATE app.contact_events e SET body = NULL WHERE e.contact_id = contact;
    PERFORM set_config('app.redact', '', true);
    RETURN true;
  END
  $$;


ALTER FUNCTION private.anonymise_contact(contact uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: anonymise_person(uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.anonymise_person(person uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    subject app.people;
    chain uuid[];
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    SELECT p.* INTO subject FROM app.people p WHERE p.id = private.survivor(anonymise_person.person) FOR UPDATE;
    IF NOT FOUND OR subject.anonymised_at IS NOT NULL THEN
      RETURN false;
    END IF;
    -- The person and every duplicate merged into them, at any depth.
    WITH RECURSIVE merged (id) AS (
      SELECT subject.id
      UNION
      SELECT p.id FROM app.people p JOIN merged m ON p.merged_into = m.id)
    SELECT array_agg(m.id) INTO chain FROM merged m;
    PERFORM 1 FROM app.people p WHERE p.id = ANY (chain) FOR UPDATE;

    UPDATE app.community_presence c SET chat = NULL WHERE c.person_id = ANY (chain);
    DELETE FROM app.mailing_recipients q WHERE q.person_id = ANY (chain);
    DELETE FROM app.identities i WHERE i.person_id = ANY (chain);
    DELETE FROM app.person_options o WHERE o.person_id = ANY (chain);
    DELETE FROM app.census_links l WHERE l.person_id = ANY (chain);
    -- The account stays (it is someone's sign-in), but no longer names who they were.
    UPDATE app.staff s SET person_id = NULL WHERE s.person_id = ANY (chain);
    -- Their own records forget the payload, and keep only a hash of their external id (above).
    UPDATE app.intake_records r
       SET payload = '{}', conflicts = '{}', candidates = '{}',
           external_id = CASE WHEN r.external_id LIKE 'erased:%' THEN r.external_id
                              ELSE private.erased_ref(r.source, r.external_id) END
     WHERE r.person_id = ANY (chain);
    -- Someone else's arrival that only named them as a possible duplicate just stops naming them.
    UPDATE app.intake_records r
       SET candidates = ARRAY(SELECT c FROM unnest(r.candidates) AS c WHERE c <> ALL (chain))
     WHERE r.candidates && chain AND (r.person_id IS NULL OR NOT (r.person_id = ANY (chain)));
    UPDATE app.people p
       SET full_name = 'Persona anonimizada', preferred_name = NULL, province = NULL, town = NULL,
           country = NULL, origin_country = NULL, origin_province = NULL, languages = '{}',
           pronouns = NULL, availability = NULL, how_heard = NULL, next_action = NULL, next_action_due = NULL,
           skills_other = NULL, interests_other = NULL, summary = NULL, owner_id = NULL, anonymised_at = now()
     WHERE p.id = ANY (chain) AND p.anonymised_at IS NULL;
    -- Last, so the events the update above just wrote are redacted too.
    PERFORM set_config('app.redact', 'on', true);
    UPDATE app.person_events e SET body = NULL, data = '{}' WHERE e.person_id = ANY (chain);
    PERFORM set_config('app.redact', '', true);
    RETURN true;
  END
  $$;


ALTER FUNCTION private.anonymise_person(person uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: arrival_channel(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.arrival_channel(word text) RETURNS uuid
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
    SELECT c.id FROM app.arrival_channels c
     WHERE c.active AND coalesce(btrim(word), '') <> ''
       AND (c.id::text = lower(btrim(word)) OR c.key = lower(btrim(word))
            OR private.fold_name(c.label) = private.fold_name(word))
     ORDER BY (c.key = lower(btrim(word))) DESC NULLS LAST, c.position
     LIMIT 1
  $$;


ALTER FUNCTION private.arrival_channel(word text) OWNER TO pauseai_backoffice_owner;

--
-- Name: arrival_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.arrival_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.arrived_on > (now() AT TIME ZONE 'Europe/Madrid')::date THEN
      RAISE EXCEPTION 'nobody arrives in the future' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.arrival_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: assistant_can(app.staff_role[]); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.assistant_can(VARIADIC roles app.staff_role[]) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT private.current_channel() IS NOT DISTINCT FROM 'assistant'
       AND private.current_aal() = 2
       AND EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.user_id = private.current_user_id() AND s.active AND r.role = ANY (roles))
  $$;


ALTER FUNCTION private.assistant_can(VARIADIC roles app.staff_role[]) OWNER TO pauseai_backoffice_owner;

--
-- Name: assistant_key_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.assistant_key_rules() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    PERFORM 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
     WHERE s.user_id = NEW.user_id AND s.active AND r.role IN ('redaccion', 'publicacion')
       FOR SHARE OF s, r;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'an assistant''s key is for who writes the site''s pages'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
    PERFORM 1 FROM auth.users u WHERE u.id = NEW.user_id AND u.two_factor_enabled FOR SHARE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'an assistant''s key needs its account''s second factor'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.assistant_key_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: attempt_template(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.attempt_template() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $_$
  BEGIN
    IF NOT (NEW.data ? 'templateId' OR NEW.data ? 'templateVersion') THEN
      RETURN NEW;
    END IF;
    -- One test at a time: the version is cast only once it is known to be a whole number.
    IF jsonb_typeof(NEW.data -> 'templateId') IS DISTINCT FROM 'string'
       OR jsonb_typeof(NEW.data -> 'templateVersion') IS DISTINCT FROM 'number'
       OR (NEW.data ->> 'templateVersion') !~ '^[1-9][0-9]{0,8}$' THEN
      RAISE EXCEPTION 'A message that went out names a template and a version it has had'
        USING ERRCODE = 'check_violation';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM app.message_templates m
                    WHERE m.id::text = NEW.data ->> 'templateId'
                      AND m.version >= (NEW.data ->> 'templateVersion')::integer) THEN
      RAISE EXCEPTION 'A message that went out names a template and a version it has had'
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END
  $_$;


ALTER FUNCTION private.attempt_template() OWNER TO pauseai_backoffice_owner;

--
-- Name: audit(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.audit() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    before jsonb := CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) END;
    after jsonb := CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) END;
    subject jsonb := coalesce(after, before);
    hidden text[];
    key_columns text[];
    changed text[];
    diff jsonb;
  BEGIN
    SELECT coalesce(array_agg(a.attname::text), '{}') INTO hidden
      FROM pg_catalog.pg_attribute a
      JOIN pg_catalog.pg_description d
        ON d.objoid = a.attrelid AND d.objsubid = a.attnum AND d.classoid = 'pg_catalog.pg_class'::pg_catalog.regclass
     WHERE a.attrelid = TG_RELID AND d.description = 'personal data';

    SELECT array_agg(a.attname::text ORDER BY k.ord) INTO key_columns
      FROM pg_catalog.pg_index i
     CROSS JOIN LATERAL unnest(i.indkey::int2[]) WITH ORDINALITY k(attnum, ord)
      JOIN pg_catalog.pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = k.attnum
     WHERE i.indrelid = TG_RELID AND i.indisprimary;
    IF key_columns IS NULL THEN
      RAISE EXCEPTION 'private.audit on %.%: the table needs a primary key', TG_TABLE_SCHEMA, TG_TABLE_NAME;
    END IF;

    IF TG_OP = 'UPDATE' THEN
      SELECT coalesce(array_agg(n.key ORDER BY n.key), '{}') INTO changed
        FROM jsonb_each(after) n
       WHERE n.value IS DISTINCT FROM before -> n.key;
      IF cardinality(changed) = 0 THEN
        RETURN NULL;
      END IF;
      diff := jsonb_build_object(
        'old', (SELECT coalesce(jsonb_object_agg(o.key, o.value), '{}') FROM jsonb_each(before) o
                 WHERE o.key = ANY (changed) AND NOT o.key = ANY (hidden)),
        'new', (SELECT coalesce(jsonb_object_agg(n.key, n.value), '{}') FROM jsonb_each(after) n
                 WHERE n.key = ANY (changed) AND NOT n.key = ANY (hidden)));
      IF changed && hidden THEN
        diff := diff || jsonb_build_object('personal',
          (SELECT to_jsonb(array_agg(c ORDER BY c)) FROM unnest(changed) c WHERE c = ANY (hidden)));
      END IF;
    ELSIF TG_OP = 'INSERT' THEN
      diff := jsonb_build_object('new', after - hidden);
    ELSE
      diff := jsonb_build_object('old', before - hidden);
    END IF;

    INSERT INTO app.audit_log (actor_id, channel, action, table_name, row_id, diff)
    VALUES (
      private.current_user_id(),
      private.current_channel(),
      lower(TG_OP),
      TG_TABLE_NAME,
      CASE WHEN cardinality(key_columns) = 1 THEN subject ->> key_columns[1]
           ELSE (SELECT jsonb_object_agg(c, subject -> c) FROM unnest(key_columns) c)::text END,
      diff);
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.audit() OWNER TO pauseai_backoffice_owner;

--
-- Name: bank_line_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.bank_line_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    day date;
    moved bigint;
  BEGIN
    IF TG_OP = 'INSERT' THEN
      day := NEW.booked_on;
    ELSE
      day := OLD.booked_on;
    END IF;
    IF TG_OP = 'DELETE' AND OLD.entry_id IS NOT NULL THEN
      RAISE EXCEPTION 'a matched bank line is never deleted: undo its match first'
        USING ERRCODE = 'restrict_violation';
    END IF;
    IF TG_OP = 'UPDATE'
       AND (NEW.statement_id, NEW.account_id, NEW.booked_on, NEW.value_on, NEW.common_concept, NEW.amount_cents,
            NEW.description, NEW.reference, NEW.fingerprint)
           IS DISTINCT FROM
           (OLD.statement_id, OLD.account_id, OLD.booked_on, OLD.value_on, OLD.common_concept, OLD.amount_cents,
            OLD.description, OLD.reference, OLD.fingerprint) THEN
      RAISE EXCEPTION 'a bank line is what the bank said: only its match changes'
        USING ERRCODE = 'restrict_violation';
    END IF;
    IF EXISTS (SELECT 1 FROM app.fiscal_years y
                WHERE y.year = extract(year FROM day)::integer AND y.status = 'closed') THEN
      RAISE EXCEPTION 'nothing is written dated in a closed year' USING ERRCODE = 'restrict_violation';
    END IF;
    IF TG_OP = 'DELETE' THEN
      RETURN OLD;
    END IF;

    IF TG_OP = 'UPDATE' AND NEW.entry_id IS NOT DISTINCT FROM OLD.entry_id THEN
      NEW.matched_by := OLD.matched_by;
      NEW.matched_at := OLD.matched_at;
      RETURN NEW;
    END IF;
    IF NEW.entry_id IS NULL THEN
      NEW.matched_by := NULL;
      NEW.matched_at := NULL;
      RETURN NEW;
    END IF;
    SELECT sum(l.debit_cents - l.credit_cents) INTO moved
      FROM app.journal_lines l
      JOIN app.journal_entries e ON e.id = l.entry_id
     WHERE e.id = NEW.entry_id AND l.account_id = NEW.account_id
       AND e.status = 'posted' AND e.kind IN ('income', 'expense', 'transfer', 'manual')
       AND NOT EXISTS (SELECT 1 FROM app.journal_entries r WHERE r.reverses = e.id);
    IF moved IS DISTINCT FROM NEW.amount_cents THEN
      RAISE EXCEPTION 'a bank line matches a posted entry, not corrected, that moves its account by its amount'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'bank_statement_lines_match';
    END IF;
    NEW.matched_by := private.current_user_id();
    NEW.matched_at := now();
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.bank_line_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: bank_statement_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.bank_statement_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM app.ledger_accounts a WHERE a.id = NEW.account_id AND a.treasury) THEN
      RAISE EXCEPTION 'a statement is of a treasury account'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'bank_statements_account';
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.bank_statement_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: bot_can(app.staff_role[]); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.bot_can(VARIADIC roles app.staff_role[]) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT private.current_channel() IS NOT DISTINCT FROM 'bot'
       AND private.current_aal() = 2
       AND EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.user_id = private.current_user_id() AND s.active AND r.role = ANY (roles))
  $$;


ALTER FUNCTION private.bot_can(VARIADIC roles app.staff_role[]) OWNER TO pauseai_backoffice_owner;

--
-- Name: bot_candidates(text, text, text[], text[]); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.bot_candidates(arrival_name text, province text, phones text[], emails text[]) RETURNS TABLE(person_id uuid, name text, stage app.stage, owner_name text, exact boolean)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT private.may_intake(true) THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN QUERY
    WITH matched AS (
      SELECT DISTINCT private.survivor(i.person_id) AS id, true AS exact
        FROM app.identities i
       WHERE (i.kind = 'phone' AND i.value = ANY (phones)) OR (i.kind = 'email' AND i.value = ANY (emails))
      UNION
      SELECT s.person_id, false FROM private.similar_people(arrival_name, province) s
    )
    SELECT p.id, coalesce(p.preferred_name, p.full_name), p.stage, st.display_name, bool_or(m.exact)
      FROM matched m
      JOIN app.people p ON p.id = m.id
      LEFT JOIN app.staff st ON st.user_id = p.owner_id
     GROUP BY p.id, st.display_name
     ORDER BY bool_or(m.exact) DESC, p.created_at
     LIMIT 5;
  END
  $$;


ALTER FUNCTION private.bot_candidates(arrival_name text, province text, phones text[], emails text[]) OWNER TO pauseai_backoffice_owner;

--
-- Name: bot_people(text, text, text[], text[], text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.bot_people(scope text, query text DEFAULT NULL::text, phones text[] DEFAULT '{}'::text[], emails text[] DEFAULT '{}'::text[], digits text DEFAULT NULL::text) RETURNS TABLE(person_id uuid, name text, stage app.stage, owner_name text, reasons text[], in_community boolean, created_at timestamp with time zone)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $_$
  BEGIN
    IF NOT private.may_intake(true) THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN QUERY
    SELECT p.id, coalesce(p.preferred_name, p.full_name), p.stage, s.display_name, a.reasons,
           EXISTS (SELECT 1 FROM app.community_presence c WHERE c.person_id = p.id AND c.left_on IS NULL),
           p.created_at
      FROM app.people p
      JOIN app.people_attention a ON a.person_id = p.id
      LEFT JOIN app.staff s ON s.user_id = p.owner_id
     WHERE CASE scope
             WHEN 'mine' THEN p.owner_id = private.current_user_id() AND cardinality(a.reasons) > 0
             WHEN 'unassigned' THEN 'unassigned' = ANY (a.reasons)
             WHEN 'person' THEN p.id::text = query
             WHEN 'search' THEN
               EXISTS (SELECT 1 FROM app.identities i
                        WHERE i.person_id = p.id
                          AND ((i.kind = 'phone' AND i.value = ANY (phones))
                               OR (i.kind = 'email' AND i.value = ANY (emails))
                               -- A stored phone is E.164, a `+` and its digits: one with these digits in it.
                               OR (i.kind = 'phone' AND digits ~ '^[0-9]{6,}$' AND strpos(i.value, digits) > 0)))
               OR (coalesce(btrim(query), '') <> ''
                   AND (p.name_folded LIKE '%' || private.fold_name(query) || '%'
                        OR extensions.similarity(p.name_folded, private.fold_name(query)) >= 0.35))
             ELSE false
           END
     ORDER BY CASE WHEN scope = 'search' AND coalesce(btrim(query), '') <> ''
                   THEN extensions.similarity(p.name_folded, private.fold_name(query)) END DESC NULLS LAST,
              p.arrived_on, p.created_at
     LIMIT 20;
  END
  $_$;


ALTER FUNCTION private.bot_people(scope text, query text, phones text[], emails text[], digits text) OWNER TO pauseai_backoffice_owner;

--
-- Name: bot_summary(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.bot_summary() RETURNS TABLE(unassigned integer, arrived_yesterday integer)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT private.may_intake(true) THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN QUERY
    SELECT (SELECT count(*)::int FROM app.people_attention a WHERE 'unassigned' = ANY (a.reasons)),
           (SELECT count(*)::int FROM app.people p
             WHERE p.merged_into IS NULL AND p.anonymised_at IS NULL
               AND p.arrived_on = (now() AT TIME ZONE 'Europe/Madrid')::date - 1);
  END
  $$;


ALTER FUNCTION private.bot_summary() OWNER TO pauseai_backoffice_owner;

--
-- Name: budget_line_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.budget_line_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    years integer[] := '{}';
  BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') THEN
      years := years || OLD.fiscal_year;
    END IF;
    IF TG_OP IN ('INSERT', 'UPDATE') THEN
      years := years || NEW.fiscal_year;
    END IF;
    IF EXISTS (SELECT 1 FROM app.fiscal_years y WHERE y.year = ANY (years) AND y.status = 'closed') THEN
      RAISE EXCEPTION 'nothing is written dated in a closed year' USING ERRCODE = 'restrict_violation';
    END IF;
    IF TG_OP = 'DELETE' THEN
      RETURN OLD;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM app.ledger_accounts a
                    WHERE a.id = NEW.account_id AND a.kind IN ('income', 'expense')) THEN
      RAISE EXCEPTION 'a budget line is of an income or expense account'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'budget_lines_account';
    END IF;
    PERFORM 1 FROM app.fiscal_years y WHERE y.year = NEW.fiscal_year FOR UPDATE;
    IF EXISTS (
      WITH RECURSIVE above AS (
        SELECT a.code, a.parent_code FROM app.ledger_accounts a WHERE a.id = NEW.account_id
        UNION ALL
        SELECT p.code, p.parent_code FROM app.ledger_accounts p JOIN above ON p.code = above.parent_code
      ), below AS (
        SELECT a.code FROM app.ledger_accounts a WHERE a.id = NEW.account_id
        UNION ALL
        SELECT c.code FROM app.ledger_accounts c JOIN below ON c.parent_code = below.code
      )
      SELECT 1 FROM app.budget_lines b JOIN app.ledger_accounts a ON a.id = b.account_id
       WHERE b.fiscal_year = NEW.fiscal_year AND b.id <> NEW.id
         AND (a.code IN (SELECT above.code FROM above) OR a.code IN (SELECT below.code FROM below))) THEN
      RAISE EXCEPTION 'a budget line sits neither above nor below another of its year'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'budget_lines_nested';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.budget_line_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: census_apply(uuid, jsonb, text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.census_apply(person uuid, answer jsonb, link text) RETURNS void
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    identity record;
    answered timestamptz := coalesce((answer ->> 'answered_at')::timestamptz, now());
  BEGIN
    UPDATE app.people p
       SET full_name = left(btrim(answer ->> 'name'), 200),
           preferred_name = nullif(left(btrim(answer ->> 'preferred_name'), 100), ''),
           province = nullif(left(btrim(answer ->> 'province'), 100), ''),
           town = nullif(left(btrim(answer ->> 'town'), 100), ''),
           country = nullif(answer ->> 'country', ''),
           origin_country = nullif(answer ->> 'origin_country', ''),
           origin_province = nullif(left(btrim(answer ->> 'origin_province'), 100), ''),
           languages = coalesce(ARRAY(SELECT left(btrim(l), 50)
                                        FROM jsonb_array_elements_text(coalesce(answer -> 'languages', '[]')) l
                                       WHERE btrim(l) <> '' LIMIT 20), '{}'),
           availability = (answer ->> 'availability')::app.availability,
           how_heard = nullif(left(btrim(answer ->> 'how_heard'), 500), ''),
           pronouns = nullif(left(btrim(answer ->> 'pronouns'), 50), ''),
           skills_other = nullif(left(btrim(answer ->> 'skills_other'), 300), ''),
           interests_other = nullif(left(btrim(answer ->> 'interests_other'), 300), ''),
           profile_completed_at = now()
     WHERE p.id = person;
    DELETE FROM app.person_options o WHERE o.person_id = person;
    INSERT INTO app.person_options (person_id, option_id)
    SELECT person, o.id FROM app.census_options o
     WHERE o.active AND o.id::text IN (SELECT jsonb_array_elements_text(coalesce(answer -> 'options', '[]')));
    FOR identity IN
      SELECT 'email'::app.identity_kind AS kind, answer ->> 'email' AS value WHERE coalesce(answer ->> 'email', '') <> ''
      UNION ALL
      SELECT 'phone', answer ->> 'phone' WHERE coalesce(answer ->> 'phone', '') <> ''
    LOOP
      INSERT INTO app.identities (person_id, kind, value, verified, source)
      VALUES (person, identity.kind, identity.value, false, 'census')
      ON CONFLICT (kind, value) DO NOTHING;
    END LOOP;
    INSERT INTO app.person_sources (person_id, source) VALUES (person, 'census') ON CONFLICT DO NOTHING;
    INSERT INTO app.consents (person_id, kind, granted, wording_version, source, given_at)
    SELECT person, k.kind, coalesce((answer ->> ('consent_' || k.kind))::boolean, false), answer ->> 'wording_version',
           'census', answered
      FROM unnest(ARRAY['email', 'whatsapp', 'privacy']) AS k(kind);
    INSERT INTO app.person_events (person_id, kind, data)
    VALUES (person, 'form_submitted', jsonb_build_object('link', link, 'answeredAt', answered));
  END
  $$;


ALTER FUNCTION private.census_apply(person uuid, answer jsonb, link text) OWNER TO pauseai_backoffice_owner;

--
-- Name: census_form(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.census_form(token_hash text DEFAULT NULL::text) RETURNS TABLE(options jsonb, greeting text, link text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT (SELECT coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'kind', o.kind, 'label', o.label)
                                      ORDER BY o.kind, o.position, o.label), '[]')
              FROM app.census_options o WHERE o.active),
           (SELECT coalesce(p.preferred_name, split_part(p.full_name, ' ', 1))
              FROM private.census_link_person(census_form.token_hash) k JOIN app.people p ON p.id = k.person_id),
           CASE WHEN census_form.token_hash IS NULL THEN 'generic'
                WHEN EXISTS (SELECT 1 FROM private.census_link_person(census_form.token_hash)) THEN 'personal'
                ELSE 'invalid' END
  $$;


ALTER FUNCTION private.census_form(token_hash text) OWNER TO pauseai_backoffice_owner;

--
-- Name: census_link_person(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.census_link_person(token_hash text) RETURNS TABLE(link_id uuid, person_id uuid)
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
    SELECT l.id, private.survivor(l.person_id)
      FROM app.census_links l
     WHERE l.token_hash = census_link_person.token_hash AND l.expires_at > now()
       AND NOT EXISTS (SELECT 1 FROM app.census_links n
                        WHERE n.person_id = l.person_id AND (n.created_at, n.id) > (l.created_at, l.id))
       AND EXISTS (SELECT 1 FROM app.people p
                    WHERE p.id = private.survivor(l.person_id) AND p.anonymised_at IS NULL)
  $$;


ALTER FUNCTION private.census_link_person(token_hash text) OWNER TO pauseai_backoffice_owner;

--
-- Name: census_link_sent(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.census_link_sent() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF (to_jsonb(NEW) - ARRAY['sent_at', 'sent_by', 'used_at']) IS DISTINCT FROM
       (to_jsonb(OLD) - ARRAY['sent_at', 'sent_by', 'used_at']) THEN
      RAISE EXCEPTION 'a census link changes only when it is sent or used' USING ERRCODE = 'restrict_violation';
    END IF;
    IF NEW.sent_at IS DISTINCT FROM OLD.sent_at THEN
      IF OLD.sent_at IS NOT NULL THEN
        RAISE EXCEPTION 'census link % was sent already', OLD.id USING ERRCODE = 'restrict_violation';
      END IF;
      NEW.sent_at := now();
      NEW.sent_by := private.current_user_id();
    ELSE
      NEW.sent_by := OLD.sent_by;
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.census_link_sent() OWNER TO pauseai_backoffice_owner;

--
-- Name: census_link_template(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.census_link_template() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.template_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM app.message_templates m
                        WHERE m.id = NEW.template_id AND m.purpose = 'census_link'
                          AND m.version >= NEW.template_version) THEN
      RAISE EXCEPTION 'A census link names a census link message and a version it has had'
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.census_link_template() OWNER TO pauseai_backoffice_owner;

--
-- Name: check_census(jsonb); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.check_census(answer jsonb) RETURNS void
    LANGUAGE plpgsql IMMUTABLE
    SET search_path TO ''
    AS $_$
  DECLARE
    extra text;
  BEGIN
    IF jsonb_typeof(answer) IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'a census answer is an object' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    SELECT string_agg(k, ', ') INTO extra FROM jsonb_object_keys(answer) k
     WHERE k NOT IN ('name', 'preferred_name', 'email', 'phone', 'province', 'town', 'country', 'origin_country',
                     'origin_province', 'languages', 'options',
                     'skills_other', 'interests_other', 'availability', 'how_heard', 'pronouns', 'consent_email',
                     'consent_whatsapp', 'consent_privacy', 'age_ok', 'wording_version');
    IF extra IS NOT NULL THEN
      RAISE EXCEPTION 'a census answer takes no %', extra USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF nullif(answer ->> 'country', '') !~ '^[A-Z]{2}$' OR nullif(answer ->> 'origin_country', '') !~ '^[A-Z]{2}$' THEN
      RAISE EXCEPTION 'a country is its ISO 3166-1 code' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    -- Under 14, consent must come from a parent or guardian (LOPDGDD art. 7): the form refuses them before this.
    IF (answer ->> 'age_ok') IS DISTINCT FROM 'true' OR (answer ->> 'consent_privacy') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'the census needs the age confirmed and the privacy notice accepted'
        USING ERRCODE = 'check_violation';
    END IF;
    IF coalesce(btrim(answer ->> 'name'), '') = '' OR answer ->> 'wording_version' IS NULL THEN
      RAISE EXCEPTION 'the census needs a name and the wording version' USING ERRCODE = 'check_violation';
    END IF;
  END
  $_$;


ALTER FUNCTION private.check_census(answer jsonb) OWNER TO pauseai_backoffice_owner;

--
-- Name: check_payload(jsonb); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.check_payload(payload jsonb) RETURNS void
    LANGUAGE plpgsql IMMUTABLE
    SET search_path TO ''
    AS $_$
  DECLARE
    extra text;
  BEGIN
    IF jsonb_typeof(payload) IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'an intake payload is an object' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    SELECT string_agg(k, ', ') INTO extra FROM jsonb_object_keys(payload) k
     WHERE k NOT IN ('name', 'preferred_name', 'emails', 'phones', 'discords', 'airtable_id', 'province', 'town',
                     'country', 'origin_country', 'origin_province', 'languages', 'how_heard', 'chat', 'note',
                     'stage', 'joined_on', 'left_on', 'arrived_on', 'arrival');
    IF extra IS NOT NULL THEN
      RAISE EXCEPTION 'an intake payload takes no %', extra USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF jsonb_typeof(coalesce(payload -> 'emails', '[]')) <> 'array'
       OR jsonb_typeof(coalesce(payload -> 'phones', '[]')) <> 'array'
       OR jsonb_typeof(coalesce(payload -> 'discords', '[]')) <> 'array'
       OR jsonb_typeof(coalesce(payload -> 'languages', '[]')) <> 'array' THEN
      RAISE EXCEPTION 'emails, phones, discords and languages are arrays' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF (payload ->> 'country') !~ '^[A-Z]{2}$' OR (payload ->> 'origin_country') !~ '^[A-Z]{2}$' THEN
      RAISE EXCEPTION 'a country is its ISO 3166-1 code' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF payload ? 'arrived_on' AND jsonb_typeof(payload -> 'arrived_on') <> 'null'
       AND (jsonb_typeof(payload -> 'arrived_on') <> 'string' OR (payload ->> 'arrived_on') !~ '^\d{4}-\d{2}-\d{2}$') THEN
      RAISE EXCEPTION 'arrived_on is a date, YYYY-MM-DD, or null' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF payload ? 'joined_on' AND jsonb_typeof(payload -> 'joined_on') <> 'null'
       AND (jsonb_typeof(payload -> 'joined_on') <> 'string' OR (payload ->> 'joined_on') !~ '^\d{4}-\d{2}-\d{2}$') THEN
      RAISE EXCEPTION 'joined_on is a date, YYYY-MM-DD, or null' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF payload ? 'left_on'
       AND (jsonb_typeof(payload -> 'left_on') <> 'string' OR (payload ->> 'left_on') !~ '^\d{4}-\d{2}-\d{2}$') THEN
      RAISE EXCEPTION 'left_on is a date, YYYY-MM-DD' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF jsonb_typeof(payload -> 'joined_on') = 'string' AND payload ? 'left_on'
       AND (payload ->> 'left_on') COLLATE "C" < (payload ->> 'joined_on') COLLATE "C" THEN
      RAISE EXCEPTION 'nobody leaves before joining' USING ERRCODE = 'invalid_parameter_value';
    END IF;
  END
  $_$;


ALTER FUNCTION private.check_payload(payload jsonb) OWNER TO pauseai_backoffice_owner;

--
-- Name: claim_person(uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.claim_person(person uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT private.may_intake(true) THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    UPDATE app.people p SET owner_id = private.current_user_id()
     WHERE p.id = person AND p.owner_id IS NULL AND p.merged_into IS NULL AND p.anonymised_at IS NULL
       AND p.stage NOT IN ('left', 'discarded');
    RETURN FOUND;
  END
  $$;


ALTER FUNCTION private.claim_person(person uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: closed_years_refuse(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.closed_years_refuse() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM app.fiscal_years y
                WHERE y.year = extract(year FROM NEW.entry_date)::integer AND y.status = 'closed') THEN
      RAISE EXCEPTION 'nothing is written dated in a closed year' USING ERRCODE = 'restrict_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.closed_years_refuse() OWNER TO pauseai_backoffice_owner;

--
-- Name: contact_attempt_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.contact_attempt_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    current app.stage;
    attempts integer;
    first_on date;
    settings app.settings;
    replied record;
  BEGIN
    SELECT p.stage INTO current FROM app.people p WHERE p.id = NEW.person_id;
    IF NEW.data ->> 'outcome' = 'replied' THEN
      IF current IN ('new', 'unresponsive') THEN
        UPDATE app.people p SET stage = 'contacting' WHERE p.id = NEW.person_id;
      END IF;
      RETURN NULL;
    END IF;
    IF current = 'new' THEN
      UPDATE app.people p SET stage = 'contacting' WHERE p.id = NEW.person_id;
      RETURN NULL;
    END IF;
    IF current = 'contacting' THEN
      SELECT s.* INTO settings FROM app.settings s;
      SELECT coalesce(r.happened_on, (r.created_at AT TIME ZONE 'Europe/Madrid')::date) AS on_day, r.created_at
        INTO replied
        FROM app.person_events r
       WHERE r.person_id = NEW.person_id AND r.kind = 'contact_attempt' AND r.data ->> 'outcome' = 'replied'
       ORDER BY 1 DESC, r.created_at DESC
       LIMIT 1;
      SELECT count(*), min(coalesce(e.happened_on, (e.created_at AT TIME ZONE 'Europe/Madrid')::date))
        INTO attempts, first_on
        FROM app.person_events e
       WHERE e.person_id = NEW.person_id AND e.kind = 'contact_attempt'
         AND (replied.on_day IS NULL
              OR (coalesce(e.happened_on, (e.created_at AT TIME ZONE 'Europe/Madrid')::date), e.created_at)
                 > (replied.on_day, replied.created_at));
      IF attempts >= settings.unresponsive_attempts
         AND first_on <= (now() AT TIME ZONE 'Europe/Madrid')::date - settings.unresponsive_days THEN
        UPDATE app.people p SET stage = 'unresponsive' WHERE p.id = NEW.person_id;
      END IF;
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.contact_attempt_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: contact_details_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.contact_details_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $_$
  DECLARE
    value text;
  BEGIN
    -- In the order they were given, the first of each once: the first email is the one a letter goes to.
    NEW.emails := ARRAY(SELECT d.v FROM (SELECT DISTINCT ON (lower(btrim(u.v))) lower(btrim(u.v)) AS v, u.n
                                           FROM unnest(NEW.emails) WITH ORDINALITY AS u (v, n)
                                          WHERE btrim(coalesce(u.v, '')) <> ''
                                          ORDER BY lower(btrim(u.v)), u.n) d ORDER BY d.n);
    NEW.phones := ARRAY(SELECT d.v FROM (SELECT DISTINCT ON (btrim(u.v)) btrim(u.v) AS v, u.n
                                           FROM unnest(NEW.phones) WITH ORDINALITY AS u (v, n)
                                          WHERE btrim(coalesce(u.v, '')) <> ''
                                          ORDER BY btrim(u.v), u.n) d ORDER BY d.n);
    NEW.websites := ARRAY(SELECT d.v FROM (SELECT DISTINCT ON (btrim(u.v)) btrim(u.v) AS v, u.n
                                             FROM unnest(NEW.websites) WITH ORDINALITY AS u (v, n)
                                            WHERE btrim(coalesce(u.v, '')) <> ''
                                            ORDER BY btrim(u.v), u.n) d ORDER BY d.n);
    NEW.socials := ARRAY(SELECT d.v FROM (SELECT DISTINCT ON (btrim(u.v)) btrim(u.v) AS v, u.n
                                            FROM unnest(NEW.socials) WITH ORDINALITY AS u (v, n)
                                           WHERE btrim(coalesce(u.v, '')) <> ''
                                           ORDER BY btrim(u.v), u.n) d ORDER BY d.n);
    IF cardinality(NEW.emails) > 10 OR cardinality(NEW.phones) > 10 OR cardinality(NEW.websites) > 10
       OR cardinality(NEW.socials) > 10 THEN
      RAISE EXCEPTION 'at most 10 of each' USING ERRCODE = 'check_violation', HINT = 'tooMany';
    END IF;
    FOREACH value IN ARRAY NEW.emails LOOP
      IF value !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' OR length(value) > 254 THEN
        RAISE EXCEPTION 'not an email' USING ERRCODE = 'check_violation', HINT = 'emails';
      END IF;
    END LOOP;
    FOREACH value IN ARRAY NEW.phones LOOP
      IF value !~ '^\+[1-9][0-9]{6,14}$' THEN
        RAISE EXCEPTION 'not a phone' USING ERRCODE = 'check_violation', HINT = 'phones';
      END IF;
    END LOOP;
    FOREACH value IN ARRAY NEW.websites LOOP
      IF value !~* '^https?://[^[:space:]]+$' OR length(value) > 300 THEN
        RAISE EXCEPTION 'not a web address' USING ERRCODE = 'check_violation', HINT = 'websites';
      END IF;
    END LOOP;
    FOREACH value IN ARRAY NEW.socials LOOP
      IF value !~ '^https?://[^/[:space:]]+\.[^[:space:]]+$' OR length(value) > 300 THEN
        RAISE EXCEPTION 'not a profile' USING ERRCODE = 'check_violation', HINT = 'socials';
      END IF;
    END LOOP;
    RETURN NEW;
  END
  $_$;


ALTER FUNCTION private.contact_details_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: contact_timeline(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.contact_timeline() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF TG_OP = 'INSERT' THEN
      INSERT INTO app.contact_events (contact_id, kind, data)
      VALUES (NEW.id, 'created', jsonb_build_object('stage', NEW.stage));
      RETURN NULL;
    END IF;
    IF OLD.private_to IS NOT NULL AND NEW.private_to IS NULL THEN
      INSERT INTO app.contact_events (contact_id, kind) VALUES (NEW.id, 'shared');
    END IF;
    IF NEW.stage IS DISTINCT FROM OLD.stage THEN
      INSERT INTO app.contact_events (contact_id, kind, data)
      VALUES (NEW.id, 'stage_changed', jsonb_build_object('from', OLD.stage, 'to', NEW.stage));
    END IF;
    IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
      INSERT INTO app.contact_events (contact_id, kind, data)
      VALUES (NEW.id, 'owner_changed', jsonb_build_object('from', OLD.owner_id, 'to', NEW.owner_id));
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.contact_timeline() OWNER TO pauseai_backoffice_owner;

--
-- Name: content_item_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.content_item_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    -- Whatever the API of before says it is.
    NEW.kind := 'page';
    IF EXISTS (SELECT 1 FROM app.redirects r WHERE r.from_path = NEW.path) THEN
      RAISE EXCEPTION 'that address redirects' USING ERRCODE = 'check_violation', HINT = 'redirected';
    END IF;
    IF NEW.translation_of IS NOT NULL AND NOT EXISTS (
         SELECT 1 FROM app.content_items i WHERE i.id = NEW.translation_of AND i.language = 'es') THEN
      RAISE EXCEPTION 'a translation is of a page in Spanish'
        USING ERRCODE = 'check_violation', HINT = 'translationOf';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.content_item_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: content_moved(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.content_moved() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    DELETE FROM app.redirects r WHERE r.from_path = NEW.path;
    UPDATE app.redirects r SET to_path = NEW.path WHERE r.to_path = OLD.path;
    INSERT INTO app.redirects (from_path, to_path) VALUES (OLD.path, NEW.path);
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.content_moved() OWNER TO pauseai_backoffice_owner;

--
-- Name: content_publication_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.content_publication_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF TG_OP = 'INSERT' OR NEW.published_revision_id IS DISTINCT FROM OLD.published_revision_id THEN
      NEW.published_at := CASE WHEN NEW.published_revision_id IS NULL THEN NULL ELSE now() END;
    ELSE
      NEW.published_at := OLD.published_at;
    END IF;
    IF NEW.publish_at IS NOT NULL AND NEW.publish_at <= now()
       AND (TG_OP = 'INSERT' OR NEW.publish_at IS DISTINCT FROM OLD.publish_at) THEN
      RAISE EXCEPTION 'a page is scheduled for later' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.content_publication_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: content_publication_theme(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.content_publication_theme() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM app.content_revisions v JOIN app.section_themes t ON t.id = v.theme_id
                WHERE v.id IN (NEW.published_revision_id, NEW.scheduled_revision_id) AND t.removed) THEN
      RAISE EXCEPTION 'its theme is gone' USING ERRCODE = 'check_violation', HINT = 'themeGone';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.content_publication_theme() OWNER TO pauseai_backoffice_owner;

--
-- Name: content_redirects(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.content_redirects() RETURNS TABLE(from_path text, to_path text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT r.from_path, r.to_path
      FROM app.redirects r
      JOIN app.content_items i ON i.path = r.to_path
     WHERE private.may_be_shown(i)
     ORDER BY r.from_path
  $$;


ALTER FUNCTION private.content_redirects() OWNER TO pauseai_backoffice_owner;

--
-- Name: content_revision_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.content_revision_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.happened_on > (now() AT TIME ZONE 'Europe/Madrid')::date THEN
      RAISE EXCEPTION 'an article''s day can''t be in the future' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.content_revision_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: content_revision_theme(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.content_revision_theme() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    NEW.theme := (
      SELECT t.name
        FROM app.section_themes t
        JOIN app.content_items i ON i.id = NEW.item_id AND private.section_of(i) = t.page_id
       WHERE t.id = NEW.theme_id AND NOT t.removed);
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.content_revision_theme() OWNER TO pauseai_backoffice_owner;

--
-- Name: content_revision_translation(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.content_revision_translation() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    original_id uuid;
    original app.content_revisions;
  BEGIN
    SELECT i.translation_of INTO original_id FROM app.content_items i WHERE i.id = NEW.item_id;
    IF original_id IS NULL THEN
      IF NEW.translated_from IS NOT NULL THEN
        RAISE EXCEPTION 'only a translation is made from another text''s version'
          USING ERRCODE = 'check_violation', HINT = 'translatedFrom';
      END IF;
      RETURN NEW;
    END IF;
    SELECT * INTO original FROM app.content_revisions r WHERE r.id = NEW.translated_from AND r.item_id = original_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'a translation is made from a version of its original'
        USING ERRCODE = 'check_violation', HINT = 'translatedFrom';
    END IF;
    IF NEW.translated_by IS NULL THEN
      RAISE EXCEPTION 'a translation says how it was translated' USING ERRCODE = 'check_violation', HINT = 'translatedBy';
    END IF;
    NEW.written_by := original.written_by;
    NEW.theme := original.theme;
    NEW.theme_id := NULL;
    NEW.description_shown := original.description_shown;
    NEW.findable := original.findable;
    NEW.happened_on := NULL;
    NEW.byline := NULL;
    NEW.cover_image := NULL;
    NEW.cover_x := NULL;
    NEW.cover_y := NULL;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.content_revision_translation() OWNER TO pauseai_backoffice_owner;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: content_revisions; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.content_revisions (
    id uuid DEFAULT uuidv7() NOT NULL,
    item_id uuid NOT NULL,
    title text NOT NULL,
    description text,
    body text NOT NULL,
    happened_on date,
    byline text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    channel text,
    theme text,
    claim text,
    answer text,
    sources text,
    keywords text,
    theme_id uuid,
    description_shown boolean DEFAULT true NOT NULL,
    cover_image uuid,
    cover_x smallint,
    cover_y smallint,
    written_by text,
    translated_by text,
    translated_from uuid,
    findable boolean DEFAULT true NOT NULL,
    CONSTRAINT content_revisions_answer_check CHECK (((btrim(answer) <> ''::text) AND (length(answer) <= 3000))),
    CONSTRAINT content_revisions_assistant_authorship CHECK (
CASE
    WHEN (channel IS DISTINCT FROM 'assistant'::text) THEN true
    WHEN (translated_by IS NULL) THEN (written_by = ANY (ARRAY['people_with_ai'::text, 'ai'::text]))
    ELSE (translated_by = 'ai'::text)
END),
    CONSTRAINT content_revisions_body_check CHECK ((length(body) <= 200000)),
    CONSTRAINT content_revisions_byline_check CHECK (((btrim(byline) <> ''::text) AND (length(byline) <= 200))),
    CONSTRAINT content_revisions_channel_check CHECK ((channel = ANY (ARRAY['web'::text, 'assistant'::text]))),
    CONSTRAINT content_revisions_claim_check CHECK (((btrim(claim) <> ''::text) AND (length(claim) <= 200))),
    CONSTRAINT content_revisions_cover CHECK ((num_nonnulls(cover_image, cover_x, cover_y) = ANY (ARRAY[0, 3]))),
    CONSTRAINT content_revisions_cover_x_check CHECK (((cover_x >= 0) AND (cover_x <= 100))),
    CONSTRAINT content_revisions_cover_y_check CHECK (((cover_y >= 0) AND (cover_y <= 100))),
    CONSTRAINT content_revisions_description_check CHECK (((btrim(description) <> ''::text) AND (length(description) <= 300))),
    CONSTRAINT content_revisions_keywords_check CHECK (((btrim(keywords) <> ''::text) AND (length(keywords) <= 300))),
    CONSTRAINT content_revisions_sources_check CHECK (((btrim(sources) <> ''::text) AND (length(sources) <= 5000))),
    CONSTRAINT content_revisions_theme_check CHECK (((btrim(theme) = theme) AND (theme <> ''::text) AND (length(theme) <= 60))),
    CONSTRAINT content_revisions_theme_id_check CHECK (((theme_id IS NULL) OR (theme IS NOT NULL))),
    CONSTRAINT content_revisions_title_check CHECK (((btrim(title) <> ''::text) AND (length(title) <= 200))),
    CONSTRAINT content_revisions_translated_by_check CHECK ((translated_by = ANY (ARRAY['people'::text, 'ai_reviewed'::text, 'ai'::text]))),
    CONSTRAINT content_revisions_written_by_check CHECK ((written_by = ANY (ARRAY['people'::text, 'people_with_ai'::text, 'ai_reviewed'::text, 'ai'::text])))
);


ALTER TABLE app.content_revisions OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN content_revisions.byline; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.content_revisions.byline IS 'personal data';


--
-- Name: content_words(app.content_revisions); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.content_words(version app.content_revisions) RETURNS text[]
    LANGUAGE sql IMMUTABLE
    SET search_path TO ''
    AS $$
    SELECT ARRAY[version.title, version.description, version.body, version.claim, version.answer, version.sources,
                 version.keywords]
  $$;


ALTER FUNCTION private.content_words(version app.content_revisions) OWNER TO pauseai_backoffice_owner;

--
-- Name: current_aal(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.current_aal() RETURNS integer
    LANGUAGE sql STABLE PARALLEL SAFE
    SET search_path TO ''
    AS $$ SELECT coalesce(nullif(current_setting('app.aal', true), '')::integer, 0) $$;


ALTER FUNCTION private.current_aal() OWNER TO pauseai_backoffice_owner;

--
-- Name: current_channel(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.current_channel() RETURNS text
    LANGUAGE sql STABLE PARALLEL SAFE
    SET search_path TO ''
    AS $$
    SELECT CASE current_setting('app.channel', true)
             WHEN 'web' THEN 'web' WHEN 'bot' THEN 'bot' WHEN 'assistant' THEN 'assistant' END
  $$;


ALTER FUNCTION private.current_channel() OWNER TO pauseai_backoffice_owner;

--
-- Name: current_notice(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.current_notice() RETURNS TABLE(id uuid, text text, path text, url text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT n.id, n.text, CASE WHEN p.published_revision_id IS NOT NULL THEN i.path END, n.url
      FROM app.site_notices n
      LEFT JOIN app.content_items i ON i.id = n.page_id
      LEFT JOIN app.content_publications p ON p.item_id = i.id
     WHERE n.starts_at <= now() AND (n.ends_at IS NULL OR n.ends_at > now())
     ORDER BY n.starts_at DESC, n.id DESC
     LIMIT 1
  $$;


ALTER FUNCTION private.current_notice() OWNER TO pauseai_backoffice_owner;

--
-- Name: current_user_id(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.current_user_id() RETURNS uuid
    LANGUAGE sql STABLE PARALLEL SAFE
    SET search_path TO ''
    AS $$ SELECT nullif(current_setting('app.user_id', true), '')::uuid $$;


ALTER FUNCTION private.current_user_id() OWNER TO pauseai_backoffice_owner;

--
-- Name: erased_ref(app.source_kind, text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.erased_ref(source app.source_kind, external_id text) RETURNS text
    LANGUAGE sql IMMUTABLE
    SET search_path TO ''
    AS $$
    SELECT 'erased:' || pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(source::text || ':' || external_id,
                                                                                    'UTF8')), 'hex')
  $$;


ALTER FUNCTION private.erased_ref(source app.source_kind, external_id text) OWNER TO pauseai_backoffice_owner;

--
-- Name: export_contact(uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.export_contact(contact uuid) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    result jsonb;
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    SELECT jsonb_build_object(
             'contact', to_jsonb(c) - ARRAY['private_to', 'owner_id', 'created_by', 'updated_by'],
             'organisation', (SELECT jsonb_build_object('name', o.name, 'kind', o.kind)
                                FROM app.organisations o WHERE o.id = c.organisation_id),
             'campaigns', coalesce((SELECT jsonb_agg(jsonb_build_object(
                                             'campaign', ca.name, 'status', t.status, 'sentAt', t.sent_at,
                                             'repliedAt', t.replied_at, 'meetingAt', t.meeting_at,
                                             'nextAction', t.next_action, 'notes', t.notes)
                                           ORDER BY t.created_at)
                                      FROM app.campaign_targets t JOIN app.campaigns ca ON ca.id = t.campaign_id
                                     WHERE t.contact_id = c.id), '[]'::jsonb),
             'timeline', coalesce((SELECT jsonb_agg(jsonb_build_object(
                                            'kind', e.kind, 'at', e.created_at, 'happenedOn', e.happened_on,
                                            'body', e.body, 'data', e.data)
                                          ORDER BY e.created_at, e.id)
                                     FROM app.contact_events e WHERE e.contact_id = c.id), '[]'::jsonb))
      INTO result
      FROM app.contacts c WHERE c.id = contact;
    IF result IS NULL THEN
      RETURN NULL;
    END IF;
    INSERT INTO app.exports (kind, filter, row_count)
    VALUES ('contact_json', jsonb_build_object('contact', contact), 1);
    RETURN result;
  END
  $$;


ALTER FUNCTION private.export_contact(contact uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: feed_image(uuid, text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.feed_image(item uuid, version text) RETURNS bytea
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT i.image
      FROM app.site_feed_items i
      JOIN app.site_feeds f ON f.id = i.feed_id
     WHERE i.id = item AND i.image_version = version AND NOT f.removed
       AND NOT EXISTS (SELECT 1 FROM app.site_feed_hidden_items h WHERE h.feed_id = i.feed_id AND h.key = i.key)
  $$;


ALTER FUNCTION private.feed_image(item uuid, version text) OWNER TO pauseai_backoffice_owner;

--
-- Name: feeds_to_read(uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.feeds_to_read(only_feed uuid DEFAULT NULL::uuid) RETURNS TABLE(id uuid, kind text, source_url text, images jsonb)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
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


ALTER FUNCTION private.feeds_to_read(only_feed uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: finish_mailings(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.finish_mailings() RETURNS void
    LANGUAGE sql
    SET search_path TO ''
    AS $$
    UPDATE app.mailings m SET status = 'sent'
     WHERE m.status = 'sending'
       AND NOT EXISTS (SELECT 1 FROM app.mailing_recipients q
                        WHERE q.mailing_id = m.id AND q.status IN ('queued', 'sending'))
  $$;


ALTER FUNCTION private.finish_mailings() OWNER TO pauseai_backoffice_owner;

--
-- Name: fiscal_year_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.fiscal_year_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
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


ALTER FUNCTION private.fiscal_year_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: fold_name(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.fold_name(input text) RETURNS text
    LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
    SET search_path TO ''
    AS $$
    SELECT btrim(regexp_replace(
      translate(lower(normalize(input, NFC)), 'áéíóúüñàèìòùâêîôûäëïöçãõ·', 'aeiouunaeiouaeiouaeiocao '),
      '[^[:alnum:]]+', ' ', 'g'))
  $$;


ALTER FUNCTION private.fold_name(input text) OWNER TO pauseai_backoffice_owner;

--
-- Name: forbid_mutation(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.forbid_mutation() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF current_setting('app.redact', true) = 'on'
       AND (SELECT c.relowner FROM pg_catalog.pg_class c WHERE c.oid = TG_RELID)
         = (SELECT r.oid FROM pg_catalog.pg_roles r WHERE r.rolname = current_user) THEN
      IF TG_LEVEL = 'ROW' THEN
        RETURN coalesce(NEW, OLD);
      END IF;
      RETURN NULL;
    END IF;
    RAISE EXCEPTION '%.% is append-only: % is not allowed', TG_TABLE_SCHEMA, TG_TABLE_NAME, TG_OP
      USING ERRCODE = 'restrict_violation';
  END
  $$;


ALTER FUNCTION private.forbid_mutation() OWNER TO pauseai_backoffice_owner;

--
-- Name: hand_over_private(uuid, uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.hand_over_private(departed uuid, heir uuid) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    moved integer := 0;
    n integer;
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM app.staff s WHERE s.user_id = departed AND NOT s.active) THEN
      RAISE EXCEPTION 'only a deactivated account''s records are handed over'
        USING ERRCODE = 'check_violation', HINT = 'stillActive';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.user_id = heir AND s.active AND r.role IN ('admin', 'outreach')) THEN
      RAISE EXCEPTION 'the heir works in outreach, or administers'
        USING ERRCODE = 'check_violation', HINT = 'heir';
    END IF;
    -- Organisations first, so each contact's organisation is its new person's when the contact moves.
    UPDATE app.organisations o SET private_to = heir WHERE o.private_to = departed;
    GET DIAGNOSTICS n = ROW_COUNT;
    moved := moved + n;
    UPDATE app.contacts c SET private_to = heir WHERE c.private_to = departed;
    GET DIAGNOSTICS n = ROW_COUNT;
    moved := moved + n;
    PERFORM set_config('app.redact', 'on', true);
    UPDATE app.contact_events e SET private_to = heir WHERE e.private_to = departed;
    GET DIAGNOSTICS n = ROW_COUNT;
    moved := moved + n;
    UPDATE app.organisation_notes n2 SET private_to = heir WHERE n2.private_to = departed;
    GET DIAGNOSTICS n = ROW_COUNT;
    moved := moved + n;
    PERFORM set_config('app.redact', '', true);
    RETURN moved;
  END
  $$;


ALTER FUNCTION private.hand_over_private(departed uuid, heir uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: happened_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.happened_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.happened_on > (now() AT TIME ZONE 'Europe/Madrid')::date THEN
      RAISE EXCEPTION 'nothing has happened in the future yet' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.happened_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: image_is_unused(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.image_is_unused() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    named constant text := 'imagen:' || OLD.id;
  BEGIN
    IF EXISTS (SELECT 1 FROM app.content_items i
                CROSS JOIN LATERAL (SELECT r.body, r.cover_image FROM app.content_revisions r WHERE r.item_id = i.id
                                     ORDER BY r.created_at DESC, r.id DESC LIMIT 1) latest
                WHERE strpos(latest.body, named) > 0 OR latest.cover_image = OLD.id)
       OR EXISTS (SELECT 1 FROM app.content_publications p
                    JOIN app.content_revisions r ON r.id IN (p.published_revision_id, p.scheduled_revision_id)
                   WHERE strpos(r.body, named) > 0 OR r.cover_image = OLD.id)
       OR EXISTS (SELECT 1 FROM (SELECT r.document FROM app.site_home_revisions r
                                  ORDER BY r.created_at DESC, r.id DESC LIMIT 1) latest
                   WHERE strpos(latest.document::text, named) > 0)
       OR EXISTS (SELECT 1 FROM app.site_home_publication p JOIN app.site_home_revisions r ON r.id = p.revision_id
                   WHERE strpos(r.document::text, named) > 0) THEN
      RAISE EXCEPTION 'a page has that picture' USING ERRCODE = 'check_violation', HINT = 'imageUsed';
    END IF;
    RETURN OLD;
  END
  $$;


ALTER FUNCTION private.image_is_unused() OWNER TO pauseai_backoffice_owner;

--
-- Name: images_are_there(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.images_are_there() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    written text;
  BEGIN
    CASE TG_TABLE_NAME
      WHEN 'content_revisions' THEN
        written := concat_ws(' ', NEW.body, 'imagen:' || NEW.cover_image);
      WHEN 'content_publications' THEN
        SELECT string_agg(concat_ws(' ', r.body, 'imagen:' || r.cover_image), ' ') INTO written
          FROM app.content_revisions r
         WHERE r.id IN (NEW.published_revision_id, NEW.scheduled_revision_id);
      WHEN 'site_home_revisions' THEN
        written := NEW.document::text;
      WHEN 'site_home_publication' THEN
        SELECT r.document::text INTO written FROM app.site_home_revisions r WHERE r.id = NEW.revision_id;
    END CASE;
    IF EXISTS (SELECT 1 FROM regexp_matches(written, 'imagen:([\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})', 'g') AS m (ids)
                WHERE NOT EXISTS (SELECT 1 FROM app.content_images i WHERE i.id = m.ids[1]::uuid)) THEN
      RAISE EXCEPTION 'there is no such picture' USING ERRCODE = 'check_violation', HINT = 'imageGone';
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.images_are_there() OWNER TO pauseai_backoffice_owner;

--
-- Name: import_batch(text, app.source_kind, text, jsonb); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.import_batch(kind text, source app.source_kind, file_sha256 text, records jsonb) RETURNS jsonb
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    run uuid;
    item jsonb;
    made uuid;
    existing app.intake_records;
    changed app.intake_records;
    found_conflicts jsonb;
    outcome app.intake_status;
    tally jsonb := jsonb_build_object('received', 0, 'unchanged', 0, 'created', 0, 'attached', 0, 'review', 0,
                                       'conflict', 0, 'updated', 0, 'erased', 0);
  BEGIN
    IF jsonb_typeof(records) IS DISTINCT FROM 'array' THEN
      RAISE EXCEPTION 'records are an array' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    INSERT INTO app.imports (kind, started_by, file_sha256)
    VALUES (import_batch.kind, private.current_user_id(), import_batch.file_sha256)
    RETURNING id INTO run;
    FOR item IN SELECT * FROM jsonb_array_elements(records) LOOP
      tally := jsonb_set(tally, '{received}', to_jsonb((tally ->> 'received')::int + 1));
      PERFORM private.check_payload(item -> 'payload');
      -- A record of someone erased: counted, never brought back.
      IF EXISTS (SELECT 1 FROM app.intake_records i
                  WHERE i.source = import_batch.source
                    AND i.external_id = private.erased_ref(import_batch.source, item ->> 'external_id')) THEN
        tally := jsonb_set(tally, '{erased}', to_jsonb((tally ->> 'erased')::int + 1));
        CONTINUE;
      END IF;
      SELECT i.* INTO existing FROM app.intake_records i
       WHERE i.source = import_batch.source AND i.external_id = item ->> 'external_id' FOR UPDATE;
      IF FOUND AND existing.person_id IS NOT NULL
         AND EXISTS (SELECT 1 FROM app.people p
                      WHERE p.id = private.survivor(existing.person_id) AND p.anonymised_at IS NOT NULL) THEN
        tally := jsonb_set(tally, '{erased}', to_jsonb((tally ->> 'erased')::int + 1));
        CONTINUE;
      ELSIF FOUND AND existing.payload = item -> 'payload' THEN
        tally := jsonb_set(tally, '{unchanged}', to_jsonb((tally ->> 'unchanged')::int + 1));
        CONTINUE;
      ELSIF FOUND THEN
        UPDATE app.intake_records i SET payload = item -> 'payload', import_id = run WHERE i.id = existing.id;
        tally := jsonb_set(tally, '{updated}', to_jsonb((tally ->> 'updated')::int + 1));
        IF existing.person_id IS NOT NULL THEN
          -- Only what the source changed is attached again, so a value someone corrected by hand isn't proposed back at
          -- every sync; and what differs is kept, for the Bandeja to show and apply.
          SELECT i.* INTO changed FROM app.intake_records i WHERE i.id = existing.id;
          changed.payload := (SELECT coalesce(jsonb_object_agg(e.key, e.value), '{}')
                                FROM jsonb_each(item -> 'payload') AS e(key, value)
                               WHERE existing.payload -> e.key IS DISTINCT FROM e.value);
          found_conflicts := private.intake_attach(changed, private.survivor(existing.person_id));
          IF found_conflicts <> '{}' THEN
            UPDATE app.intake_records i
               SET status = 'conflict', conflicts = i.conflicts || found_conflicts, decided_at = NULL,
                   decided_by = NULL
             WHERE i.id = existing.id;
          END IF;
        END IF;
        CONTINUE;
      END IF;
      INSERT INTO app.intake_records (source, external_id, payload, import_id, reported_by)
      VALUES (import_batch.source, item ->> 'external_id', item -> 'payload', run, private.current_user_id())
      RETURNING id INTO made;
      outcome := private.intake_process(made, NULL, NULL);
      tally := jsonb_set(tally, ARRAY[outcome::text], to_jsonb(coalesce((tally ->> outcome::text)::int, 0) + 1));
    END LOOP;
    UPDATE app.imports i SET finished_at = now(), counts = tally WHERE i.id = run;
    RETURN tally || jsonb_build_object('import_id', run);
  END
  $$;


ALTER FUNCTION private.import_batch(kind text, source app.source_kind, file_sha256 text, records jsonb) OWNER TO pauseai_backoffice_owner;

--
-- Name: import_csv(text, jsonb); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.import_csv(file_sha256 text, rows jsonb) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT private.staff_can('admin', 'onboarding') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF jsonb_typeof(rows) IS DISTINCT FROM 'array' OR jsonb_array_length(rows) > 5000 THEN
      RAISE EXCEPTION 'rows are an array of at most 5000' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    RETURN private.import_batch('csv', 'csv', file_sha256,
      (SELECT coalesce(jsonb_agg(jsonb_build_object(
                'external_id', encode(pg_catalog.sha256(convert_to((r -> 'payload')::text, 'UTF8')), 'hex'),
                'payload', r -> 'payload')), '[]')
         FROM jsonb_array_elements(rows) r));
  END
  $$;


ALTER FUNCTION private.import_csv(file_sha256 text, rows jsonb) OWNER TO pauseai_backoffice_owner;

--
-- Name: inherit_privacy(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.inherit_privacy() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    holder uuid;
  BEGIN
    IF TG_TABLE_NAME = 'contact_events' THEN
      SELECT c.private_to INTO holder FROM app.contacts c WHERE c.id = NEW.contact_id;
    ELSE
      SELECT o.private_to INTO holder FROM app.organisations o WHERE o.id = NEW.organisation_id;
    END IF;
    IF holder IS NOT NULL THEN
      NEW.private_to := holder;
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.inherit_privacy() OWNER TO pauseai_backoffice_owner;

--
-- Name: intake_records; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.intake_records (
    id uuid DEFAULT uuidv7() NOT NULL,
    source app.source_kind NOT NULL,
    external_id text NOT NULL,
    payload jsonb NOT NULL,
    status app.intake_status DEFAULT 'pending'::app.intake_status NOT NULL,
    person_id uuid,
    candidates uuid[] DEFAULT '{}'::uuid[] NOT NULL,
    conflicts jsonb DEFAULT '{}'::jsonb NOT NULL,
    import_id uuid,
    reported_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    decided_at timestamp with time zone,
    decided_by uuid,
    CONSTRAINT intake_records_conflicts_check CHECK ((jsonb_typeof(conflicts) = 'object'::text)),
    CONSTRAINT intake_records_external_id_check CHECK (((length(external_id) >= 1) AND (length(external_id) <= 200))),
    CONSTRAINT intake_records_payload_check CHECK ((jsonb_typeof(payload) = 'object'::text))
);


ALTER TABLE app.intake_records OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN intake_records.external_id; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.intake_records.external_id IS 'personal data';


--
-- Name: COLUMN intake_records.payload; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.intake_records.payload IS 'personal data';


--
-- Name: COLUMN intake_records.conflicts; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.intake_records.conflicts IS 'personal data';


--
-- Name: intake_attach(app.intake_records, uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.intake_attach(intake app.intake_records, person uuid) RETURNS jsonb
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $_$
  DECLARE
    payload jsonb := intake.payload;
    subject app.people;
    conflicts jsonb := '{}';
    identity record;
    holder uuid;
    field text;
    proposed text;
    held text;
    taken text[] := '{}';
    channel uuid := private.arrival_channel(payload ->> 'arrival');
    today date := (now() AT TIME ZONE 'Europe/Madrid')::date;
    joined date := CASE WHEN jsonb_typeof(payload -> 'joined_on') = 'string'
                        THEN least((payload ->> 'joined_on')::date, today)
                        WHEN payload ? 'joined_on' THEN NULL
                        ELSE today END;
    gone date := least((payload ->> 'left_on')::date, today);
  BEGIN
    SELECT p.* INTO subject FROM app.people p WHERE p.id = person FOR UPDATE;
    FOR identity IN SELECT * FROM private.intake_identities(payload) LOOP
      SELECT private.survivor(i.person_id) INTO holder FROM app.identities i
       WHERE i.kind = identity.kind AND i.value = identity.value;
      IF holder IS NULL THEN
        INSERT INTO app.identities (person_id, kind, value, source)
        VALUES (person, identity.kind, identity.value, intake.source);
      ELSIF holder <> person THEN
        taken := taken || identity.value;
      END IF;
    END LOOP;
    IF cardinality(taken) > 0 THEN
      conflicts := conflicts || jsonb_build_object('identities', to_jsonb(taken));
    END IF;
    INSERT INTO app.person_sources (person_id, source, reported_by)
    VALUES (person, intake.source, intake.reported_by)
    ON CONFLICT DO NOTHING;

    IF coalesce(btrim(payload ->> 'name'), '') = '' THEN
      NULL;
    ELSIF subject.full_name IS NULL THEN
      UPDATE app.people p SET full_name = left(btrim(payload ->> 'name'), 200) WHERE p.id = person;
    ELSIF private.fold_name(payload ->> 'name') <> subject.name_folded THEN
      conflicts := conflicts || jsonb_build_object('full_name',
        jsonb_build_object('current', subject.full_name, 'proposed', btrim(payload ->> 'name')));
    END IF;
    FOREACH field IN ARRAY ARRAY['preferred_name', 'province', 'town', 'country', 'origin_country', 'origin_province',
                                 'how_heard'] LOOP
      proposed := nullif(btrim(payload ->> field), '');
      held := to_jsonb(subject) ->> field;
      IF proposed IS NULL THEN
        CONTINUE;
      ELSIF held IS NULL THEN
        EXECUTE format('UPDATE app.people SET %I = $1 WHERE id = $2', field) USING proposed, person;
      ELSIF private.fold_name(held) <> private.fold_name(proposed) THEN
        conflicts := conflicts || jsonb_build_object(field, jsonb_build_object('current', held, 'proposed', proposed));
      END IF;
    END LOOP;
    IF jsonb_typeof(payload -> 'languages') = 'array' THEN
      UPDATE app.people p
         SET languages = ARRAY(SELECT DISTINCT l FROM unnest(p.languages || ARRAY(
                                 SELECT jsonb_array_elements_text(payload -> 'languages'))) l ORDER BY l)
       WHERE p.id = person;
    END IF;
    IF payload ->> 'arrived_on' IS NOT NULL
       AND (subject.arrived_on IS NULL
            OR least((payload ->> 'arrived_on')::date, (now() AT TIME ZONE 'Europe/Madrid')::date) < subject.arrived_on) THEN
      UPDATE app.people p
         SET arrived_on = least((payload ->> 'arrived_on')::date, (now() AT TIME ZONE 'Europe/Madrid')::date)
       WHERE p.id = person;
    END IF;
    IF channel IS NOT NULL AND subject.arrival_channel_id IS NULL THEN
      UPDATE app.people p SET arrival_channel_id = channel WHERE p.id = person;
    END IF;

    IF payload ? 'left_on' THEN
      IF EXISTS (SELECT 1 FROM app.community_presence c WHERE c.person_id = person AND c.left_on = gone) THEN
        NULL;
      ELSIF EXISTS (SELECT 1 FROM app.community_presence c
                     WHERE c.person_id = person AND c.left_on IS NULL AND coalesce(c.joined_on, gone) <= gone) THEN
        UPDATE app.community_presence c SET left_on = gone, left_reported_by = intake.reported_by
         WHERE c.person_id = person AND c.left_on IS NULL;
      ELSE
        INSERT INTO app.community_presence (person_id, joined_on, left_on, chat, joined_reported_by, left_reported_by)
        VALUES (person, joined, gone, nullif(btrim(payload ->> 'chat'), ''), intake.reported_by, intake.reported_by);
      END IF;
    ELSIF (intake.source = 'telegram' OR payload ? 'chat' OR payload ? 'joined_on')
          AND NOT EXISTS (SELECT 1 FROM app.community_presence c
                           WHERE c.person_id = person
                             AND (c.left_on IS NULL
                                  OR (payload ? 'joined_on' AND c.joined_on IS NOT DISTINCT FROM joined))) THEN
      INSERT INTO app.community_presence (person_id, joined_on, chat, joined_reported_by)
      VALUES (person, joined, nullif(btrim(payload ->> 'chat'), ''), intake.reported_by);
    END IF;
    INSERT INTO app.person_events (person_id, kind, data)
    VALUES (person, CASE intake.source WHEN 'telegram' THEN 'reported'::app.event_kind
                                       WHEN 'manual' THEN 'reported'::app.event_kind
                                       ELSE 'imported'::app.event_kind END,
            jsonb_build_object('source', intake.source, 'intake_id', intake.id));
    IF coalesce(btrim(payload ->> 'note'), '') <> '' THEN
      INSERT INTO app.person_events (person_id, kind, body)
      VALUES (person, 'note', left(btrim(payload ->> 'note'), 4000));
    END IF;
    RETURN conflicts;
  END
  $_$;


ALTER FUNCTION private.intake_attach(intake app.intake_records, person uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: intake_create(app.intake_records); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.intake_create(intake app.intake_records) RETURNS uuid
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    person uuid;
    named boolean := coalesce(btrim(intake.payload ->> 'name'), '') <> '';
    today date := (now() AT TIME ZONE 'Europe/Madrid')::date;
  BEGIN
    IF NOT named
       AND NOT (intake.source IN ('telegram', 'manual', 'csv')
                AND EXISTS (SELECT 1 FROM private.intake_identities(intake.payload) x
                             WHERE x.kind IN ('phone', 'email', 'discord') AND btrim(x.value) <> '')) THEN
      RAISE EXCEPTION 'a new person needs a name, or a phone, an email or a Discord username'
        USING ERRCODE = 'check_violation';
    END IF;
    INSERT INTO app.people (full_name, stage, arrived_on, arrival_channel_id)
    VALUES (CASE WHEN named THEN left(btrim(intake.payload ->> 'name'), 200) END,
            CASE WHEN intake.payload ->> 'stage' IN ('new', 'welcomed', 'active', 'left')
                 THEN (intake.payload ->> 'stage')::app.stage ELSE 'new' END,
            CASE WHEN jsonb_typeof(intake.payload -> 'arrived_on') = 'null' THEN NULL
                 ELSE least(coalesce((intake.payload ->> 'arrived_on')::date, today), today) END,
            private.arrival_channel(intake.payload ->> 'arrival'))
    RETURNING id INTO person;
    PERFORM private.intake_attach(intake, person);
    RETURN person;
  END
  $$;


ALTER FUNCTION private.intake_create(intake app.intake_records) OWNER TO pauseai_backoffice_owner;

--
-- Name: intake_identities(jsonb); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.intake_identities(payload jsonb) RETURNS TABLE(kind app.identity_kind, value text)
    LANGUAGE sql IMMUTABLE
    SET search_path TO ''
    AS $$
    SELECT 'email'::app.identity_kind, e FROM jsonb_array_elements_text(coalesce(payload -> 'emails', '[]')) e
    UNION
    SELECT 'phone'::app.identity_kind, p FROM jsonb_array_elements_text(coalesce(payload -> 'phones', '[]')) p
    UNION
    SELECT 'discord'::app.identity_kind, d FROM jsonb_array_elements_text(coalesce(payload -> 'discords', '[]')) d
    UNION
    SELECT 'airtable'::app.identity_kind, payload ->> 'airtable_id' WHERE payload ? 'airtable_id'
  $$;


ALTER FUNCTION private.intake_identities(payload jsonb) OWNER TO pauseai_backoffice_owner;

--
-- Name: intake_process(uuid, text, uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.intake_process(intake_id uuid, decision text, target uuid) RETURNS app.intake_status
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    intake app.intake_records;
    exact uuid[];
    alike uuid[];
    person uuid;
    found_conflicts jsonb;
    outcome app.intake_status;
  BEGIN
    SELECT i.* INTO intake FROM app.intake_records i WHERE i.id = intake_id FOR UPDATE;
    IF intake.status NOT IN ('pending', 'review') THEN
      RETURN intake.status;
    END IF;
    IF decision = 'discard' THEN
      UPDATE app.intake_records i SET status = 'discarded', decided_at = now(),
             decided_by = private.current_user_id() WHERE i.id = intake_id;
      RETURN 'discarded';
    END IF;
    SELECT coalesce(array_agg(DISTINCT private.survivor(i.person_id)), '{}') INTO exact
      FROM private.intake_identities(intake.payload) x
      JOIN app.identities i ON i.kind = x.kind AND i.value = x.value;
    IF cardinality(exact) > 1 THEN
      UPDATE app.intake_records i SET status = 'review', candidates = exact WHERE i.id = intake_id;
      RETURN 'review';
    END IF;
    IF cardinality(exact) = 1 THEN
      person := exact[1];
    ELSIF decision = 'attach' THEN
      person := private.survivor(target);
      IF NOT EXISTS (SELECT 1 FROM app.people p WHERE p.id = person AND p.anonymised_at IS NULL) THEN
        RAISE EXCEPTION 'no person % to attach to', target USING ERRCODE = 'foreign_key_violation';
      END IF;
    ELSIF decision IS DISTINCT FROM 'new' THEN
      SELECT coalesce(array_agg(s.person_id), '{}') INTO alike
        FROM private.similar_people(intake.payload ->> 'name', intake.payload ->> 'province') s;
      IF cardinality(alike) > 0 THEN
        UPDATE app.intake_records i SET status = 'review', candidates = alike WHERE i.id = intake_id;
        RETURN 'review';
      END IF;
    END IF;

    IF person IS NULL THEN
      person := private.intake_create(intake);
      outcome := 'created';
      found_conflicts := '{}';
    ELSE
      found_conflicts := private.intake_attach(intake, person);
      outcome := CASE WHEN found_conflicts = '{}' THEN 'attached' ELSE 'conflict' END;
    END IF;
    UPDATE app.intake_records i
       SET status = outcome, person_id = person, candidates = '{}', conflicts = found_conflicts,
           decided_at = CASE WHEN outcome = 'conflict' THEN NULL ELSE now() END,
           decided_by = CASE WHEN outcome = 'conflict' THEN NULL ELSE private.current_user_id() END
     WHERE i.id = intake_id;
    RETURN outcome;
  END
  $$;


ALTER FUNCTION private.intake_process(intake_id uuid, decision text, target uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: invitation_transition(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.invitation_transition() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    decision text[] := ARRAY['accepted_at', 'accepted_by', 'revoked_at'];
  BEGIN
    IF OLD.accepted_at IS NOT NULL OR OLD.revoked_at IS NOT NULL THEN
      RAISE EXCEPTION 'invitation % is already decided', OLD.id USING ERRCODE = 'restrict_violation';
    END IF;
    IF (to_jsonb(NEW) - decision) IS DISTINCT FROM (to_jsonb(OLD) - decision) THEN
      RAISE EXCEPTION 'invitation %: only revoking or accepting it is allowed', OLD.id
        USING ERRCODE = 'restrict_violation';
    END IF;
    IF NEW.revoked_at IS NOT NULL AND NEW.accepted_at IS NULL AND NEW.accepted_by IS NULL THEN
      NEW.revoked_at := now();
    ELSIF NEW.revoked_at IS NULL AND (NEW.accepted_at IS NOT NULL OR NEW.accepted_by IS NOT NULL) THEN
      IF OLD.expires_at <= now() THEN
        RAISE EXCEPTION 'invitation % has expired', OLD.id USING ERRCODE = 'restrict_violation';
      END IF;
      NEW.accepted_at := now();
      NEW.accepted_by := private.current_user_id();
    ELSE
      RAISE EXCEPTION 'invitation %: revoke it or accept it', OLD.id USING ERRCODE = 'restrict_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.invitation_transition() OWNER TO pauseai_backoffice_owner;

--
-- Name: journal_entry_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.journal_entry_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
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


ALTER FUNCTION private.journal_entry_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: journal_line_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.journal_line_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    entries uuid[] := '{}';
  BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') THEN
      entries := entries || OLD.entry_id;
    END IF;
    IF TG_OP IN ('INSERT', 'UPDATE') THEN
      entries := entries || NEW.entry_id;
    END IF;
    IF EXISTS (SELECT 1 FROM app.journal_entries e WHERE e.id = ANY (entries) AND e.status = 'posted') THEN
      RAISE EXCEPTION 'a posted entry''s lines never change: reverse it' USING ERRCODE = 'restrict_violation';
    END IF;
    IF TG_OP <> 'DELETE'
       AND NOT EXISTS (SELECT 1 FROM app.ledger_accounts a
                        WHERE a.id = NEW.account_id AND a.active
                          AND NOT EXISTS (SELECT 1 FROM app.ledger_accounts c WHERE c.parent_code = a.code)) THEN
      RAISE EXCEPTION 'a line names an active account with no sub-accounts'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'journal_lines_account';
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.journal_line_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: keep_an_admin(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.keep_an_admin() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.active AND r.role = 'admin') THEN
      RAISE EXCEPTION 'the last active admin can''t be removed: make someone else admin first'
        USING ERRCODE = 'restrict_violation';
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.keep_an_admin() OWNER TO pauseai_backoffice_owner;

--
-- Name: ledger_account_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.ledger_account_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM app.journal_lines l JOIN app.ledger_accounts p ON p.id = l.account_id
                WHERE p.code = NEW.parent_code) THEN
      RAISE EXCEPTION 'an account with lines gets no sub-accounts'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'ledger_accounts_parent';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.ledger_account_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: link_code_needs_session(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.link_code_needs_session() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    PERFORM 1 FROM auth.sessions s
     WHERE s.id = NEW.session_id AND s.user_id = NEW.user_id AND s.aal = 2 AND s.expires_at > now()
       FOR KEY SHARE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'a link code needs its account''s signed-in session' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.link_code_needs_session() OWNER TO pauseai_backoffice_owner;

--
-- Name: link_needs_second_factor(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.link_needs_second_factor() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    PERFORM 1 FROM auth.users u WHERE u.id = NEW.user_id AND u.two_factor_enabled FOR SHARE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'a Telegram link needs its account''s second factor' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.link_needs_second_factor() OWNER TO pauseai_backoffice_owner;

--
-- Name: links_to_check(text[]); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.links_to_check(links text[]) RETURNS SETOF text
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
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


ALTER FUNCTION private.links_to_check(links text[]) OWNER TO pauseai_backoffice_owner;

--
-- Name: mailing_audience(uuid[]); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.mailing_audience(people uuid[]) RETURNS TABLE(person_id uuid, identity_id uuid, left_out text, refused boolean)
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
    WITH RECURSIVE asked AS (
      SELECT DISTINCT a.id FROM unnest(mailing_audience.people) AS a (id) WHERE a.id IS NOT NULL),
    chain (root, id) AS (
      SELECT a.id, a.id FROM asked a
      UNION
      SELECT c.root, p.id FROM chain c JOIN app.people p ON p.merged_into = c.id),
    answer AS (
      SELECT DISTINCT ON (c.root) c.root, k.granted
        FROM chain c JOIN app.consents k ON k.person_id = c.id AND k.kind = 'email'
       ORDER BY c.root, k.given_at DESC, k.created_at DESC, k.id DESC),
    address AS (
      SELECT DISTINCT ON (i.person_id) i.person_id, i.id
        FROM app.identities i JOIN asked a ON a.id = i.person_id
       WHERE i.kind = 'email'
       ORDER BY i.person_id, i.verified DESC, i.created_at, i.id)
    SELECT p.id, CASE WHEN v.left_out IS NULL THEN ad.id END, v.left_out, coalesce(NOT an.granted, false)
      FROM asked a
      JOIN app.people p ON p.id = a.id
      LEFT JOIN answer an ON an.root = p.id
      LEFT JOIN address ad ON ad.person_id = p.id
      CROSS JOIN LATERAL (
        SELECT CASE
                 WHEN p.anonymised_at IS NOT NULL THEN 'erased'
                 WHEN p.merged_into IS NOT NULL THEN 'merged'
                 WHEN p.stage = 'left' THEN 'left'
                 WHEN p.stage = 'discarded' THEN 'discarded'
                 WHEN an.granted IS FALSE THEN 'refused'
                 WHEN ad.id IS NULL THEN 'no_email'
               END AS left_out) v
  $$;


ALTER FUNCTION private.mailing_audience(people uuid[]) OWNER TO pauseai_backoffice_owner;

--
-- Name: mailing_claim(text[], integer); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.mailing_claim(token_hashes text[], daily_limit integer) RETURNS TABLE(recipient_id uuid, token_hash text, address text, name text, subject text, body text, body_nameless text, reply_to text, from_name text)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
  DECLARE
    room integer;
    taken integer := 0;
    pick record;
    who uuid;
    verdict record;
    sender record;
  BEGIN
    IF private.current_channel() IS NOT NULL THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF daily_limit IS NULL OR daily_limit NOT BETWEEN 1 AND 10000 OR token_hashes IS NULL
       OR cardinality(token_hashes) > 500 OR array_position(token_hashes, NULL) IS NOT NULL
       OR EXISTS (SELECT 1 FROM unnest(token_hashes) t WHERE t !~ '^[0-9a-f]{64}$') THEN
      RAISE EXCEPTION 'up to 500 tokens'' hashes and a daily limit of 1 to 10,000'
        USING ERRCODE = 'invalid_parameter_value';
    END IF;
    -- One claim at a time, so two never spend the same budget.
    PERFORM pg_advisory_xact_lock(hashtext('app.mailing_claim'));

    UPDATE app.mailing_recipients q SET status = 'unconfirmed'
     WHERE q.status = 'sending' AND q.claimed_at < now() - interval '1 hour';
    UPDATE app.mailings m SET status = 'stopped'
     WHERE m.status = 'sending'
       AND NOT EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                        WHERE s.user_id = m.sent_by AND s.active AND r.role = 'admin');

    SELECT st.mailing_reply_to AS reply_to INTO sender FROM app.settings st;

    room := least(cardinality(token_hashes),
                  daily_limit - (SELECT count(*)::integer FROM app.mailing_recipients q
                                  WHERE q.claimed_at > now() - interval '24 hours'));
    FOR pick IN
      SELECT q.id, q.person_id, q.identity_id, m.subject, m.body, m.body_nameless, m.reply_to,
             s.display_name AS sent_by_name
        FROM app.mailing_recipients q JOIN app.mailings m ON m.id = q.mailing_id
        LEFT JOIN app.staff s ON s.user_id = m.sent_by
       WHERE q.status = 'queued' AND m.status = 'sending'
       ORDER BY m.sent_at, m.id, q.id
         FOR UPDATE OF q SKIP LOCKED
    LOOP
      EXIT WHEN taken >= room;
      who := private.survivor(pick.person_id);
      SELECT a.* INTO verdict FROM private.mailing_audience(ARRAY[who]) a;
      IF NOT FOUND THEN
        UPDATE app.mailing_recipients q SET status = 'skipped', reason = 'erased' WHERE q.id = pick.id;
        CONTINUE;
      END IF;
      IF verdict.left_out IS NOT NULL THEN
        UPDATE app.mailing_recipients q SET status = 'skipped', reason = verdict.left_out WHERE q.id = pick.id;
        CONTINUE;
      END IF;
      IF pick.identity_id IS NULL OR NOT EXISTS (
           SELECT 1 FROM app.identities i WHERE i.id = pick.identity_id AND i.person_id = who AND i.kind = 'email') THEN
        UPDATE app.mailing_recipients q SET status = 'skipped', reason = 'no_email' WHERE q.id = pick.id;
        CONTINUE;
      END IF;
      taken := taken + 1;
      UPDATE app.mailing_recipients q
         SET status = 'sending', claimed_at = now(), tries = q.tries + 1, token_hash = token_hashes[taken]
       WHERE q.id = pick.id;
      RETURN QUERY
        SELECT pick.id, token_hashes[taken], i.value, coalesce(p.preferred_name, p.full_name),
               pick.subject, pick.body, pick.body_nameless, coalesce(pick.reply_to, sender.reply_to),
               pick.sent_by_name
          FROM app.identities i, app.people p
         WHERE i.id = pick.identity_id AND p.id = who;
    END LOOP;
    PERFORM private.finish_mailings();
  END
  $_$;


ALTER FUNCTION private.mailing_claim(token_hashes text[], daily_limit integer) OWNER TO pauseai_backoffice_owner;

--
-- Name: mailing_done(uuid, text, text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.mailing_done(recipient uuid, outcome text, failure text DEFAULT NULL::text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    target record;
  BEGIN
    IF private.current_channel() IS NOT NULL THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF outcome IS NULL OR outcome NOT IN ('sent', 'failed', 'retry') THEN
      RAISE EXCEPTION 'an outcome is sent, failed or retry' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    SELECT q.id, q.person_id, q.mailing_id, q.status, q.tries, m.subject INTO target
      FROM app.mailing_recipients q JOIN app.mailings m ON m.id = q.mailing_id
     WHERE q.id = mailing_done.recipient
       FOR UPDATE OF q;
    IF NOT FOUND OR target.status <> 'sending' THEN
      RETURN false;
    END IF;
    IF outcome = 'sent' THEN
      UPDATE app.mailing_recipients q SET status = 'sent', sent_at = now(), failure = NULL WHERE q.id = target.id;
      INSERT INTO app.person_events (person_id, kind, data)
      VALUES (private.survivor(target.person_id), 'emailed',
              jsonb_build_object('mailing', target.mailing_id, 'subject', target.subject));
    ELSE
      UPDATE app.mailing_recipients q
         SET status = CASE WHEN outcome = 'retry' AND target.tries < 3 THEN 'queued' ELSE 'failed' END::app.mailing_recipient_status,
             failure = mailing_done.failure
       WHERE q.id = target.id;
    END IF;
    PERFORM private.finish_mailings();
    RETURN true;
  END
  $$;


ALTER FUNCTION private.mailing_done(recipient uuid, outcome text, failure text) OWNER TO pauseai_backoffice_owner;

--
-- Name: mailing_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.mailing_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    by_owner boolean := (SELECT c.relowner FROM pg_catalog.pg_class c WHERE c.oid = TG_RELID)
                        = (SELECT r.oid FROM pg_catalog.pg_roles r WHERE r.rolname = current_user);
  BEGIN
    IF OLD.status <> 'draft'
       AND (NEW.subject, NEW.body, NEW.body_nameless, NEW.reply_to, NEW.criteria)
           IS DISTINCT FROM (OLD.subject, OLD.body, OLD.body_nameless, OLD.reply_to, OLD.criteria) THEN
      RAISE EXCEPTION 'an email that went out doesn''t change' USING ERRCODE = 'restrict_violation';
    END IF;
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF NOT by_owner AND NOT (OLD.status = 'sending' AND NEW.status = 'stopped') THEN
        RAISE EXCEPTION 'an email goes from sending to stopped, nothing else, here' USING ERRCODE = 'restrict_violation';
      END IF;
      IF NEW.status = 'stopped' THEN
        NEW.stopped_at := now();
        NEW.stopped_by := private.current_user_id();
      END IF;
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.mailing_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: content_items; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.content_items (
    id uuid DEFAULT uuidv7() NOT NULL,
    kind app.content_kind DEFAULT 'page'::app.content_kind NOT NULL,
    path text NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    language text DEFAULT 'es'::text NOT NULL,
    translation_of uuid,
    CONSTRAINT content_items_language_check CHECK ((language = ANY (ARRAY['es'::text, 'ca'::text, 'gl'::text, 'eu'::text]))),
    CONSTRAINT content_items_language_path CHECK (
CASE language
    WHEN 'es'::text THEN (path !~ '^/(ca|gl|eu)(/|$)'::text)
    ELSE starts_with(path, (('/'::text || language) || '/'::text))
END),
    CONSTRAINT content_items_path_check CHECK (((path ~ '^(/[a-z0-9]+(-[a-z0-9]+)*)+$'::text) AND (length(path) <= 200))),
    CONSTRAINT content_items_translation CHECK (((language = 'es'::text) = (translation_of IS NULL)))
);


ALTER TABLE app.content_items OWNER TO pauseai_backoffice_owner;

--
-- Name: may_be_shown(app.content_items); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.may_be_shown(item app.content_items) RETURNS boolean
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
    SELECT item.translation_of IS NULL
        OR (EXISTS (SELECT 1 FROM app.site_languages l WHERE l.language = item.language AND l.shown)
            AND EXISTS (SELECT 1 FROM app.content_publications p
                         WHERE p.item_id = item.translation_of AND p.published_revision_id IS NOT NULL))
  $$;


ALTER FUNCTION private.may_be_shown(item app.content_items) OWNER TO pauseai_backoffice_owner;

--
-- Name: may_intake(boolean); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.may_intake(bot boolean) RETURNS boolean
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
    SELECT private.staff_can('admin', 'onboarding') OR (bot AND private.bot_can('onboarding'))
  $$;


ALTER FUNCTION private.may_intake(bot boolean) OWNER TO pauseai_backoffice_owner;

--
-- Name: merge_people(uuid, uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.merge_people(survivor uuid, merged uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    kept app.people;
    gone app.people;
  BEGIN
    IF NOT private.staff_can('admin', 'onboarding') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF survivor = merged THEN
      RAISE EXCEPTION 'a person is not merged into themselves' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    -- Locked in id order, so two merges of the same pair never wait for each other.
    PERFORM 1 FROM app.people p WHERE p.id IN (survivor, merged) ORDER BY p.id FOR UPDATE;
    SELECT p.* INTO kept FROM app.people p WHERE p.id = survivor;
    SELECT p.* INTO gone FROM app.people p WHERE p.id = merged;
    IF kept.id IS NULL OR gone.id IS NULL OR kept.merged_into IS NOT NULL OR gone.merged_into IS NOT NULL
       OR kept.anonymised_at IS NOT NULL OR gone.anonymised_at IS NOT NULL THEN
      RAISE EXCEPTION 'both people must exist, and be neither merged nor anonymised' USING ERRCODE = 'restrict_violation';
    END IF;
    -- One account, one person: two records each linked to an account are two people, or one with two accounts, for an
    -- admin to sort out by unlinking one first.
    IF EXISTS (SELECT 1 FROM app.staff s WHERE s.person_id = survivor)
       AND EXISTS (SELECT 1 FROM app.staff s WHERE s.person_id = merged) THEN
      RAISE EXCEPTION 'both people are linked to team accounts' USING ERRCODE = 'restrict_violation';
    END IF;

    INSERT INTO app.person_events (person_id, kind, data)
    VALUES (merged, 'merged', jsonb_build_object('into', survivor, 'snapshot', to_jsonb(gone) - 'name_folded',
              'identities', (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', i.kind, 'value', i.value)), '[]')
                               FROM app.identities i WHERE i.person_id = merged)));
    INSERT INTO app.person_events (person_id, kind, data)
    VALUES (survivor, 'merged', jsonb_build_object('from', merged));

    UPDATE app.identities i SET person_id = survivor WHERE i.person_id = merged;
    INSERT INTO app.person_sources (person_id, source, first_seen_at, reported_by)
    SELECT survivor, s.source, s.first_seen_at, s.reported_by FROM app.person_sources s WHERE s.person_id = merged
    ON CONFLICT (person_id, source) DO UPDATE
      SET first_seen_at = least(app.person_sources.first_seen_at, EXCLUDED.first_seen_at);
    DELETE FROM app.person_sources s WHERE s.person_id = merged;
    -- One open period at most: the tombstone's open one closes into the survivor's if the survivor has its own.
    IF EXISTS (SELECT 1 FROM app.community_presence c WHERE c.person_id = survivor AND c.left_on IS NULL) THEN
      UPDATE app.community_presence c SET left_on = (now() AT TIME ZONE 'Europe/Madrid')::date
       WHERE c.person_id = merged AND c.left_on IS NULL;
    END IF;
    UPDATE app.community_presence c SET person_id = survivor WHERE c.person_id = merged;
    UPDATE app.intake_records i SET person_id = survivor WHERE i.person_id = merged;
    UPDATE app.intake_records i SET candidates = array_remove(i.candidates, merged)
     WHERE merged = ANY (i.candidates);

    UPDATE app.people p
       SET full_name = coalesce(p.full_name, gone.full_name),
           owner_id = coalesce(p.owner_id, gone.owner_id),
           next_action = coalesce(p.next_action, gone.next_action),
           next_action_due = CASE WHEN p.next_action IS NULL THEN gone.next_action_due ELSE p.next_action_due END,
           preferred_name = coalesce(p.preferred_name, gone.preferred_name),
           province = coalesce(p.province, gone.province),
           town = coalesce(p.town, gone.town),
           country = coalesce(p.country, gone.country),
           origin_country = coalesce(p.origin_country, gone.origin_country),
           origin_province = coalesce(p.origin_province, gone.origin_province),
           pronouns = coalesce(p.pronouns, gone.pronouns),
           availability = coalesce(p.availability, gone.availability),
           how_heard = coalesce(p.how_heard, gone.how_heard),
           summary = coalesce(p.summary, gone.summary),
           languages = ARRAY(SELECT DISTINCT l FROM unnest(p.languages || gone.languages) l ORDER BY l),
           profile_completed_at = greatest(p.profile_completed_at, gone.profile_completed_at),
           arrived_on = least(p.arrived_on, gone.arrived_on),
           arrival_channel_id = coalesce(p.arrival_channel_id, gone.arrival_channel_id)
     WHERE p.id = survivor;
    -- The account follows its person to the survivor.
    UPDATE app.staff s SET person_id = survivor WHERE s.person_id = merged;
    UPDATE app.people p SET merged_into = survivor, owner_id = NULL, next_action = NULL, next_action_due = NULL
     WHERE p.id = merged;
  END
  $$;


ALTER FUNCTION private.merge_people(survivor uuid, merged uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: merge_private_contact(uuid, uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.merge_private_contact(private_contact uuid, team_contact uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    mine app.contacts;
  BEGIN
    IF NOT private.staff_can('admin', 'outreach') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    SELECT c.* INTO mine FROM app.contacts c
     WHERE c.id = private_contact AND c.private_to = private.current_user_id() AND c.anonymised_at IS NULL
       FOR UPDATE;
    IF NOT FOUND THEN
      RETURN false;
    END IF;
    PERFORM 1 FROM app.contacts c
     WHERE c.id = team_contact AND c.private_to IS NULL AND c.anonymised_at IS NULL FOR UPDATE;
    IF NOT FOUND THEN
      RETURN false;
    END IF;
    -- The team contact keeps its details and takes the ones it lacks; the lists are joined, the team's first. It takes
    -- the private one's organisation only if that is the team's: a team contact is never at a private one.
    UPDATE app.contacts c
       SET person_name = coalesce(c.person_name, mine.person_name),
           role = coalesce(c.role, mine.role),
           organisation_id = coalesce(c.organisation_id, (SELECT o.id FROM app.organisations o
                                                           WHERE o.id = mine.organisation_id AND o.private_to IS NULL)),
           emails = (c.emails || mine.emails)[1:10],
           phones = (c.phones || mine.phones)[1:10],
           websites = (c.websites || mine.websites)[1:10],
           socials = (c.socials || mine.socials)[1:10]
     WHERE c.id = team_contact;
    PERFORM set_config('app.redact', 'on', true);
    UPDATE app.contact_events e
       SET contact_id = team_contact,
           private_to = CASE WHEN current_setting('app.share_history', true) = 'on' THEN NULL ELSE e.private_to END
     WHERE e.contact_id = private_contact;
    PERFORM set_config('app.redact', '', true);
    DELETE FROM app.contacts c WHERE c.id = private_contact;
    INSERT INTO app.contact_events (contact_id, kind, data)
    VALUES (team_contact, 'shared', jsonb_build_object('merged', true));
    RETURN true;
  END
  $$;


ALTER FUNCTION private.merge_private_contact(private_contact uuid, team_contact uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: message_template_version(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.message_template_version() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.body IS DISTINCT FROM OLD.body OR NEW.body_nameless IS DISTINCT FROM OLD.body_nameless THEN
      NEW.version := OLD.version + 1;
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.message_template_version() OWNER TO pauseai_backoffice_owner;

--
-- Name: own_display_name(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.own_display_name() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.display_name IS DISTINCT FROM OLD.display_name AND private.current_user_id() IS NOT NULL
       AND private.current_user_id() IS DISTINCT FROM NEW.user_id THEN
      RAISE EXCEPTION 'only its own person changes a display name'
        USING ERRCODE = 'insufficient_privilege', HINT = 'ownName';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.own_display_name() OWNER TO pauseai_backoffice_owner;

--
-- Name: passkey_needs_second_factor(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.passkey_needs_second_factor() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    PERFORM 1 FROM auth.users u WHERE u.id = NEW.user_id AND u.two_factor_enabled FOR SHARE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'a passkey needs its account''s second factor' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.passkey_needs_second_factor() OWNER TO pauseai_backoffice_owner;

--
-- Name: pending_invitation(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.pending_invitation(token_hash text) RETURNS TABLE(email text, roles app.staff_role[])
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT i.email, i.roles
      FROM app.invitations i
     WHERE i.token_hash = pending_invitation.token_hash
       AND i.accepted_at IS NULL
       AND i.revoked_at IS NULL
       AND i.expires_at > now()
       AND EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.user_id = i.created_by AND s.active AND r.role = 'admin')
  $$;


ALTER FUNCTION private.pending_invitation(token_hash text) OWNER TO pauseai_backoffice_owner;

--
-- Name: person_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.person_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF OLD.full_name IS NOT NULL AND NEW.full_name IS NULL THEN
      RAISE EXCEPTION 'a person''s name, once known, stays' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW.stage IN ('left', 'discarded') THEN
      NEW.next_action := NULL;
      NEW.next_action_due := NULL;
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.person_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: person_timeline(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.person_timeline() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF TG_OP = 'INSERT' THEN
      INSERT INTO app.person_events (person_id, kind, data)
      VALUES (NEW.id, 'created', jsonb_build_object('stage', NEW.stage));
      RETURN NULL;
    END IF;
    IF NEW.stage IS DISTINCT FROM OLD.stage THEN
      INSERT INTO app.person_events (person_id, kind, data, happened_on)
      VALUES (NEW.id, 'stage_changed', jsonb_build_object('from', OLD.stage, 'to', NEW.stage),
              nullif(current_setting('app.happened_on', true), '')::date);
    END IF;
    IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
      INSERT INTO app.person_events (person_id, kind, data)
      VALUES (NEW.id, 'owner_changed', jsonb_build_object('from', OLD.owner_id, 'to', NEW.owner_id));
    END IF;
    IF (NEW.next_action, NEW.next_action_due) IS DISTINCT FROM (OLD.next_action, OLD.next_action_due)
       AND NEW.stage NOT IN ('left', 'discarded') THEN
      INSERT INTO app.person_events (person_id, kind, body, data)
      VALUES (NEW.id, 'next_action_set', NEW.next_action, jsonb_build_object('due', NEW.next_action_due));
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.person_timeline() OWNER TO pauseai_backoffice_owner;

--
-- Name: presence_timeline(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.presence_timeline() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    today date := (now() AT TIME ZONE 'Europe/Madrid')::date;
  BEGIN
    IF TG_OP = 'INSERT' AND NEW.joined_on IS NOT NULL THEN
      INSERT INTO app.person_events (person_id, kind, data, happened_on)
      VALUES (NEW.person_id, 'joined', jsonb_build_object('on', NEW.joined_on, 'chat', NEW.chat),
              CASE WHEN NEW.joined_on <= today THEN NEW.joined_on END);
    END IF;
    IF NEW.left_on IS NOT NULL AND (TG_OP = 'INSERT' OR OLD.left_on IS NULL) THEN
      INSERT INTO app.person_events (person_id, kind, data, happened_on)
      VALUES (NEW.person_id, 'left', jsonb_build_object('on', NEW.left_on),
              CASE WHEN NEW.left_on <= today THEN NEW.left_on END);
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.presence_timeline() OWNER TO pauseai_backoffice_owner;

--
-- Name: private_records(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.private_records() RETURNS TABLE(user_id uuid, contacts integer, organisations integer, notes integer)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN QUERY
      SELECT r.user_id, r.contacts, r.organisations, r.notes
        FROM (SELECT s.user_id,
                     (SELECT count(*)::integer FROM app.contacts c WHERE c.private_to = s.user_id) AS contacts,
                     (SELECT count(*)::integer FROM app.organisations o WHERE o.private_to = s.user_id)
                       AS organisations,
                     (SELECT count(*)::integer FROM app.contact_events e
                       WHERE e.private_to = s.user_id AND e.kind = 'note')
                     + (SELECT count(*)::integer FROM app.organisation_notes n WHERE n.private_to = s.user_id)
                       AS notes
                FROM app.staff s WHERE NOT s.active) r
       WHERE r.contacts + r.organisations + r.notes > 0
       ORDER BY r.user_id;
  END
  $$;


ALTER FUNCTION private.private_records() OWNER TO pauseai_backoffice_owner;

--
-- Name: private_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.private_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    holder uuid;
  BEGIN
    IF TG_OP = 'UPDATE' AND OLD.private_to IS NULL AND NEW.private_to IS NOT NULL THEN
      RAISE EXCEPTION 'a record the team has stays the team''s'
        USING ERRCODE = 'check_violation', HINT = 'shared';
    END IF;
    IF TG_TABLE_NAME = 'contacts' THEN
      IF NEW.organisation_id IS NOT NULL
         AND (TG_OP = 'INSERT' OR NEW.organisation_id IS DISTINCT FROM OLD.organisation_id
              OR NEW.private_to IS DISTINCT FROM OLD.private_to) THEN
        SELECT o.private_to INTO holder FROM app.organisations o WHERE o.id = NEW.organisation_id;
        IF NOT FOUND OR (holder IS NOT NULL AND holder IS DISTINCT FROM NEW.private_to) THEN
          RAISE EXCEPTION 'the contact''s organisation is private'
            USING ERRCODE = 'check_violation', HINT = 'organisationPrivate';
        END IF;
      END IF;
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.private_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: published_content(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.published_content(content_path text) RETURNS TABLE(kind app.content_kind, path text, title text, description text, description_shown boolean, body text, happened_on date, byline text, published_at timestamp with time zone, theme text, claim text, answer text, sources text, cover_image uuid, cover_x smallint, cover_y smallint, written_by text, translated_by text, language text, original_path text, is_behind boolean)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT CASE WHEN p.theme IS NULL THEN 'page' ELSE 'doubt' END::app.content_kind, p.path, p.title, p.description,
           p.description_shown, p.body, NULL::date, NULL::text, p.published_at, p.theme, p.claim,
           CASE WHEN p.theme IS NULL THEN p.answer ELSE coalesce(p.answer, p.description, p.title) END, p.sources,
           p.cover_image, p.cover_x, p.cover_y, p.written_by, p.translated_by, p.language, p.original_path, p.is_behind
      FROM private.published_page(published_content.content_path) p
  $$;


ALTER FUNCTION private.published_content(content_path text) OWNER TO pauseai_backoffice_owner;

--
-- Name: published_doubts(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.published_doubts() RETURNS TABLE(path text, title text, theme text, claim text, answer text, keywords text, has_more boolean, page text, "position" integer, language text, original_path text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $_$
    SELECT p.path, p.title, p.theme, p.claim, coalesce(p.answer, p.description, p.title), p.keywords, p.has_more,
           section.path, p.position, p.language, p.original_path
      FROM private.published_pages() p
      LEFT JOIN private.published_pages() section
        ON section.path = regexp_replace(coalesce(p.original_path, p.path), '/[^/]*$', '')
     WHERE p.theme IS NOT NULL
     ORDER BY p.path
  $_$;


ALTER FUNCTION private.published_doubts() OWNER TO pauseai_backoffice_owner;

--
-- Name: published_home(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.published_home() RETURNS TABLE(document jsonb, pages jsonb, feeds jsonb)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $_$
    SELECT v.document,
           coalesce((SELECT jsonb_object_agg(i.id, i.path)
                       FROM app.content_items i
                       JOIN app.content_publications p ON p.item_id = i.id
                      WHERE p.published_revision_id IS NOT NULL), '{}'::jsonb),
           coalesce((SELECT jsonb_agg(jsonb_build_object(
                              'id', f.id, 'kind', f.kind, 'name', f.name, 'url', f.url,
                              'items', coalesce((
                                SELECT jsonb_agg(jsonb_build_object(
                                         'id', i.id, 'title', i.title, 'url', i.url, 'summary', i.summary,
                                         'at', i.happens_at, 'endsAt', i.ends_at, 'place', i.place,
                                         'image', i.image_version) ORDER BY i.happens_at DESC, i.id)
                                  FROM app.site_feed_items i
                                 WHERE i.feed_id = f.id
                                   AND NOT EXISTS (SELECT 1 FROM app.site_feed_hidden_items h
                                                    WHERE h.feed_id = i.feed_id AND h.key = i.key)), '[]'::jsonb))
                              ORDER BY f.id)
                       FROM app.site_feeds f
                      WHERE NOT f.removed
                        AND f.id::text IN (
                              SELECT named #>> '{}'
                                FROM jsonb_path_query(v.document,
                                       '$.blocks[*] ? (!(@.hidden == true)).feeds[*]') AS named)), '[]'::jsonb)
      FROM app.site_home_publication h
      JOIN app.site_home_revisions v ON v.id = h.revision_id
  $_$;


ALTER FUNCTION private.published_home() OWNER TO pauseai_backoffice_owner;

--
-- Name: published_images(uuid[]); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.published_images(images uuid[]) RETURNS TABLE(id uuid, alt text, width integer, height integer, credit text, credit_url text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT i.id, i.alt, i.width, i.height, i.credit, i.credit_url
      FROM app.content_images i
     WHERE i.id = ANY (images)
       AND (EXISTS (SELECT 1 FROM app.content_items c
                      JOIN app.content_publications p ON p.item_id = c.id
                      JOIN app.content_revisions r ON r.id = p.published_revision_id
                     WHERE (strpos(r.body, 'imagen:' || i.id) > 0 OR r.cover_image = i.id)
                       AND private.may_be_shown(c))
            OR EXISTS (SELECT 1 FROM app.site_home_publication p
                         JOIN app.site_home_revisions r ON r.id = p.revision_id
                        WHERE strpos(r.document::text, 'imagen:' || i.id) > 0))
  $$;


ALTER FUNCTION private.published_images(images uuid[]) OWNER TO pauseai_backoffice_owner;

--
-- Name: published_index(app.content_kind); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.published_index(content_kind app.content_kind) RETURNS TABLE(kind app.content_kind, path text, title text, description text, happened_on date, byline text, published_at timestamp with time zone, cover_image uuid, cover_x smallint, cover_y smallint, language text, original_path text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT published_index.content_kind, p.path, p.title, p.description, NULL::date, NULL::text, p.published_at,
           p.cover_image, p.cover_x, p.cover_y, p.language, p.original_path
      FROM private.published_pages() p
     WHERE published_index.content_kind = CASE WHEN p.theme IS NULL THEN 'page' ELSE 'doubt' END::app.content_kind
     ORDER BY (p.published_at AT TIME ZONE 'Europe/Madrid')::date DESC, p.path
  $$;


ALTER FUNCTION private.published_index(content_kind app.content_kind) OWNER TO pauseai_backoffice_owner;

--
-- Name: published_navigation(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.published_navigation() RETURNS TABLE(document jsonb, pages jsonb)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT v.document,
           coalesce((SELECT jsonb_object_agg(i.id, i.path)
                       FROM app.content_items i
                       JOIN app.content_publications p ON p.item_id = i.id
                      WHERE p.published_revision_id IS NOT NULL), '{}'::jsonb)
      FROM app.site_navigation_publication n
      JOIN app.site_navigation_revisions v ON v.id = n.revision_id
  $$;


ALTER FUNCTION private.published_navigation() OWNER TO pauseai_backoffice_owner;

--
-- Name: published_page(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.published_page(page_path text) RETURNS TABLE(path text, title text, description text, description_shown boolean, body text, published_at timestamp with time zone, theme text, claim text, answer text, sources text, cover_image uuid, cover_x smallint, cover_y smallint, written_by text, translated_by text, language text, original_path text, is_behind boolean, findable boolean)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT i.path, r.title, r.description, o.description_shown, r.body, p.published_at,
           t.name, r.claim, r.answer, r.sources, o.cover_image, o.cover_x, o.cover_y,
           r.written_by, r.translated_by, i.language,
           CASE WHEN i.translation_of IS NOT NULL THEN original.path END,
           i.translation_of IS NOT NULL AND private.words_have_changed(r.translated_from), o.findable
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      JOIN app.content_items original ON original.id = coalesce(i.translation_of, i.id)
      JOIN app.content_publications op ON op.item_id = original.id
      JOIN app.content_revisions o ON o.id = op.published_revision_id
      LEFT JOIN app.section_themes t ON t.id = o.theme_id AND t.page_id = private.section_of(original)
     WHERE i.path = published_page.page_path AND private.may_be_shown(i)
  $$;


ALTER FUNCTION private.published_page(page_path text) OWNER TO pauseai_backoffice_owner;

--
-- Name: published_pages(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.published_pages() RETURNS TABLE(path text, title text, description text, published_at timestamp with time zone, theme text, "position" integer, claim text, answer text, keywords text, has_more boolean, cover_image uuid, cover_x smallint, cover_y smallint, language text, original_path text, findable boolean)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT i.path, r.title, r.description, p.published_at, t.name, t.position, r.claim, r.answer, r.keywords,
           btrim(r.body) <> '', o.cover_image, o.cover_x, o.cover_y,
           i.language, CASE WHEN i.translation_of IS NOT NULL THEN original.path END, o.findable
      FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
      JOIN app.content_items original ON original.id = coalesce(i.translation_of, i.id)
      JOIN app.content_publications op ON op.item_id = original.id
      JOIN app.content_revisions o ON o.id = op.published_revision_id
      LEFT JOIN app.section_themes t ON t.id = o.theme_id AND t.page_id = private.section_of(original)
     WHERE private.may_be_shown(i)
     ORDER BY i.path
  $$;


ALTER FUNCTION private.published_pages() OWNER TO pauseai_backoffice_owner;

--
-- Name: queue_mailing(uuid, uuid[]); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.queue_mailing(mailing uuid, people uuid[]) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    draft app.mailings;
    queued integer;
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF cardinality(queue_mailing.people) > 5000 THEN
      RAISE EXCEPTION 'an email goes to 5,000 people at most' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    SELECT m.* INTO draft FROM app.mailings m WHERE m.id = queue_mailing.mailing FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'no such email' USING ERRCODE = 'no_data_found';
    END IF;
    IF draft.status <> 'draft' THEN
      RAISE EXCEPTION 'email % went out already', draft.id USING ERRCODE = 'object_not_in_prerequisite_state';
    END IF;
    INSERT INTO app.mailing_recipients (mailing_id, person_id, identity_id)
    SELECT draft.id, a.person_id, a.identity_id
      FROM private.mailing_audience(queue_mailing.people) a
     WHERE a.left_out IS NULL;
    GET DIAGNOSTICS queued = ROW_COUNT;
    IF queued = 0 THEN
      RAISE EXCEPTION 'nobody would get email %', draft.id USING ERRCODE = 'cardinality_violation';
    END IF;
    UPDATE app.mailings m SET status = 'sending', sent_by = private.current_user_id(), sent_at = now()
     WHERE m.id = draft.id;
    RETURN queued;
  END
  $$;


ALTER FUNCTION private.queue_mailing(mailing uuid, people uuid[]) OWNER TO pauseai_backoffice_owner;

--
-- Name: receipt_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.receipt_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF TG_OP = 'DELETE' THEN
      IF EXISTS (SELECT 1 FROM app.journal_entries e WHERE e.id = OLD.entry_id AND e.status = 'posted') THEN
        RAISE EXCEPTION 'a posted entry''s receipts are kept with it' USING ERRCODE = 'restrict_violation';
      END IF;
      RETURN OLD;
    END IF;
    IF EXISTS (SELECT 1 FROM app.journal_entries e JOIN app.fiscal_years y ON y.year = e.fiscal_year
                WHERE e.id = NEW.entry_id AND y.status = 'closed') THEN
      RAISE EXCEPTION 'nothing is written dated in a closed year' USING ERRCODE = 'restrict_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.receipt_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: receipts_without_row(uuid[]); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.receipts_without_row(ids uuid[]) RETURNS SETOF uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT i.id FROM unnest(ids) AS i(id)
     WHERE NOT EXISTS (SELECT 1 FROM app.receipts r WHERE r.id = i.id)
  $$;


ALTER FUNCTION private.receipts_without_row(ids uuid[]) OWNER TO pauseai_backoffice_owner;

--
-- Name: record_feed_read(uuid, text, jsonb); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.record_feed_read(feed uuid, failure text, things jsonb) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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


ALTER FUNCTION private.record_feed_read(feed uuid, failure text, things jsonb) OWNER TO pauseai_backoffice_owner;

--
-- Name: record_link_checks(text[], jsonb); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.record_link_checks(links text[], answers jsonb) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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


ALTER FUNCTION private.record_link_checks(links text[], answers jsonb) OWNER TO pauseai_backoffice_owner;

--
-- Name: redirect_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.redirect_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM app.content_items i WHERE i.path = NEW.from_path) THEN
      RAISE EXCEPTION 'a page is at that address' USING ERRCODE = 'check_violation', HINT = 'pageThere';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM app.content_items i WHERE i.path = NEW.to_path) THEN
      RAISE EXCEPTION 'no page is at that address' USING ERRCODE = 'check_violation', HINT = 'noPage';
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.redirect_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: refuse_anonymised_detail(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.refuse_anonymised_detail() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM app.people p WHERE p.id = NEW.person_id AND p.anonymised_at IS NOT NULL) THEN
      RAISE EXCEPTION 'person % was erased', NEW.person_id USING ERRCODE = 'restrict_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.refuse_anonymised_detail() OWNER TO pauseai_backoffice_owner;

--
-- Name: refuse_anonymised_person(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.refuse_anonymised_person() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    RAISE EXCEPTION 'person % was erased', OLD.id USING ERRCODE = 'restrict_violation';
  END
  $$;


ALTER FUNCTION private.refuse_anonymised_person() OWNER TO pauseai_backoffice_owner;

--
-- Name: report_leave(uuid, date); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.report_leave(person uuid, left_on date DEFAULT NULL::date) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    day date := coalesce(left_on, (now() AT TIME ZONE 'Europe/Madrid')::date);
  BEGIN
    IF NOT private.may_intake(true) THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM app.people p WHERE p.id = person AND p.merged_into IS NULL
                                                 AND p.anonymised_at IS NULL) THEN
      RETURN false;
    END IF;
    UPDATE app.community_presence c SET left_on = greatest(day, coalesce(c.joined_on, day)),
           left_reported_by = private.current_user_id()
     WHERE c.person_id = person AND c.left_on IS NULL;
    IF NOT FOUND THEN
      INSERT INTO app.community_presence (person_id, left_on, left_reported_by)
      VALUES (person, day, private.current_user_id());
    END IF;
    RETURN true;
  END
  $$;


ALTER FUNCTION private.report_leave(person uuid, left_on date) OWNER TO pauseai_backoffice_owner;

--
-- Name: resolve_intake(uuid, text, uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.resolve_intake(intake_id uuid, decision text, target uuid DEFAULT NULL::uuid) RETURNS app.intake_status
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
  DECLARE
    intake app.intake_records;
    field text;
    census jsonb;
    outcome app.intake_status;
  BEGIN
    IF NOT private.staff_can('admin', 'onboarding') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    SELECT i.* INTO intake FROM app.intake_records i WHERE i.id = intake_id FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'no intake record %', intake_id USING ERRCODE = 'no_data_found';
    END IF;
    census := intake.conflicts -> 'census';
    IF intake.status = 'review' AND census IS NOT NULL AND decision IN ('attach', 'new') THEN
      IF decision = 'new' THEN
        RAISE EXCEPTION 'a census answer that matched two people is attached to one of them, or discarded'
          USING ERRCODE = 'restrict_violation';
      END IF;
      IF target IS NULL OR NOT (target = ANY (intake.candidates)) THEN
        RAISE EXCEPTION 'attach to one of the candidates' USING ERRCODE = 'invalid_parameter_value';
      END IF;
      UPDATE app.intake_records i
         SET status = 'conflict', person_id = private.survivor(target), candidates = '{}'
       WHERE i.id = intake_id;
      RETURN 'conflict';
    END IF;
    IF intake.status = 'review' AND decision IN ('attach', 'new', 'discard') THEN
      IF decision = 'attach'
         AND (target IS NULL OR (intake.source = 'census' AND NOT (target = ANY (intake.candidates)))) THEN
        RAISE EXCEPTION 'attach to someone; a census answer, to one of its candidates'
          USING ERRCODE = 'invalid_parameter_value';
      END IF;
      outcome := private.intake_process(intake_id, decision, target);
      IF census IS NOT NULL AND outcome IN ('attached', 'conflict', 'created') THEN
        UPDATE app.intake_records i
           SET status = 'conflict', conflicts = i.conflicts || jsonb_build_object('census', census),
               decided_at = NULL, decided_by = NULL
         WHERE i.id = intake_id;
        RETURN 'conflict';
      END IF;
      RETURN outcome;
    END IF;
    IF intake.status = 'conflict' AND decision IN ('apply', 'keep') THEN
      IF decision = 'apply' THEN
        FOR field IN SELECT k FROM jsonb_object_keys(intake.conflicts) k WHERE k NOT IN ('identities', 'census') LOOP
          EXECUTE format('UPDATE app.people SET %I = $1 WHERE id = $2', field)
            USING intake.conflicts -> field ->> 'proposed', intake.person_id;
        END LOOP;
        IF census IS NOT NULL THEN
          PERFORM private.census_apply(intake.person_id, census, 'generic');
        END IF;
      END IF;
      UPDATE app.intake_records i SET status = 'attached', conflicts = '{}', decided_at = now(),
             decided_by = private.current_user_id() WHERE i.id = intake_id;
      RETURN 'attached';
    END IF;
    RAISE EXCEPTION 'intake record % is %: % is not a decision for it', intake_id, intake.status, decision
      USING ERRCODE = 'restrict_violation';
  END
  $_$;


ALTER FUNCTION private.resolve_intake(intake_id uuid, decision text, target uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: revoke_assistant_keys(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.revoke_assistant_keys() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.user_id = OLD.user_id AND s.active AND r.role IN ('redaccion', 'publicacion')) THEN
      DELETE FROM auth.assistant_keys k WHERE k.user_id = OLD.user_id;
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.revoke_assistant_keys() OWNER TO pauseai_backoffice_owner;

--
-- Name: rights_contacts(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.rights_contacts(query text) RETURNS TABLE(id uuid, organisation text, person_name text, is_private boolean)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    wanted text := lower(btrim(query));
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN QUERY
      SELECT c.id, o.name, c.person_name, c.private_to IS NOT NULL
        FROM app.contacts c LEFT JOIN app.organisations o ON o.id = c.organisation_id
       WHERE c.anonymised_at IS NULL AND wanted <> ''
         AND (wanted = ANY (c.emails) OR btrim(query) = ANY (c.phones) OR lower(c.person_name) = wanted)
       ORDER BY o.name, c.person_name, c.id
       LIMIT 50;
  END
  $$;


ALTER FUNCTION private.rights_contacts(query text) OWNER TO pauseai_backoffice_owner;

--
-- Name: section_of(app.content_items); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.section_of(item app.content_items) RETURNS uuid
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $_$
    SELECT section.id
      FROM app.content_items original
      JOIN app.content_items section ON section.path = regexp_replace(original.path, '/[^/]*$', '')
     WHERE original.id = coalesce(item.translation_of, item.id)
  $_$;


ALTER FUNCTION private.section_of(item app.content_items) OWNER TO pauseai_backoffice_owner;

--
-- Name: section_theme_page(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.section_theme_page() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM app.content_items i WHERE i.id = NEW.page_id AND i.translation_of IS NULL) THEN
      RAISE EXCEPTION 'a theme is of a page in Spanish' USING ERRCODE = 'check_violation', HINT = 'noPage';
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.section_theme_page() OWNER TO pauseai_backoffice_owner;

--
-- Name: section_theme_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.section_theme_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF TG_OP = 'INSERT' THEN
      NEW.position := coalesce((SELECT max(t.position) + 1 FROM app.section_themes t WHERE t.page_id = NEW.page_id), 0);
    ELSIF NEW.removed AND NOT OLD.removed AND private.section_theme_used(NEW.id) THEN
      RAISE EXCEPTION 'a page is under this theme' USING ERRCODE = 'check_violation', HINT = 'themeUsed';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.section_theme_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: section_theme_used(uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.section_theme_used(theme uuid) RETURNS boolean
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
    SELECT EXISTS (
      SELECT 1
        FROM app.section_themes t
        JOIN app.content_revisions v ON v.theme_id = t.id
        JOIN app.content_items i ON i.id = v.item_id
        LEFT JOIN app.content_publications p ON p.item_id = i.id
       WHERE t.id = section_theme_used.theme
         AND private.section_of(i) = t.page_id
         AND v.id IN (p.published_revision_id, p.scheduled_revision_id,
                      (SELECT latest.id FROM app.content_revisions latest
                        WHERE latest.item_id = i.id ORDER BY latest.created_at DESC, latest.id DESC LIMIT 1)))
  $$;


ALTER FUNCTION private.section_theme_used(theme uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: session_needs_second_factor(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.session_needs_second_factor() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    PERFORM 1 FROM auth.two_factors f WHERE f.user_id = NEW.user_id FOR KEY SHARE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'an aal2 session needs its account''s second factor' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.session_needs_second_factor() OWNER TO pauseai_backoffice_owner;

--
-- Name: session_within_a_week(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.session_within_a_week() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.expires_at > NEW.created_at + interval '7 days' THEN
      RAISE EXCEPTION 'a session lasts at most a week' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.session_within_a_week() OWNER TO pauseai_backoffice_owner;

--
-- Name: share_history(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.share_history() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    IF current_setting('app.share_history', true) IS DISTINCT FROM 'on' THEN
      RETURN NULL;
    END IF;
    PERFORM set_config('app.redact', 'on', true);
    IF TG_TABLE_NAME = 'contacts' THEN
      UPDATE app.contact_events e SET private_to = NULL
       WHERE e.contact_id = NEW.id AND e.private_to = OLD.private_to;
    ELSE
      UPDATE app.organisation_notes n SET private_to = NULL
       WHERE n.organisation_id = NEW.id AND n.private_to = OLD.private_to;
    END IF;
    PERFORM set_config('app.redact', '', true);
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.share_history() OWNER TO pauseai_backoffice_owner;

--
-- Name: similar_people(text, text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.similar_people(name text, province text) RETURNS TABLE(person_id uuid, score numeric)
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
    WITH scored AS (
      SELECT p.id,
             extensions.similarity(p.name_folded, private.fold_name(similar_people.name))
             + CASE WHEN similar_people.province IS NOT NULL
                         AND private.fold_name(p.province) = private.fold_name(similar_people.province)
                    THEN 0.15 ELSE 0 END AS score
        FROM app.people p
       WHERE p.merged_into IS NULL AND p.anonymised_at IS NULL
         AND coalesce(btrim(similar_people.name), '') <> ''
    )
    SELECT c.id, round(c.score::numeric, 2)
      FROM scored c CROSS JOIN app.settings s
     WHERE c.score >= s.match_threshold
     ORDER BY c.score DESC, c.id
     LIMIT 5
  $$;


ALTER FUNCTION private.similar_people(name text, province text) OWNER TO pauseai_backoffice_owner;

--
-- Name: site_languages(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.site_languages() RETURNS TABLE(language text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT l.language FROM app.site_languages l WHERE l.shown ORDER BY l.language
  $$;


ALTER FUNCTION private.site_languages() OWNER TO pauseai_backoffice_owner;

--
-- Name: site_texts(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.site_texts(in_language text) RETURNS TABLE(spanish text, text text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT t.spanish, t.text
      FROM app.site_texts t
      JOIN app.site_languages l ON l.language = t.language
     WHERE t.language = site_texts.in_language AND t.published AND l.shown
     ORDER BY t.id
  $$;


ALTER FUNCTION private.site_texts(in_language text) OWNER TO pauseai_backoffice_owner;

--
-- Name: staff_activation(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.staff_activation() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF TG_OP = 'UPDATE' AND NEW.active IS NOT DISTINCT FROM OLD.active THEN
      NEW.deactivated_at := OLD.deactivated_at;
      NEW.deactivated_by := OLD.deactivated_by;
    ELSIF NEW.active THEN
      NEW.deactivated_at := NULL;
      NEW.deactivated_by := NULL;
    ELSE
      NEW.deactivated_at := now();
      NEW.deactivated_by := private.current_user_id();
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.staff_activation() OWNER TO pauseai_backoffice_owner;

--
-- Name: staff_can(app.staff_role[]); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.staff_can(VARIADIC roles app.staff_role[]) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT private.current_channel() IS NOT DISTINCT FROM 'web'
       AND private.current_aal() = 2
       AND EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.user_id = private.current_user_id() AND s.active AND r.role = ANY (roles))
  $$;


ALTER FUNCTION private.staff_can(VARIADIC roles app.staff_role[]) OWNER TO pauseai_backoffice_owner;

--
-- Name: staff_person_is_live(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.staff_person_is_live() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.person_id IS NOT NULL AND NOT EXISTS (
         SELECT 1 FROM app.people p
          WHERE p.id = NEW.person_id AND p.merged_into IS NULL AND p.anonymised_at IS NULL) THEN
      RAISE EXCEPTION 'a team account links only to someone still there' USING ERRCODE = 'restrict_violation';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.staff_person_is_live() OWNER TO pauseai_backoffice_owner;

--
-- Name: staff_person_suggestions(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.staff_person_suggestions() RETURNS TABLE(user_id uuid, person_id uuid)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT private.staff_can('admin') THEN
      RAISE EXCEPTION 'not allowed' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN QUERY
    SELECT DISTINCT s.user_id, p.id
      FROM app.staff s
      JOIN auth.users u ON u.id = s.user_id
      JOIN app.identities i ON i.kind = 'email' AND lower(i.value) = lower(btrim(u.email))
      JOIN app.people p ON p.id = i.person_id AND p.merged_into IS NULL AND p.anonymised_at IS NULL
     WHERE s.person_id IS NULL
       AND NOT EXISTS (SELECT 1 FROM app.staff o WHERE o.person_id = p.id)
     ORDER BY s.user_id, p.id;
  END
  $$;


ALTER FUNCTION private.staff_person_suggestions() OWNER TO pauseai_backoffice_owner;

--
-- Name: stamp(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.stamp() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  DECLARE
    col text;
    fresh jsonb := to_jsonb(NEW);
    stamped jsonb := '{}';
  BEGIN
    IF TG_NARGS = 0 THEN
      RAISE EXCEPTION 'private.stamp on %.% needs the columns to stamp', TG_TABLE_SCHEMA, TG_TABLE_NAME
        USING ERRCODE = 'invalid_parameter_value';
    END IF;
    FOREACH col IN ARRAY TG_ARGV LOOP
      IF NOT fresh ? col OR NOT (col LIKE '%\_at' OR col LIKE '%\_by' OR col = 'actor_id') THEN
        RAISE EXCEPTION 'private.stamp on %.%: % is not an actor column or event timestamp of the table',
          TG_TABLE_SCHEMA, TG_TABLE_NAME, col
          USING ERRCODE = 'invalid_parameter_value';
      END IF;
      stamped := stamped || jsonb_build_object(col,
        CASE
          WHEN TG_OP = 'UPDATE' AND col NOT IN ('updated_by', 'updated_at') THEN to_jsonb(OLD) -> col
          WHEN col LIKE '%\_at' THEN to_jsonb(now())
          ELSE to_jsonb(private.current_user_id())
        END);
    END LOOP;
    RETURN jsonb_populate_record(NEW, stamped);
  END
  $$;


ALTER FUNCTION private.stamp() OWNER TO pauseai_backoffice_owner;

--
-- Name: stamp_channel(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.stamp_channel() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    NEW.channel := private.current_channel();
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.stamp_channel() OWNER TO pauseai_backoffice_owner;

--
-- Name: step_up_needs_aal2(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.step_up_needs_aal2() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    PERFORM 1 FROM auth.sessions s WHERE s.id = NEW.session_id AND s.aal = 2 FOR KEY SHARE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'only a second-factor session confirms again' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.step_up_needs_aal2() OWNER TO pauseai_backoffice_owner;

--
-- Name: submit_census(text, jsonb); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.submit_census(token_hash text, answer jsonb) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    link record;
    person uuid;
    intake uuid;
    outcome app.intake_status;
    matched uuid[];
    kept jsonb;
  BEGIN
    PERFORM private.check_census(answer);
    IF submit_census.token_hash IS NOT NULL THEN
      SELECT k.* INTO link FROM private.census_link_person(submit_census.token_hash) k;
      IF NOT FOUND THEN
        RETURN 'invalid';
      END IF;
      PERFORM 1 FROM app.census_links l WHERE l.id = link.link_id FOR UPDATE;
      PERFORM private.census_apply(link.person_id, answer, 'personal');
      UPDATE app.census_links l SET used_at = coalesce(l.used_at, now()) WHERE l.id = link.link_id;
      RETURN 'updated';
    END IF;

    -- Two answers with the same new email or phone at once (a double click, a reload): the second waits here until the
    -- first is done, then finds the person it made and waits in the Bandeja, instead of failing on an identity it can't
    -- add twice. Email first, then phone, always, so two answers never wait on each other.
    IF coalesce(answer ->> 'email', '') <> '' THEN
      PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('census email ' || (answer ->> 'email'), 0));
    END IF;
    IF coalesce(answer ->> 'phone', '') <> '' THEN
      PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('census phone ' || (answer ->> 'phone'), 0));
    END IF;

    INSERT INTO app.intake_records (source, external_id, payload, reported_by)
    VALUES ('census', 'censo:' || pg_catalog.gen_random_uuid()::text,
            jsonb_strip_nulls(jsonb_build_object(
              'name', btrim(answer ->> 'name'),
              'preferred_name', nullif(btrim(answer ->> 'preferred_name'), ''),
              'emails', CASE WHEN coalesce(answer ->> 'email', '') <> '' THEN jsonb_build_array(answer ->> 'email') END,
              'phones', CASE WHEN coalesce(answer ->> 'phone', '') <> '' THEN jsonb_build_array(answer ->> 'phone') END,
              'province', nullif(btrim(answer ->> 'province'), ''),
              'town', nullif(btrim(answer ->> 'town'), ''),
              'country', nullif(answer ->> 'country', ''),
              'origin_country', nullif(answer ->> 'origin_country', ''),
              'origin_province', nullif(btrim(answer ->> 'origin_province'), ''),
              'stage', 'to_triage')),
            NULL)
    RETURNING id INTO intake;
    -- Anyone can type anyone's number: an answer that matches someone never applies itself, and waits in the Bandeja
    -- with the time it was given (a conflict to apply, or, matching two people, one to attach first); one that matches
    -- nobody makes a new person.
    SELECT coalesce(array_agg(DISTINCT private.survivor(i.person_id)), '{}') INTO matched
      FROM app.identities i
     WHERE (i.kind = 'email' AND i.value = answer ->> 'email') OR (i.kind = 'phone' AND i.value = answer ->> 'phone');
    IF cardinality(matched) > 0 THEN
      kept := (answer - 'age_ok') || jsonb_build_object('answered_at', now());
      UPDATE app.intake_records r
         SET status = CASE WHEN cardinality(matched) = 1 THEN 'conflict'::app.intake_status ELSE 'review' END,
             person_id = CASE WHEN cardinality(matched) = 1 THEN matched[1] END,
             candidates = CASE WHEN cardinality(matched) > 1 THEN matched ELSE '{}' END,
             conflicts = jsonb_build_object('census', kept)
       WHERE r.id = intake;
      RETURN 'review';
    END IF;
    outcome := private.intake_process(intake, 'new', NULL);
    SELECT r.person_id INTO person FROM app.intake_records r WHERE r.id = intake;
    IF outcome = 'created' AND person IS NOT NULL THEN
      PERFORM private.census_apply(person, answer, 'generic');
      RETURN 'created';
    END IF;
    RETURN 'review';
  END
  $$;


ALTER FUNCTION private.submit_census(token_hash text, answer jsonb) OWNER TO pauseai_backoffice_owner;

--
-- Name: submit_intake(app.source_kind, text, jsonb, text, uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.submit_intake(source app.source_kind, external_id text, payload jsonb, decision text DEFAULT NULL::text, target uuid DEFAULT NULL::uuid) RETURNS TABLE(intake_id uuid, status app.intake_status, person_id uuid)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  DECLARE
    made uuid;
  BEGIN
    IF NOT ((submit_intake.source = 'manual' AND private.staff_can('admin', 'onboarding'))
            OR (submit_intake.source = 'telegram' AND private.bot_can('onboarding'))) THEN
      RAISE EXCEPTION 'not allowed to report through % here', submit_intake.source
        USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF decision IS NOT NULL AND decision NOT IN ('attach', 'new') THEN
      RAISE EXCEPTION 'unknown decision %', decision USING ERRCODE = 'invalid_parameter_value';
    END IF;
    PERFORM private.check_payload(payload);
    INSERT INTO app.intake_records (source, external_id, payload, reported_by)
    VALUES (submit_intake.source, submit_intake.external_id, payload, private.current_user_id())
    ON CONFLICT ON CONSTRAINT intake_records_source_external_id_key DO NOTHING
    RETURNING id INTO made;
    IF made IS NULL THEN
      SELECT i.id INTO made FROM app.intake_records i
       WHERE i.source = submit_intake.source AND i.external_id = submit_intake.external_id;
    ELSE
      PERFORM private.intake_process(made, decision, target);
    END IF;
    RETURN QUERY SELECT i.id, i.status, i.person_id FROM app.intake_records i WHERE i.id = made;
  END
  $$;


ALTER FUNCTION private.submit_intake(source app.source_kind, external_id text, payload jsonb, decision text, target uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: survivor(uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.survivor(person uuid) RETURNS uuid
    LANGUAGE plpgsql STABLE
    SET search_path TO ''
    AS $$
  DECLARE
    current uuid := person;
    next uuid;
  BEGIN
    FOR step IN 1..20 LOOP
      SELECT p.merged_into INTO next FROM app.people p WHERE p.id = current;
      IF next IS NULL THEN
        RETURN current;
      END IF;
      current := next;
    END LOOP;
    RAISE EXCEPTION 'merges of % go deeper than 20', person;
  END
  $$;


ALTER FUNCTION private.survivor(person uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: target_rules(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.target_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.status IN ('ready', 'sent') AND (TG_OP = 'UPDATE' OR NEW.status = 'ready')
       AND (TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status)
       AND EXISTS (SELECT 1 FROM app.contacts c WHERE c.id = NEW.contact_id AND c.anonymised_at IS NOT NULL) THEN
      RAISE EXCEPTION 'contact erased' USING ERRCODE = 'check_violation', HINT = 'erased';
    END IF;
    -- Someone wrote to them: that stays.
    IF TG_OP = 'UPDATE' AND OLD.sent_at IS NOT NULL AND NEW.status IN ('pending', 'ready', 'skip') THEN
      RAISE EXCEPTION 'target % was written to already', OLD.id USING ERRCODE = 'check_violation', HINT = 'sent';
    END IF;
    IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
      CASE NEW.status
        WHEN 'sent' THEN NEW.sent_at := coalesce(NEW.sent_at, now());
        WHEN 'replied' THEN NEW.replied_at := coalesce(NEW.replied_at, now());
        WHEN 'meeting' THEN NEW.meeting_at := coalesce(NEW.meeting_at, now());
        ELSE NULL;
      END CASE;
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.target_rules() OWNER TO pauseai_backoffice_owner;

--
-- Name: target_shared(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.target_shared() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM app.contacts c WHERE c.id = NEW.contact_id AND c.private_to IS NULL) THEN
      RAISE EXCEPTION 'a campaign writes to team contacts only' USING ERRCODE = 'check_violation', HINT = 'private';
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.target_shared() OWNER TO pauseai_backoffice_owner;

--
-- Name: target_timeline(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.target_timeline() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      INSERT INTO app.contact_events (contact_id, campaign_id, kind, data)
      VALUES (NEW.contact_id, NEW.campaign_id,
              CASE WHEN NEW.status = 'sent' THEN 'sent'::app.contact_event_kind ELSE 'status_changed' END,
              jsonb_strip_nulls(jsonb_build_object('from', OLD.status, 'to', NEW.status,
                                                   'templateVersion', NEW.template_version)));
      IF NEW.status IN ('replied', 'meeting') THEN
        UPDATE app.contacts c SET stage = 'engaged' WHERE c.id = NEW.contact_id AND c.stage IN ('to_contact', 'contacted');
      ELSIF NEW.status = 'sent' THEN
        UPDATE app.contacts c SET stage = 'contacted' WHERE c.id = NEW.contact_id AND c.stage = 'to_contact';
      END IF;
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.target_timeline() OWNER TO pauseai_backoffice_owner;

--
-- Name: team_card(uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.team_card(person uuid) RETURNS TABLE(person_id uuid, name text, province text, country text, sources text[], stage app.stage, owner_name text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT p.id, coalesce(p.preferred_name, p.full_name), p.province, p.country,
           ARRAY(SELECT s.source::text FROM app.person_sources s WHERE s.person_id = p.id ORDER BY s.first_seen_at),
           p.stage, st.display_name
      FROM app.people p
      LEFT JOIN app.staff st ON st.user_id = p.owner_id
     WHERE p.id = team_card.person AND p.merged_into IS NULL AND p.anonymised_at IS NULL
       AND ((p.created_at > now() - interval '48 hours'
             AND p.arrived_on >= (now() AT TIME ZONE 'Europe/Madrid')::date
                                  - (SELECT s.team_post_days FROM app.settings s))
            OR EXISTS (SELECT 1 FROM private.telegram_posts t
                        WHERE t.person_id = p.id AND t.message_id IS NOT NULL))
  $$;


ALTER FUNCTION private.team_card(person uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: team_unposted(bigint); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.team_unposted(chat bigint) RETURNS SETOF uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
    SELECT p.id
      FROM app.people p
     WHERE p.created_at > now() - interval '48 hours' AND p.merged_into IS NULL AND p.anonymised_at IS NULL
       AND p.arrived_on >= (now() AT TIME ZONE 'Europe/Madrid')::date
                            - (SELECT s.team_post_days FROM app.settings s)
       AND NOT EXISTS (SELECT 1 FROM private.telegram_posts t WHERE t.person_id = p.id AND t.chat_id = chat)
     ORDER BY p.created_at
     LIMIT 20
  $$;


ALTER FUNCTION private.team_unposted(chat bigint) OWNER TO pauseai_backoffice_owner;

--
-- Name: telegram_needs_onboarding(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.telegram_needs_onboarding() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    PERFORM 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
     WHERE s.user_id = NEW.user_id AND s.active AND r.role = 'onboarding'
       FOR SHARE OF s, r;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'the Telegram bot is for the onboarding team' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.telegram_needs_onboarding() OWNER TO pauseai_backoffice_owner;

--
-- Name: template_version(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.template_version() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
  BEGIN
    IF NEW.subject IS DISTINCT FROM OLD.subject OR NEW.body IS DISTINCT FROM OLD.body THEN
      NEW.version := OLD.version + 1;
    END IF;
    RETURN NEW;
  END
  $$;


ALTER FUNCTION private.template_version() OWNER TO pauseai_backoffice_owner;

--
-- Name: texts_with_links(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.texts_with_links() RETURNS TABLE(texts text[], document jsonb)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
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


ALTER FUNCTION private.texts_with_links() OWNER TO pauseai_backoffice_owner;

--
-- Name: unlink_telegram(); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.unlink_telegram() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM app.staff s JOIN app.staff_roles r ON r.user_id = s.user_id
                    WHERE s.user_id = OLD.user_id AND s.active AND r.role = 'onboarding') THEN
      DELETE FROM auth.telegram_links l WHERE l.user_id = OLD.user_id;
      DELETE FROM auth.telegram_link_codes c WHERE c.user_id = OLD.user_id;
    END IF;
    RETURN NULL;
  END
  $$;


ALTER FUNCTION private.unlink_telegram() OWNER TO pauseai_backoffice_owner;

--
-- Name: unsubscribe(text); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.unsubscribe(token_hash text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
  DECLARE
    who uuid;
  BEGIN
    IF unsubscribe.token_hash IS NULL OR unsubscribe.token_hash !~ '^[0-9a-f]{64}$' THEN
      RETURN false;
    END IF;
    SELECT q.person_id INTO who FROM app.mailing_recipients q WHERE q.token_hash = unsubscribe.token_hash;
    IF NOT FOUND THEN
      RETURN false;
    END IF;
    who := private.survivor(who);
    IF EXISTS (SELECT 1 FROM app.people p WHERE p.id = who AND p.anonymised_at IS NULL)
       AND NOT (SELECT a.refused FROM private.mailing_audience(ARRAY[who]) a) THEN
      INSERT INTO app.consents (person_id, kind, granted, wording_version, source)
      VALUES (who, 'email', false, 'baja', 'unsubscribe');
    END IF;
    RETURN true;
  END
  $_$;


ALTER FUNCTION private.unsubscribe(token_hash text) OWNER TO pauseai_backoffice_owner;

--
-- Name: words_have_changed(uuid); Type: FUNCTION; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE FUNCTION private.words_have_changed(version uuid) RETURNS boolean
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
    SELECT EXISTS (
      SELECT 1
        FROM app.content_revisions was
        JOIN app.content_publications p ON p.item_id = was.item_id
        JOIN app.content_revisions shown ON shown.id = p.published_revision_id
       WHERE was.id = words_have_changed.version
         AND private.content_words(shown) IS DISTINCT FROM private.content_words(was))
  $$;


ALTER FUNCTION private.words_have_changed(version uuid) OWNER TO pauseai_backoffice_owner;

--
-- Name: arrival_channels; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.arrival_channels (
    id uuid DEFAULT uuidv7() NOT NULL,
    key text,
    label text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT arrival_channels_key_check CHECK ((key ~ '^[a-z_]{1,30}$'::text)),
    CONSTRAINT arrival_channels_label_check CHECK (((btrim(label) <> ''::text) AND (length(label) <= 80)))
);


ALTER TABLE app.arrival_channels OWNER TO pauseai_backoffice_owner;

--
-- Name: audit_log; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.audit_log (
    id bigint NOT NULL,
    actor_id uuid,
    channel text,
    action text NOT NULL,
    table_name text NOT NULL,
    row_id text NOT NULL,
    diff jsonb,
    at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT audit_log_channel_check CHECK ((channel = ANY (ARRAY['web'::text, 'bot'::text, 'assistant'::text])))
);


ALTER TABLE app.audit_log OWNER TO pauseai_backoffice_owner;

--
-- Name: audit_log_id_seq; Type: SEQUENCE; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.audit_log ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME app.audit_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: bank_statement_lines; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.bank_statement_lines (
    id uuid DEFAULT uuidv7() NOT NULL,
    statement_id uuid NOT NULL,
    account_id uuid NOT NULL,
    booked_on date NOT NULL,
    value_on date NOT NULL,
    common_concept text NOT NULL,
    amount_cents bigint NOT NULL,
    description text NOT NULL,
    reference text NOT NULL,
    fingerprint text NOT NULL,
    entry_id uuid,
    matched_by uuid,
    matched_at timestamp with time zone,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT bank_statement_lines_amount_cents_check CHECK (((amount_cents <> 0) AND (abs(amount_cents) <= '99999999999'::bigint))),
    CONSTRAINT bank_statement_lines_check CHECK (((entry_id IS NULL) = (matched_at IS NULL))),
    CONSTRAINT bank_statement_lines_check1 CHECK (((entry_id IS NULL) = (matched_by IS NULL))),
    CONSTRAINT bank_statement_lines_common_concept_check CHECK ((common_concept ~ '^[0-9]{2}$'::text)),
    CONSTRAINT bank_statement_lines_description_check CHECK ((length(description) <= 1000)),
    CONSTRAINT bank_statement_lines_fingerprint_check CHECK ((fingerprint ~ '^[0-9a-f]{64}$'::text)),
    CONSTRAINT bank_statement_lines_reference_check CHECK ((length(reference) <= 200))
);


ALTER TABLE app.bank_statement_lines OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN bank_statement_lines.description; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.bank_statement_lines.description IS 'personal data';


--
-- Name: COLUMN bank_statement_lines.reference; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.bank_statement_lines.reference IS 'personal data';


--
-- Name: bank_statements; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.bank_statements (
    id uuid DEFAULT uuidv7() NOT NULL,
    account_id uuid NOT NULL,
    sha256 text NOT NULL,
    starts_on date NOT NULL,
    ends_on date NOT NULL,
    opening_cents bigint NOT NULL,
    closing_cents bigint NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT bank_statements_check CHECK ((ends_on >= starts_on)),
    CONSTRAINT bank_statements_closing_cents_check CHECK ((abs(closing_cents) <= '99999999999'::bigint)),
    CONSTRAINT bank_statements_opening_cents_check CHECK ((abs(opening_cents) <= '99999999999'::bigint)),
    CONSTRAINT bank_statements_sha256_check CHECK ((sha256 ~ '^[0-9a-f]{64}$'::text))
);


ALTER TABLE app.bank_statements OWNER TO pauseai_backoffice_owner;

--
-- Name: budget_lines; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.budget_lines (
    id uuid DEFAULT uuidv7() NOT NULL,
    fiscal_year integer NOT NULL,
    account_id uuid NOT NULL,
    amount_cents bigint NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT budget_lines_amount_cents_check CHECK (((amount_cents >= 1) AND (amount_cents <= '99999999999'::bigint)))
);


ALTER TABLE app.budget_lines OWNER TO pauseai_backoffice_owner;

--
-- Name: campaign_targets; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.campaign_targets (
    id uuid DEFAULT uuidv7() NOT NULL,
    campaign_id uuid NOT NULL,
    contact_id uuid NOT NULL,
    status app.target_status DEFAULT 'pending'::app.target_status NOT NULL,
    owner_id uuid,
    priority integer,
    next_action text,
    next_action_due date,
    sent_at timestamp with time zone,
    template_version integer,
    replied_at timestamp with time zone,
    meeting_at timestamp with time zone,
    notes text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT campaign_targets_next_action_check CHECK ((length(next_action) <= 300)),
    CONSTRAINT campaign_targets_notes_check CHECK ((length(notes) <= 4000)),
    CONSTRAINT campaign_targets_priority_check CHECK ((priority > 0))
);


ALTER TABLE app.campaign_targets OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN campaign_targets.next_action; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.campaign_targets.next_action IS 'personal data';


--
-- Name: COLUMN campaign_targets.notes; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.campaign_targets.notes IS 'personal data';


--
-- Name: campaign_templates; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.campaign_templates (
    id uuid DEFAULT uuidv7() NOT NULL,
    campaign_id uuid NOT NULL,
    subject text NOT NULL,
    body text NOT NULL,
    max_words integer,
    sources text[] DEFAULT '{}'::text[] NOT NULL,
    notes text,
    version integer DEFAULT 1 NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT campaign_templates_body_check CHECK (((btrim(body) <> ''::text) AND (length(body) <= 40000))),
    CONSTRAINT campaign_templates_max_words_check CHECK ((max_words > 0)),
    CONSTRAINT campaign_templates_notes_check CHECK ((length(notes) <= 4000)),
    CONSTRAINT campaign_templates_sources_check CHECK ((cardinality(sources) <= 50)),
    CONSTRAINT campaign_templates_subject_check CHECK (((btrim(subject) <> ''::text) AND (length(subject) <= 300)))
);


ALTER TABLE app.campaign_templates OWNER TO pauseai_backoffice_owner;

--
-- Name: campaigns; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.campaigns (
    id uuid DEFAULT uuidv7() NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    goal text,
    language text DEFAULT 'es'::text NOT NULL,
    from_name text,
    from_email text,
    signature text DEFAULT ''::text NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    owner_id uuid,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT campaigns_from_email_check CHECK (((from_email = lower(from_email)) AND (from_email ~ '^[^@[:space:]]+@[^@[:space:]]+$'::text))),
    CONSTRAINT campaigns_from_name_check CHECK ((length(from_name) <= 200)),
    CONSTRAINT campaigns_goal_check CHECK ((length(goal) <= 2000)),
    CONSTRAINT campaigns_language_check CHECK ((language ~ '^[a-z]{2}$'::text)),
    CONSTRAINT campaigns_name_check CHECK (((btrim(name) <> ''::text) AND (length(name) <= 200))),
    CONSTRAINT campaigns_signature_check CHECK ((length(signature) <= 2000)),
    CONSTRAINT campaigns_slug_check CHECK (((slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::text) AND (length(slug) <= 80))),
    CONSTRAINT campaigns_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'active'::text, 'closed'::text])))
);


ALTER TABLE app.campaigns OWNER TO pauseai_backoffice_owner;

--
-- Name: census_links; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.census_links (
    id uuid DEFAULT uuidv7() NOT NULL,
    person_id uuid NOT NULL,
    token_hash text NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    sent_at timestamp with time zone,
    sent_by uuid,
    used_at timestamp with time zone,
    template_id uuid,
    template_version integer,
    CONSTRAINT census_links_check CHECK (((expires_at > created_at) AND (expires_at <= (created_at + '30 days'::interval)))),
    CONSTRAINT census_links_template_check CHECK (((template_id IS NULL) = (template_version IS NULL))),
    CONSTRAINT census_links_template_version_check CHECK ((template_version > 0)),
    CONSTRAINT census_links_token_hash_check CHECK ((token_hash ~ '^[0-9a-f]{64}$'::text))
);


ALTER TABLE app.census_links OWNER TO pauseai_backoffice_owner;

--
-- Name: census_options; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.census_options (
    id uuid DEFAULT uuidv7() NOT NULL,
    kind text NOT NULL,
    label text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT census_options_kind_check CHECK ((kind = ANY (ARRAY['skill'::text, 'interest'::text]))),
    CONSTRAINT census_options_label_check CHECK (((btrim(label) <> ''::text) AND (length(label) <= 80)))
);


ALTER TABLE app.census_options OWNER TO pauseai_backoffice_owner;

--
-- Name: community_presence; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.community_presence (
    id uuid DEFAULT uuidv7() NOT NULL,
    person_id uuid NOT NULL,
    joined_on date,
    left_on date,
    chat text,
    joined_reported_by uuid,
    left_reported_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT community_presence_chat_check CHECK ((length(chat) <= 100)),
    CONSTRAINT community_presence_check CHECK (((left_on IS NULL) OR (joined_on IS NULL) OR (left_on >= joined_on)))
);


ALTER TABLE app.community_presence OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN community_presence.chat; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.community_presence.chat IS 'personal data';


--
-- Name: consents; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.consents (
    id uuid DEFAULT uuidv7() NOT NULL,
    person_id uuid NOT NULL,
    kind text NOT NULL,
    granted boolean NOT NULL,
    wording_version text NOT NULL,
    source app.source_kind NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    given_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT consents_kind_check CHECK ((kind = ANY (ARRAY['email'::text, 'whatsapp'::text, 'privacy'::text]))),
    CONSTRAINT consents_wording_version_check CHECK ((wording_version ~ '^[a-z0-9][a-z0-9.-]{0,39}$'::text))
);


ALTER TABLE app.consents OWNER TO pauseai_backoffice_owner;

--
-- Name: contact_events; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.contact_events (
    id uuid DEFAULT uuidv7() NOT NULL,
    contact_id uuid NOT NULL,
    campaign_id uuid,
    kind app.contact_event_kind NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    actor_id uuid,
    channel text,
    body text,
    data jsonb DEFAULT '{}'::jsonb NOT NULL,
    happened_on date,
    private_to uuid,
    CONSTRAINT contact_events_body_check CHECK ((length(body) <= 4000)),
    CONSTRAINT contact_events_channel_check CHECK ((channel = ANY (ARRAY['web'::text, 'bot'::text]))),
    CONSTRAINT contact_events_data_check CHECK ((jsonb_typeof(data) = 'object'::text)),
    CONSTRAINT contact_events_happened_on_check CHECK (((happened_on IS NULL) OR (kind = 'note'::app.contact_event_kind)))
);


ALTER TABLE app.contact_events OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN contact_events.body; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.contact_events.body IS 'personal data';


--
-- Name: contacts; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.contacts (
    id uuid DEFAULT uuidv7() NOT NULL,
    organisation_id uuid,
    person_name text,
    role text,
    stage app.contact_stage DEFAULT 'to_contact'::app.contact_stage NOT NULL,
    owner_id uuid,
    anonymised_at timestamp with time zone,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    private_to uuid,
    emails text[] DEFAULT '{}'::text[] NOT NULL,
    phones text[] DEFAULT '{}'::text[] NOT NULL,
    websites text[] DEFAULT '{}'::text[] NOT NULL,
    socials text[] DEFAULT '{}'::text[] NOT NULL,
    CONSTRAINT contacts_person_name_check CHECK ((length(person_name) <= 200)),
    CONSTRAINT contacts_person_or_organisation_check CHECK (((anonymised_at IS NOT NULL) OR (organisation_id IS NOT NULL) OR (btrim(COALESCE(person_name, ''::text)) <> ''::text))),
    CONSTRAINT contacts_role_check CHECK ((length(role) <= 200))
);


ALTER TABLE app.contacts OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN contacts.person_name; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.contacts.person_name IS 'personal data';


--
-- Name: COLUMN contacts.role; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.contacts.role IS 'personal data';


--
-- Name: COLUMN contacts.emails; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.contacts.emails IS 'personal data';


--
-- Name: COLUMN contacts.phones; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.contacts.phones IS 'personal data';


--
-- Name: COLUMN contacts.websites; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.contacts.websites IS 'personal data';


--
-- Name: COLUMN contacts.socials; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.contacts.socials IS 'personal data';


--
-- Name: content_images; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.content_images (
    id uuid NOT NULL,
    alt text NOT NULL,
    width integer NOT NULL,
    height integer NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    channel text,
    credit text,
    credit_url text,
    CONSTRAINT content_images_alt_check CHECK (((btrim(alt) = alt) AND (length(alt) <= 300))),
    CONSTRAINT content_images_channel_check CHECK ((channel = ANY (ARRAY['web'::text, 'assistant'::text]))),
    CONSTRAINT content_images_credit_check CHECK (((btrim(credit) = credit) AND ((length(credit) >= 1) AND (length(credit) <= 200)))),
    CONSTRAINT content_images_credit_of_someone CHECK (((credit_url IS NULL) OR (credit IS NOT NULL))),
    CONSTRAINT content_images_credit_url_check CHECK (((credit_url ~ '^https://[^\s/.]+\.\S+$'::text) AND (length(credit_url) <= 500))),
    CONSTRAINT content_images_height_check CHECK (((height >= 1) AND (height <= 3600))),
    CONSTRAINT content_images_width_check CHECK (((width >= 1) AND (width <= 2400)))
);


ALTER TABLE app.content_images OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN content_images.credit; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.content_images.credit IS 'personal data';


--
-- Name: COLUMN content_images.credit_url; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.content_images.credit_url IS 'personal data';


--
-- Name: content_publications; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.content_publications (
    item_id uuid NOT NULL,
    published_revision_id uuid,
    published_at timestamp with time zone,
    scheduled_revision_id uuid,
    publish_at timestamp with time zone,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT content_publications_check CHECK (((scheduled_revision_id IS NULL) = (publish_at IS NULL))),
    CONSTRAINT content_publications_check1 CHECK (((published_revision_id IS NULL) = (published_at IS NULL)))
);


ALTER TABLE app.content_publications OWNER TO pauseai_backoffice_owner;

--
-- Name: counterparties; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.counterparties (
    id uuid DEFAULT uuidv7() NOT NULL,
    kind app.counterparty_kind NOT NULL,
    name text NOT NULL,
    tax_id text,
    province text,
    iban text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT counterparties_iban_check CHECK ((iban ~ '^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$'::text)),
    CONSTRAINT counterparties_name_check CHECK (((btrim(name) <> ''::text) AND (length(name) <= 200))),
    CONSTRAINT counterparties_province_check CHECK (((btrim(province) <> ''::text) AND (length(province) <= 100))),
    CONSTRAINT counterparties_tax_id_check CHECK ((tax_id ~ '^[0-9A-Z]{1,20}$'::text))
);


ALTER TABLE app.counterparties OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN counterparties.name; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.counterparties.name IS 'personal data';


--
-- Name: COLUMN counterparties.tax_id; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.counterparties.tax_id IS 'personal data';


--
-- Name: COLUMN counterparties.province; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.counterparties.province IS 'personal data';


--
-- Name: COLUMN counterparties.iban; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.counterparties.iban IS 'personal data';


--
-- Name: section_themes; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.section_themes (
    id uuid DEFAULT uuidv7() CONSTRAINT doubt_themes_id_not_null NOT NULL,
    page_id uuid CONSTRAINT doubt_themes_page_id_not_null NOT NULL,
    name text CONSTRAINT doubt_themes_name_not_null NOT NULL,
    "position" integer DEFAULT 0 CONSTRAINT doubt_themes_position_not_null NOT NULL,
    removed boolean DEFAULT false CONSTRAINT doubt_themes_removed_not_null NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() CONSTRAINT doubt_themes_created_at_not_null NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() CONSTRAINT doubt_themes_updated_at_not_null NOT NULL,
    CONSTRAINT section_themes_name_check CHECK (((btrim(name) = name) AND (name <> ''::text) AND (length(name) <= 60)))
);


ALTER TABLE app.section_themes OWNER TO pauseai_backoffice_owner;

--
-- Name: doubt_themes; Type: VIEW; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE VIEW app.doubt_themes WITH (security_invoker='true') AS
 SELECT id,
    page_id,
    name,
    "position",
    removed,
    created_by,
    created_at,
    updated_by,
    updated_at
   FROM app.section_themes;


ALTER VIEW app.doubt_themes OWNER TO pauseai_backoffice_owner;

--
-- Name: exports; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.exports (
    id uuid DEFAULT uuidv7() NOT NULL,
    kind text NOT NULL,
    filter jsonb DEFAULT '{}'::jsonb NOT NULL,
    row_count integer NOT NULL,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT exports_filter_check CHECK ((jsonb_typeof(filter) = 'object'::text)),
    CONSTRAINT exports_kind_check CHECK ((kind = ANY (ARRAY['people_csv'::text, 'person_json'::text, 'contact_json'::text, 'books_csv'::text]))),
    CONSTRAINT exports_row_count_check CHECK ((row_count >= 0))
);


ALTER TABLE app.exports OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN exports.filter; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.exports.filter IS 'personal data';


--
-- Name: fiscal_years; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.fiscal_years (
    year integer NOT NULL,
    status app.fiscal_year_status DEFAULT 'open'::app.fiscal_year_status NOT NULL,
    assembly_on date,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    closed_by uuid,
    closed_at timestamp with time zone,
    CONSTRAINT fiscal_years_check CHECK ((assembly_on > make_date(year, 12, 31))),
    CONSTRAINT fiscal_years_check1 CHECK (((status = 'closed'::app.fiscal_year_status) = (assembly_on IS NOT NULL))),
    CONSTRAINT fiscal_years_check2 CHECK (((status = 'closed'::app.fiscal_year_status) = (closed_at IS NOT NULL))),
    CONSTRAINT fiscal_years_check3 CHECK (((status = 'closed'::app.fiscal_year_status) = (closed_by IS NOT NULL))),
    CONSTRAINT fiscal_years_year_check CHECK (((year >= 2000) AND (year <= 2999)))
);


ALTER TABLE app.fiscal_years OWNER TO pauseai_backoffice_owner;

--
-- Name: identities; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.identities (
    id uuid DEFAULT uuidv7() NOT NULL,
    person_id uuid NOT NULL,
    kind app.identity_kind NOT NULL,
    value text NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    source app.source_kind NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT identities_check CHECK (
CASE kind
    WHEN 'email'::app.identity_kind THEN ((value = lower(value)) AND (value ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'::text))
    WHEN 'phone'::app.identity_kind THEN (value ~ '^\+[1-9][0-9]{6,14}$'::text)
    WHEN 'airtable'::app.identity_kind THEN (value ~ '^rec[A-Za-z0-9]{14}$'::text)
    WHEN 'discord'::app.identity_kind THEN ((value ~ '^[a-z0-9_.]{2,32}$'::text) AND (POSITION(('..'::text) IN (value)) = 0))
    WHEN 'social'::app.identity_kind THEN ((value ~ '^https?://[^/[:space:]]+\.[^[:space:]]+$'::text) AND (length(value) <= 300))
    ELSE false
END)
);


ALTER TABLE app.identities OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN identities.value; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.identities.value IS 'personal data';


--
-- Name: imports; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.imports (
    id uuid DEFAULT uuidv7() NOT NULL,
    kind text NOT NULL,
    started_by uuid,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    finished_at timestamp with time zone,
    file_sha256 text,
    counts jsonb DEFAULT '{}'::jsonb NOT NULL,
    CONSTRAINT imports_counts_check CHECK ((jsonb_typeof(counts) = 'object'::text)),
    CONSTRAINT imports_file_sha256_check CHECK ((file_sha256 ~ '^[0-9a-f]{64}$'::text)),
    CONSTRAINT imports_kind_check CHECK ((kind = ANY (ARRAY['airtable'::text, 'csv'::text])))
);


ALTER TABLE app.imports OWNER TO pauseai_backoffice_owner;

--
-- Name: invitations; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.invitations (
    id uuid DEFAULT uuidv7() NOT NULL,
    email text NOT NULL,
    roles app.staff_role[] NOT NULL,
    token_hash text NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    accepted_at timestamp with time zone,
    accepted_by uuid,
    revoked_at timestamp with time zone,
    CONSTRAINT invitations_check CHECK (((expires_at > created_at) AND (expires_at <= (created_at + '30 days'::interval)))),
    CONSTRAINT invitations_check1 CHECK (((accepted_at IS NULL) = (accepted_by IS NULL))),
    CONSTRAINT invitations_check2 CHECK (((accepted_at IS NULL) OR (revoked_at IS NULL))),
    CONSTRAINT invitations_email_check CHECK (((email = lower(email)) AND (email ~ '^[^@[:space:]]+@[^@[:space:]]+$'::text))),
    CONSTRAINT invitations_roles_check CHECK (((cardinality(roles) > 0) AND (array_position(roles, NULL::app.staff_role) IS NULL))),
    CONSTRAINT invitations_token_hash_check CHECK ((token_hash ~ '^[0-9a-f]{64}$'::text))
);


ALTER TABLE app.invitations OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN invitations.email; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.invitations.email IS 'personal data';


--
-- Name: journal_entries; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.journal_entries (
    id uuid DEFAULT uuidv7() NOT NULL,
    entry_date date NOT NULL,
    fiscal_year integer GENERATED ALWAYS AS ((EXTRACT(year FROM entry_date))::integer) STORED NOT NULL,
    number integer,
    description text NOT NULL,
    kind app.entry_kind NOT NULL,
    status app.entry_status DEFAULT 'draft'::app.entry_status NOT NULL,
    reverses uuid,
    counterparty_id uuid,
    project_id uuid,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    posted_by uuid,
    posted_at timestamp with time zone,
    CONSTRAINT journal_entries_check CHECK (((status = 'posted'::app.entry_status) = (number IS NOT NULL))),
    CONSTRAINT journal_entries_check1 CHECK (((status = 'posted'::app.entry_status) = (posted_at IS NOT NULL))),
    CONSTRAINT journal_entries_check2 CHECK (((status = 'posted'::app.entry_status) = (posted_by IS NOT NULL))),
    CONSTRAINT journal_entries_check3 CHECK (((kind = 'reversal'::app.entry_kind) = (reverses IS NOT NULL))),
    CONSTRAINT journal_entries_check4 CHECK ((reverses <> id)),
    CONSTRAINT journal_entries_description_check CHECK (((btrim(description) <> ''::text) AND (length(description) <= 500))),
    CONSTRAINT journal_entries_number_check CHECK ((number > 0))
);


ALTER TABLE app.journal_entries OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN journal_entries.description; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.journal_entries.description IS 'personal data';


--
-- Name: journal_lines; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.journal_lines (
    id uuid DEFAULT uuidv7() NOT NULL,
    entry_id uuid NOT NULL,
    account_id uuid NOT NULL,
    debit_cents bigint DEFAULT 0 NOT NULL,
    credit_cents bigint DEFAULT 0 NOT NULL,
    project_id uuid,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT journal_lines_check CHECK (((debit_cents > 0) <> (credit_cents > 0))),
    CONSTRAINT journal_lines_credit_cents_check CHECK (((credit_cents >= 0) AND (credit_cents <= '99999999999'::bigint))),
    CONSTRAINT journal_lines_debit_cents_check CHECK (((debit_cents >= 0) AND (debit_cents <= '99999999999'::bigint)))
);


ALTER TABLE app.journal_lines OWNER TO pauseai_backoffice_owner;

--
-- Name: ledger_accounts; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.ledger_accounts (
    id uuid DEFAULT uuidv7() NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    kind app.account_kind NOT NULL,
    parent_code text,
    treasury boolean DEFAULT false NOT NULL,
    iban text,
    year_result boolean DEFAULT false NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ledger_accounts_check CHECK (((parent_code IS NULL) OR ((length(code) > length(parent_code)) AND starts_with(code, parent_code)))),
    CONSTRAINT ledger_accounts_check1 CHECK (((NOT treasury) OR (kind = 'asset'::app.account_kind))),
    CONSTRAINT ledger_accounts_check2 CHECK (((iban IS NULL) OR treasury)),
    CONSTRAINT ledger_accounts_check3 CHECK (((NOT year_result) OR (kind = 'equity'::app.account_kind))),
    CONSTRAINT ledger_accounts_code_check CHECK ((code ~ '^[0-9]{2,10}$'::text)),
    CONSTRAINT ledger_accounts_iban_check CHECK ((iban ~ '^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$'::text)),
    CONSTRAINT ledger_accounts_name_check CHECK (((btrim(name) <> ''::text) AND (length(name) <= 120)))
);


ALTER TABLE app.ledger_accounts OWNER TO pauseai_backoffice_owner;

--
-- Name: mailing_recipients; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.mailing_recipients (
    id uuid DEFAULT uuidv7() NOT NULL,
    mailing_id uuid NOT NULL,
    person_id uuid NOT NULL,
    identity_id uuid,
    status app.mailing_recipient_status DEFAULT 'queued'::app.mailing_recipient_status NOT NULL,
    reason text,
    failure text,
    tries smallint DEFAULT 0 NOT NULL,
    claimed_at timestamp with time zone,
    sent_at timestamp with time zone,
    token_hash text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT mailing_recipients_failure_check CHECK ((failure ~ '^[A-Za-z0-9 ._-]{1,40}$'::text)),
    CONSTRAINT mailing_recipients_reason_check CHECK ((reason = ANY (ARRAY['erased'::text, 'left'::text, 'discarded'::text, 'refused'::text, 'no_email'::text]))),
    CONSTRAINT mailing_recipients_sent_check CHECK (((status = 'sent'::app.mailing_recipient_status) = (sent_at IS NOT NULL))),
    CONSTRAINT mailing_recipients_skipped_check CHECK (((status = 'skipped'::app.mailing_recipient_status) = (reason IS NOT NULL))),
    CONSTRAINT mailing_recipients_token_hash_check CHECK ((token_hash ~ '^[0-9a-f]{64}$'::text)),
    CONSTRAINT mailing_recipients_tries_check CHECK (((tries >= 0) AND (tries <= 3)))
);


ALTER TABLE app.mailing_recipients OWNER TO pauseai_backoffice_owner;

--
-- Name: mailings; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.mailings (
    id uuid DEFAULT uuidv7() NOT NULL,
    subject text NOT NULL,
    body text NOT NULL,
    body_nameless text,
    reply_to text,
    criteria jsonb DEFAULT '{}'::jsonb NOT NULL,
    status app.mailing_status DEFAULT 'draft'::app.mailing_status NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    sent_by uuid,
    sent_at timestamp with time zone,
    stopped_by uuid,
    stopped_at timestamp with time zone,
    CONSTRAINT mailings_body_check CHECK (((btrim(body) <> ''::text) AND (length(body) <= 20000))),
    CONSTRAINT mailings_body_nameless_check CHECK (((btrim(body_nameless) <> ''::text) AND (length(body_nameless) <= 20000))),
    CONSTRAINT mailings_criteria_check CHECK ((jsonb_typeof(criteria) = 'object'::text)),
    CONSTRAINT mailings_nameless_check CHECK (
CASE
    WHEN (strpos(body, '{nombre}'::text) > 0) THEN ((body_nameless IS NULL) OR (strpos(body_nameless, '{nombre}'::text) = 0))
    ELSE (body_nameless IS NULL)
END),
    CONSTRAINT mailings_placeholders_check CHECK ((regexp_replace(((body || '
'::text) || COALESCE(body_nameless, ''::text)), '\{nombre\}'::text, ''::text, 'g'::text) !~ '[{}]'::text)),
    CONSTRAINT mailings_reply_to_check CHECK (((reply_to = lower(reply_to)) AND (length(reply_to) <= 254) AND (reply_to ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'::text))),
    CONSTRAINT mailings_sent_check CHECK ((((status = 'draft'::app.mailing_status) = (sent_at IS NULL)) AND ((sent_at IS NULL) = (sent_by IS NULL)))),
    CONSTRAINT mailings_stopped_check CHECK ((((status = 'stopped'::app.mailing_status) = (stopped_at IS NOT NULL)) AND ((stopped_by IS NULL) OR (stopped_at IS NOT NULL)))),
    CONSTRAINT mailings_subject_check CHECK (((btrim(subject) <> ''::text) AND (length(subject) <= 150) AND (subject !~ '[{}[:cntrl:]]'::text)))
);


ALTER TABLE app.mailings OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN mailings.reply_to; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.mailings.reply_to IS 'personal data';


--
-- Name: message_templates; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.message_templates (
    id uuid DEFAULT uuidv7() NOT NULL,
    purpose app.message_purpose NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    body_nameless text,
    active boolean DEFAULT true NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    private_to uuid,
    CONSTRAINT message_templates_body_check CHECK (((btrim(body) <> ''::text) AND (length(body) <= 10000))),
    CONSTRAINT message_templates_body_nameless_check CHECK (((btrim(body_nameless) <> ''::text) AND (length(body_nameless) <= 10000))),
    CONSTRAINT message_templates_link_check CHECK (((purpose <> 'census_link'::app.message_purpose) OR ((strpos(body, '{enlace}'::text) > 0) AND ((body_nameless IS NULL) OR (strpos(body_nameless, '{enlace}'::text) > 0))))),
    CONSTRAINT message_templates_nameless_check CHECK (
CASE
    WHEN (strpos(body, '{nombre}'::text) > 0) THEN ((body_nameless IS NULL) OR (strpos(body_nameless, '{nombre}'::text) = 0))
    ELSE (body_nameless IS NULL)
END),
    CONSTRAINT message_templates_placeholders_check CHECK ((regexp_replace(((body || '
'::text) || COALESCE(body_nameless, ''::text)),
CASE purpose
    WHEN 'census_link'::app.message_purpose THEN '\{(nombre|yo|enlace)\}'::text
    ELSE '\{(nombre|yo)\}'::text
END, ''::text, 'g'::text) !~ '[{}]'::text)),
    CONSTRAINT message_templates_title_check CHECK (((btrim(title) <> ''::text) AND (length(title) <= 80)))
);


ALTER TABLE app.message_templates OWNER TO pauseai_backoffice_owner;

--
-- Name: organisation_notes; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.organisation_notes (
    id uuid DEFAULT uuidv7() NOT NULL,
    organisation_id uuid NOT NULL,
    body text,
    happened_on date,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    actor_id uuid,
    channel text,
    private_to uuid,
    CONSTRAINT organisation_notes_body_check CHECK (((btrim(body) <> ''::text) AND (length(body) <= 4000))),
    CONSTRAINT organisation_notes_channel_check CHECK ((channel = ANY (ARRAY['web'::text, 'bot'::text])))
);


ALTER TABLE app.organisation_notes OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN organisation_notes.body; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.organisation_notes.body IS 'personal data';


--
-- Name: organisations; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.organisations (
    id uuid DEFAULT uuidv7() NOT NULL,
    name text NOT NULL,
    kind app.organisation_kind DEFAULT 'other'::app.organisation_kind NOT NULL,
    territory text,
    website text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    private_to uuid,
    CONSTRAINT organisations_name_check CHECK (((btrim(name) <> ''::text) AND (length(name) <= 200))),
    CONSTRAINT organisations_territory_check CHECK ((length(territory) <= 100)),
    CONSTRAINT organisations_website_check CHECK (((website ~ '^https?://'::text) AND (length(website) <= 500)))
);


ALTER TABLE app.organisations OWNER TO pauseai_backoffice_owner;

--
-- Name: outside_links; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.outside_links (
    url text NOT NULL,
    checked_at timestamp with time zone NOT NULL,
    answer text NOT NULL,
    gone_times integer DEFAULT 0 NOT NULL,
    gone_since timestamp with time zone,
    CONSTRAINT outside_links_answer_check CHECK ((answer = ANY (ARRAY['there'::text, 'gone'::text, 'unclear'::text]))),
    CONSTRAINT outside_links_check CHECK (((gone_times = 0) = (gone_since IS NULL))),
    CONSTRAINT outside_links_check1 CHECK (((answer <> 'gone'::text) OR (gone_times > 0))),
    CONSTRAINT outside_links_check2 CHECK (((answer <> 'there'::text) OR (gone_times = 0))),
    CONSTRAINT outside_links_gone_times_check CHECK ((gone_times >= 0)),
    CONSTRAINT outside_links_url_check CHECK (((url ~ '^https?://[^\s#]+$'::text) AND (length(url) <= 2000)))
);


ALTER TABLE app.outside_links OWNER TO pauseai_backoffice_owner;

--
-- Name: people; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.people (
    id uuid DEFAULT uuidv7() NOT NULL,
    full_name text,
    preferred_name text,
    province text,
    town text,
    languages text[] DEFAULT '{}'::text[] NOT NULL,
    pronouns text,
    availability app.availability,
    how_heard text,
    stage app.stage DEFAULT 'new'::app.stage NOT NULL,
    owner_id uuid,
    next_action text,
    next_action_due date,
    profile_completed_at timestamp with time zone,
    merged_into uuid,
    anonymised_at timestamp with time zone,
    name_folded text GENERATED ALWAYS AS (private.fold_name(full_name)) STORED,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    skills_other text,
    interests_other text,
    arrived_on date DEFAULT ((now() AT TIME ZONE 'Europe/Madrid'::text))::date,
    arrival_channel_id uuid,
    summary text,
    country text,
    origin_country text,
    origin_province text,
    CONSTRAINT people_check CHECK ((merged_into IS DISTINCT FROM id)),
    CONSTRAINT people_check1 CHECK (((next_action_due IS NULL) OR (next_action IS NOT NULL))),
    CONSTRAINT people_country_check CHECK ((country ~ '^[A-Z]{2}$'::text)),
    CONSTRAINT people_full_name_check CHECK (((full_name IS NULL) OR ((btrim(full_name) <> ''::text) AND (length(full_name) <= 200)))),
    CONSTRAINT people_how_heard_check CHECK ((length(how_heard) <= 500)),
    CONSTRAINT people_interests_other_check CHECK ((length(interests_other) <= 300)),
    CONSTRAINT people_languages_check CHECK ((cardinality(languages) <= 20)),
    CONSTRAINT people_next_action_check CHECK (((btrim(next_action) <> ''::text) AND (length(next_action) <= 300))),
    CONSTRAINT people_origin_country_check CHECK ((origin_country ~ '^[A-Z]{2}$'::text)),
    CONSTRAINT people_origin_province_check CHECK (((btrim(origin_province) <> ''::text) AND (length(origin_province) <= 100))),
    CONSTRAINT people_preferred_name_check CHECK ((length(preferred_name) <= 100)),
    CONSTRAINT people_pronouns_check CHECK ((length(pronouns) <= 50)),
    CONSTRAINT people_province_check CHECK ((length(province) <= 100)),
    CONSTRAINT people_skills_other_check CHECK ((length(skills_other) <= 300)),
    CONSTRAINT people_summary_check CHECK (((btrim(summary) <> ''::text) AND (length(summary) <= 200) AND (summary !~ '[\r\n]'::text))),
    CONSTRAINT people_town_check CHECK ((length(town) <= 100))
);


ALTER TABLE app.people OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN people.full_name; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.full_name IS 'personal data';


--
-- Name: COLUMN people.preferred_name; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.preferred_name IS 'personal data';


--
-- Name: COLUMN people.province; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.province IS 'personal data';


--
-- Name: COLUMN people.town; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.town IS 'personal data';


--
-- Name: COLUMN people.languages; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.languages IS 'personal data';


--
-- Name: COLUMN people.pronouns; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.pronouns IS 'personal data';


--
-- Name: COLUMN people.availability; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.availability IS 'personal data';


--
-- Name: COLUMN people.how_heard; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.how_heard IS 'personal data';


--
-- Name: COLUMN people.next_action; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.next_action IS 'personal data';


--
-- Name: COLUMN people.name_folded; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.name_folded IS 'personal data';


--
-- Name: COLUMN people.skills_other; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.skills_other IS 'personal data';


--
-- Name: COLUMN people.interests_other; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.interests_other IS 'personal data';


--
-- Name: COLUMN people.summary; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.summary IS 'personal data';


--
-- Name: COLUMN people.country; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.country IS 'personal data';


--
-- Name: COLUMN people.origin_country; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.origin_country IS 'personal data';


--
-- Name: COLUMN people.origin_province; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.people.origin_province IS 'personal data';


--
-- Name: person_events; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.person_events (
    id uuid DEFAULT uuidv7() NOT NULL,
    person_id uuid NOT NULL,
    kind app.event_kind NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    actor_id uuid,
    channel text,
    body text,
    data jsonb DEFAULT '{}'::jsonb NOT NULL,
    happened_on date,
    CONSTRAINT person_events_body_check CHECK ((length(body) <= 4000)),
    CONSTRAINT person_events_channel_check CHECK ((channel = ANY (ARRAY['web'::text, 'bot'::text]))),
    CONSTRAINT person_events_check CHECK (((kind <> 'contact_attempt'::app.event_kind) OR ((data ? 'channel'::text) AND (data ? 'outcome'::text) AND ((data ->> 'channel'::text) = ANY (ARRAY['whatsapp'::text, 'phone'::text, 'video'::text, 'email'::text, 'telegram'::text, 'discord'::text, 'in_person'::text, 'other'::text])) AND ((data ->> 'outcome'::text) = ANY (ARRAY['no_answer'::text, 'replied'::text, 'left_message'::text, 'wrong_number'::text, 'declined'::text]))))),
    CONSTRAINT person_events_data_check CHECK ((jsonb_typeof(data) = 'object'::text)),
    CONSTRAINT person_events_happened_on_check CHECK (((happened_on IS NULL) OR (kind = ANY (ARRAY['contact_attempt'::app.event_kind, 'note'::app.event_kind, 'stage_changed'::app.event_kind, 'joined'::app.event_kind, 'left'::app.event_kind]))))
);


ALTER TABLE app.person_events OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN person_events.body; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.person_events.body IS 'personal data';


--
-- Name: COLUMN person_events.data; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.person_events.data IS 'personal data';


--
-- Name: settings; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.settings (
    id boolean DEFAULT true NOT NULL,
    follow_up_days integer DEFAULT 5 NOT NULL,
    unresponsive_attempts integer DEFAULT 3 NOT NULL,
    unresponsive_days integer DEFAULT 14 NOT NULL,
    unassigned_alert_hours integer DEFAULT 48 NOT NULL,
    match_threshold numeric(3,2) DEFAULT 0.55 NOT NULL,
    community_chats text[] DEFAULT '{}'::text[] NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    team_post_days integer DEFAULT 7 NOT NULL,
    mailing_from_name text,
    mailing_reply_to text,
    CONSTRAINT settings_community_chats_check CHECK (((cardinality(community_chats) <= 100) AND (array_position(community_chats, NULL::text) IS NULL))),
    CONSTRAINT settings_follow_up_days_check CHECK (((follow_up_days >= 1) AND (follow_up_days <= 60))),
    CONSTRAINT settings_id_check CHECK (id),
    CONSTRAINT settings_mailing_from_name_check CHECK (((btrim(mailing_from_name) <> ''::text) AND (length(mailing_from_name) <= 80) AND (mailing_from_name !~ '[[:cntrl:]]'::text))),
    CONSTRAINT settings_mailing_reply_to_check CHECK (((mailing_reply_to = lower(mailing_reply_to)) AND (length(mailing_reply_to) <= 254) AND (mailing_reply_to ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'::text))),
    CONSTRAINT settings_match_threshold_check CHECK (((match_threshold >= 0.3) AND (match_threshold <= (1)::numeric))),
    CONSTRAINT settings_team_post_days_check CHECK (((team_post_days >= 1) AND (team_post_days <= 60))),
    CONSTRAINT settings_unassigned_alert_hours_check CHECK (((unassigned_alert_hours >= 1) AND (unassigned_alert_hours <= 720))),
    CONSTRAINT settings_unresponsive_attempts_check CHECK (((unresponsive_attempts >= 1) AND (unresponsive_attempts <= 20))),
    CONSTRAINT settings_unresponsive_days_check CHECK (((unresponsive_days >= 1) AND (unresponsive_days <= 180)))
);


ALTER TABLE app.settings OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN settings.team_post_days; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.settings.team_post_days IS 'Days back an arrival may be to be posted to the team group (ADR-0004, notifications)';


--
-- Name: COLUMN settings.mailing_from_name; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.settings.mailing_from_name IS 'unused since PLAN R103: emails come from who pressed send';


--
-- Name: COLUMN settings.mailing_reply_to; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.settings.mailing_reply_to IS 'personal data';


--
-- Name: people_attention; Type: VIEW; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE VIEW app.people_attention WITH (security_invoker='true') AS
 SELECT p.id AS person_id,
    array_remove(ARRAY[
        CASE
            WHEN ((p.stage = 'new'::app.stage) AND (p.owner_id IS NULL) AND (p.arrived_on >= (((now() AT TIME ZONE 'Europe/Madrid'::text))::date - 30))) THEN 'unassigned'::text
            ELSE NULL::text
        END,
        CASE
            WHEN (p.next_action_due <= ((now() AT TIME ZONE 'Europe/Madrid'::text))::date) THEN 'action_due'::text
            ELSE NULL::text
        END,
        CASE
            WHEN ((p.stage = ANY (ARRAY['new'::app.stage, 'contacting'::app.stage, 'welcomed'::app.stage])) AND (p.next_action IS NULL)) THEN 'no_next_step'::text
            ELSE NULL::text
        END,
        CASE
            WHEN ((p.stage = 'contacting'::app.stage) AND (latest.outcome IS DISTINCT FROM 'replied'::text) AND (latest.on_day < (((now() AT TIME ZONE 'Europe/Madrid'::text))::date - s.follow_up_days))) THEN 'follow_up'::text
            ELSE NULL::text
        END,
        CASE
            WHEN ((p.stage = ANY (ARRAY['new'::app.stage, 'contacting'::app.stage, 'welcomed'::app.stage, 'active'::app.stage])) AND (EXISTS ( SELECT 1
               FROM app.community_presence c
              WHERE ((c.person_id = p.id) AND (c.left_on IS NOT NULL)))) AND (NOT (EXISTS ( SELECT 1
               FROM app.community_presence c
              WHERE ((c.person_id = p.id) AND (c.left_on IS NULL)))))) THEN 'left_community'::text
            ELSE NULL::text
        END,
        CASE
            WHEN (EXISTS ( SELECT 1
               FROM app.intake_records i
              WHERE ((i.status = 'review'::app.intake_status) AND ((p.id = ANY (i.candidates)) OR (i.person_id = p.id))))) THEN 'possible_duplicate'::text
            ELSE NULL::text
        END], NULL::text) AS reasons
   FROM ((app.people p
     CROSS JOIN app.settings s)
     LEFT JOIN LATERAL ( SELECT COALESCE(e.happened_on, ((e.created_at AT TIME ZONE 'Europe/Madrid'::text))::date) AS on_day,
            (e.data ->> 'outcome'::text) AS outcome
           FROM app.person_events e
          WHERE ((e.person_id = p.id) AND (e.kind = 'contact_attempt'::app.event_kind))
          ORDER BY COALESCE(e.happened_on, ((e.created_at AT TIME ZONE 'Europe/Madrid'::text))::date) DESC, e.created_at DESC
         LIMIT 1) latest ON (true))
  WHERE ((p.merged_into IS NULL) AND (p.anonymised_at IS NULL));


ALTER VIEW app.people_attention OWNER TO pauseai_backoffice_owner;

--
-- Name: person_options; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.person_options (
    person_id uuid NOT NULL,
    option_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE app.person_options OWNER TO pauseai_backoffice_owner;

--
-- Name: person_sources; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.person_sources (
    person_id uuid NOT NULL,
    source app.source_kind NOT NULL,
    first_seen_at timestamp with time zone DEFAULT now() NOT NULL,
    reported_by uuid
);


ALTER TABLE app.person_sources OWNER TO pauseai_backoffice_owner;

--
-- Name: projects; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.projects (
    id uuid DEFAULT uuidv7() NOT NULL,
    name text NOT NULL,
    funder_id uuid,
    description text,
    active boolean DEFAULT true NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT projects_description_check CHECK (((btrim(description) <> ''::text) AND (length(description) <= 2000))),
    CONSTRAINT projects_name_check CHECK (((btrim(name) <> ''::text) AND (length(name) <= 120)))
);


ALTER TABLE app.projects OWNER TO pauseai_backoffice_owner;

--
-- Name: receipts; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.receipts (
    id uuid NOT NULL,
    entry_id uuid NOT NULL,
    file_name text NOT NULL,
    content_type text NOT NULL,
    byte_size integer NOT NULL,
    sha256 text NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT receipts_byte_size_check CHECK (((byte_size >= 1) AND (byte_size <= 10485760))),
    CONSTRAINT receipts_content_type_check CHECK ((content_type = ANY (ARRAY['application/pdf'::text, 'image/jpeg'::text, 'image/png'::text, 'image/webp'::text]))),
    CONSTRAINT receipts_file_name_check CHECK (((btrim(file_name) <> ''::text) AND (length(file_name) <= 255))),
    CONSTRAINT receipts_sha256_check CHECK ((sha256 ~ '^[0-9a-f]{64}$'::text))
);


ALTER TABLE app.receipts OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN receipts.file_name; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.receipts.file_name IS 'personal data';


--
-- Name: redirects; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.redirects (
    id uuid DEFAULT uuidv7() NOT NULL,
    from_path text NOT NULL,
    to_path text NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT redirects_check CHECK ((from_path <> to_path)),
    CONSTRAINT redirects_from_path_check CHECK (((from_path ~ '^(/[a-z0-9]+(-[a-z0-9]+)*)+$'::text) AND (length(from_path) <= 200))),
    CONSTRAINT redirects_to_path_check CHECK (((to_path ~ '^(/[a-z0-9]+(-[a-z0-9]+)*)+$'::text) AND (length(to_path) <= 200)))
);


ALTER TABLE app.redirects OWNER TO pauseai_backoffice_owner;

--
-- Name: site_feed_hidden_items; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_feed_hidden_items (
    feed_id uuid NOT NULL,
    key text NOT NULL,
    hidden_by uuid,
    hidden_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT site_feed_hidden_items_key_check CHECK (((key <> ''::text) AND (length(key) <= 500)))
);


ALTER TABLE app.site_feed_hidden_items OWNER TO pauseai_backoffice_owner;

--
-- Name: site_feed_items; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_feed_items (
    id uuid DEFAULT uuidv7() NOT NULL,
    feed_id uuid NOT NULL,
    key text NOT NULL,
    title text NOT NULL,
    url text NOT NULL,
    summary text,
    happens_at timestamp with time zone NOT NULL,
    ends_at timestamp with time zone,
    place text,
    image_url text,
    image bytea,
    image_version text GENERATED ALWAYS AS ("left"(encode(sha256(image), 'hex'::text), 16)) STORED,
    CONSTRAINT site_feed_items_image_check CHECK ((octet_length(image) <= 300000)),
    CONSTRAINT site_feed_items_image_url_check CHECK ((length(image_url) <= 2000)),
    CONSTRAINT site_feed_items_key_check CHECK (((key <> ''::text) AND (length(key) <= 500))),
    CONSTRAINT site_feed_items_place_check CHECK ((length(place) <= 200)),
    CONSTRAINT site_feed_items_summary_check CHECK ((length(summary) <= 500)),
    CONSTRAINT site_feed_items_title_check CHECK (((btrim(title) <> ''::text) AND (length(title) <= 300))),
    CONSTRAINT site_feed_items_url_check CHECK (((url ~ '^https://[^\s]+$'::text) AND (length(url) <= 1000)))
);


ALTER TABLE app.site_feed_items OWNER TO pauseai_backoffice_owner;

--
-- Name: site_feed_reads; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_feed_reads (
    feed_id uuid NOT NULL,
    read_at timestamp with time zone NOT NULL,
    succeeded_at timestamp with time zone,
    problem text,
    CONSTRAINT site_feed_reads_problem_check CHECK ((problem ~ '^[a-zA-Z]{1,40}$'::text))
);


ALTER TABLE app.site_feed_reads OWNER TO pauseai_backoffice_owner;

--
-- Name: site_feeds; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_feeds (
    id uuid DEFAULT uuidv7() NOT NULL,
    kind app.feed_kind NOT NULL,
    name text NOT NULL,
    url text NOT NULL,
    source_url text NOT NULL,
    removed boolean DEFAULT false NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT site_feeds_name_check CHECK (((btrim(name) = name) AND (name <> ''::text) AND (length(name) <= 40))),
    CONSTRAINT site_feeds_source_url_check CHECK (((source_url ~ '^https://[^\s]+$'::text) AND (length(source_url) <= 500))),
    CONSTRAINT site_feeds_url_check CHECK (((url ~ '^https://[^\s]+$'::text) AND (length(url) <= 500)))
);


ALTER TABLE app.site_feeds OWNER TO pauseai_backoffice_owner;

--
-- Name: site_home_publication; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_home_publication (
    singleton boolean DEFAULT true NOT NULL,
    revision_id uuid NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT site_home_publication_singleton_check CHECK (singleton)
);


ALTER TABLE app.site_home_publication OWNER TO pauseai_backoffice_owner;

--
-- Name: site_home_revisions; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_home_revisions (
    id uuid DEFAULT uuidv7() NOT NULL,
    document jsonb NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    channel text,
    CONSTRAINT site_home_revisions_channel_check CHECK ((channel = ANY (ARRAY['web'::text, 'assistant'::text]))),
    CONSTRAINT site_home_revisions_document_check CHECK (((jsonb_typeof(document) = 'object'::text) AND (length((document)::text) <= 200000)))
);


ALTER TABLE app.site_home_revisions OWNER TO pauseai_backoffice_owner;

--
-- Name: site_languages; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_languages (
    language text NOT NULL,
    shown boolean DEFAULT false NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT site_languages_language_check CHECK ((language = ANY (ARRAY['ca'::text, 'gl'::text, 'eu'::text])))
);


ALTER TABLE app.site_languages OWNER TO pauseai_backoffice_owner;

--
-- Name: site_navigation_publication; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_navigation_publication (
    singleton boolean DEFAULT true NOT NULL,
    revision_id uuid NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT site_navigation_publication_singleton_check CHECK (singleton)
);


ALTER TABLE app.site_navigation_publication OWNER TO pauseai_backoffice_owner;

--
-- Name: site_navigation_revisions; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_navigation_revisions (
    id uuid DEFAULT uuidv7() NOT NULL,
    document jsonb NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    channel text,
    CONSTRAINT site_navigation_revisions_channel_check CHECK ((channel = ANY (ARRAY['web'::text, 'assistant'::text]))),
    CONSTRAINT site_navigation_revisions_document_check CHECK (((jsonb_typeof(document) = 'object'::text) AND (length((document)::text) <= 50000)))
);


ALTER TABLE app.site_navigation_revisions OWNER TO pauseai_backoffice_owner;

--
-- Name: site_notices; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_notices (
    id uuid DEFAULT uuidv7() NOT NULL,
    text text NOT NULL,
    page_id uuid,
    url text,
    starts_at timestamp with time zone NOT NULL,
    ends_at timestamp with time zone,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT site_notices_check CHECK (((page_id IS NULL) OR (url IS NULL))),
    CONSTRAINT site_notices_check1 CHECK ((ends_at >= starts_at)),
    CONSTRAINT site_notices_text_check CHECK (((btrim(text) <> ''::text) AND (length(text) <= 160))),
    CONSTRAINT site_notices_url_check CHECK (((url ~ '^https://[^\s]+$'::text) AND (length(url) <= 500)))
);


ALTER TABLE app.site_notices OWNER TO pauseai_backoffice_owner;

--
-- Name: site_texts; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.site_texts (
    id uuid DEFAULT uuidv7() NOT NULL,
    language text NOT NULL,
    published boolean DEFAULT false NOT NULL,
    spanish text NOT NULL,
    text text NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT site_texts_spanish_check CHECK (((btrim(spanish) <> ''::text) AND (length(spanish) <= 10000))),
    CONSTRAINT site_texts_text_check CHECK (((btrim(text) <> ''::text) AND (length(text) <= 10000)))
);


ALTER TABLE app.site_texts OWNER TO pauseai_backoffice_owner;

--
-- Name: staff; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.staff (
    user_id uuid NOT NULL,
    display_name text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    invited_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    deactivated_at timestamp with time zone,
    deactivated_by uuid,
    person_id uuid,
    CONSTRAINT staff_check CHECK ((active = (deactivated_at IS NULL))),
    CONSTRAINT staff_display_name_check CHECK (((btrim(display_name) <> ''::text) AND (length(display_name) <= 200)))
);


ALTER TABLE app.staff OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN staff.display_name; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.staff.display_name IS 'personal data';


--
-- Name: COLUMN staff.person_id; Type: COMMENT; Schema: app; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN app.staff.person_id IS 'The staff member''s own person record (PLAN M5): grants nothing';


--
-- Name: staff_roles; Type: TABLE; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TABLE app.staff_roles (
    user_id uuid NOT NULL,
    role app.staff_role NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE app.staff_roles OWNER TO pauseai_backoffice_owner;

--
-- Name: accounts; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.accounts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    account_id text NOT NULL,
    provider_id text NOT NULL,
    user_id uuid NOT NULL,
    access_token text,
    refresh_token text,
    id_token text,
    access_token_expires_at timestamp with time zone,
    refresh_token_expires_at timestamp with time zone,
    scope text,
    password text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


ALTER TABLE auth.accounts OWNER TO pauseai_backoffice_owner;

--
-- Name: assistant_keys; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.assistant_keys (
    id uuid DEFAULT uuidv7() NOT NULL,
    user_id uuid NOT NULL,
    key_hash text NOT NULL,
    name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    last_used_at timestamp with time zone,
    CONSTRAINT assistant_keys_check CHECK (((expires_at > created_at) AND (expires_at <= (created_at + '90 days'::interval)))),
    CONSTRAINT assistant_keys_key_hash_check CHECK ((key_hash ~ '^[0-9a-f]{64}$'::text)),
    CONSTRAINT assistant_keys_name_check CHECK (((btrim(name) <> ''::text) AND (length(name) <= 60)))
);


ALTER TABLE auth.assistant_keys OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN assistant_keys.name; Type: COMMENT; Schema: auth; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN auth.assistant_keys.name IS 'personal data';


--
-- Name: passkeys; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.passkeys (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text,
    public_key text NOT NULL,
    user_id uuid NOT NULL,
    credential_id text NOT NULL,
    counter integer NOT NULL,
    device_type text NOT NULL,
    backed_up boolean NOT NULL,
    transports text,
    created_at timestamp with time zone,
    aaguid text
);


ALTER TABLE auth.passkeys OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN passkeys.name; Type: COMMENT; Schema: auth; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN auth.passkeys.name IS 'personal data';


--
-- Name: rate_limits; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.rate_limits (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    key text NOT NULL,
    count integer NOT NULL,
    last_request bigint NOT NULL
);


ALTER TABLE auth.rate_limits OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN rate_limits.key; Type: COMMENT; Schema: auth; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN auth.rate_limits.key IS 'personal data';


--
-- Name: session_step_ups; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.session_step_ups (
    session_id uuid NOT NULL,
    second_factor_at timestamp with time zone,
    failures integer DEFAULT 0 NOT NULL,
    CONSTRAINT session_step_ups_failures_check CHECK (((failures >= 0) AND (failures <= 5)))
);


ALTER TABLE auth.session_step_ups OWNER TO pauseai_backoffice_owner;

--
-- Name: sessions; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.sessions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    token text NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    ip_address text,
    user_agent text,
    user_id uuid NOT NULL,
    aal integer NOT NULL
);


ALTER TABLE auth.sessions OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN sessions.ip_address; Type: COMMENT; Schema: auth; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN auth.sessions.ip_address IS 'personal data';


--
-- Name: COLUMN sessions.user_agent; Type: COMMENT; Schema: auth; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN auth.sessions.user_agent IS 'personal data';


--
-- Name: COLUMN sessions.aal; Type: COMMENT; Schema: auth; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN auth.sessions.aal IS '2 only for a session created by a TOTP or backup-code verification; the API sets app.aal from it';


--
-- Name: telegram_link_codes; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.telegram_link_codes (
    code_hash text NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    used_at timestamp with time zone,
    session_id uuid NOT NULL,
    CONSTRAINT telegram_link_codes_check CHECK (((expires_at > created_at) AND (expires_at <= (created_at + '00:10:00'::interval)))),
    CONSTRAINT telegram_link_codes_check1 CHECK (((used_at IS NULL) OR (used_at <= expires_at))),
    CONSTRAINT telegram_link_codes_code_hash_check CHECK ((code_hash ~ '^[0-9a-f]{64}$'::text))
);


ALTER TABLE auth.telegram_link_codes OWNER TO pauseai_backoffice_owner;

--
-- Name: telegram_links; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.telegram_links (
    user_id uuid NOT NULL,
    telegram_user_id bigint NOT NULL,
    linked_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT telegram_links_telegram_user_id_check CHECK ((telegram_user_id > 0))
);


ALTER TABLE auth.telegram_links OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN telegram_links.telegram_user_id; Type: COMMENT; Schema: auth; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN auth.telegram_links.telegram_user_id IS 'personal data';


--
-- Name: two_factors; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.two_factors (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    secret text NOT NULL,
    backup_codes text NOT NULL,
    user_id uuid NOT NULL,
    verified boolean,
    failed_verification_count integer,
    locked_until timestamp with time zone
);


ALTER TABLE auth.two_factors OWNER TO pauseai_backoffice_owner;

--
-- Name: users; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    email_verified boolean NOT NULL,
    image text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    two_factor_enabled boolean
);


ALTER TABLE auth.users OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN users.name; Type: COMMENT; Schema: auth; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN auth.users.name IS 'personal data';


--
-- Name: COLUMN users.email; Type: COMMENT; Schema: auth; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN auth.users.email IS 'personal data';


--
-- Name: COLUMN users.image; Type: COMMENT; Schema: auth; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN auth.users.image IS 'personal data';


--
-- Name: verifications; Type: TABLE; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TABLE auth.verifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    identifier text NOT NULL,
    value text NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE auth.verifications OWNER TO pauseai_backoffice_owner;

--
-- Name: telegram_dialogs; Type: TABLE; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE TABLE private.telegram_dialogs (
    telegram_user_id bigint NOT NULL,
    user_id uuid NOT NULL,
    state jsonb NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    CONSTRAINT telegram_dialogs_state_check CHECK ((jsonb_typeof(state) = 'object'::text))
);


ALTER TABLE private.telegram_dialogs OWNER TO pauseai_backoffice_owner;

--
-- Name: COLUMN telegram_dialogs.state; Type: COMMENT; Schema: private; Owner: pauseai_backoffice_owner
--

COMMENT ON COLUMN private.telegram_dialogs.state IS 'personal data';


--
-- Name: telegram_posts; Type: TABLE; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE TABLE private.telegram_posts (
    person_id uuid NOT NULL,
    chat_id bigint NOT NULL,
    message_id bigint,
    posted_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE private.telegram_posts OWNER TO pauseai_backoffice_owner;

--
-- Name: telegram_updates; Type: TABLE; Schema: private; Owner: pauseai_backoffice_owner
--

CREATE TABLE private.telegram_updates (
    update_id bigint NOT NULL,
    received_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE private.telegram_updates OWNER TO pauseai_backoffice_owner;

--
-- Name: schema_migrations; Type: TABLE; Schema: public; Owner: pauseai_backoffice_owner
--

CREATE TABLE public.schema_migrations (
    version character varying NOT NULL
);


ALTER TABLE public.schema_migrations OWNER TO pauseai_backoffice_owner;

--
-- Name: arrival_channels arrival_channels_key_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.arrival_channels
    ADD CONSTRAINT arrival_channels_key_key UNIQUE (key);


--
-- Name: arrival_channels arrival_channels_label_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.arrival_channels
    ADD CONSTRAINT arrival_channels_label_key UNIQUE (label);


--
-- Name: arrival_channels arrival_channels_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.arrival_channels
    ADD CONSTRAINT arrival_channels_pkey PRIMARY KEY (id);


--
-- Name: audit_log audit_log_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.audit_log
    ADD CONSTRAINT audit_log_pkey PRIMARY KEY (id);


--
-- Name: bank_statement_lines bank_statement_lines_account_id_entry_id_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.bank_statement_lines
    ADD CONSTRAINT bank_statement_lines_account_id_entry_id_key UNIQUE (account_id, entry_id);


--
-- Name: bank_statement_lines bank_statement_lines_account_id_fingerprint_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.bank_statement_lines
    ADD CONSTRAINT bank_statement_lines_account_id_fingerprint_key UNIQUE (account_id, fingerprint);


--
-- Name: bank_statement_lines bank_statement_lines_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.bank_statement_lines
    ADD CONSTRAINT bank_statement_lines_pkey PRIMARY KEY (id);


--
-- Name: bank_statements bank_statements_id_account_id_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.bank_statements
    ADD CONSTRAINT bank_statements_id_account_id_key UNIQUE (id, account_id);


--
-- Name: bank_statements bank_statements_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.bank_statements
    ADD CONSTRAINT bank_statements_pkey PRIMARY KEY (id);


--
-- Name: budget_lines budget_lines_fiscal_year_account_id_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.budget_lines
    ADD CONSTRAINT budget_lines_fiscal_year_account_id_key UNIQUE (fiscal_year, account_id);


--
-- Name: budget_lines budget_lines_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.budget_lines
    ADD CONSTRAINT budget_lines_pkey PRIMARY KEY (id);


--
-- Name: campaign_targets campaign_targets_campaign_id_contact_id_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaign_targets
    ADD CONSTRAINT campaign_targets_campaign_id_contact_id_key UNIQUE (campaign_id, contact_id);


--
-- Name: campaign_targets campaign_targets_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaign_targets
    ADD CONSTRAINT campaign_targets_pkey PRIMARY KEY (id);


--
-- Name: campaign_templates campaign_templates_campaign_id_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaign_templates
    ADD CONSTRAINT campaign_templates_campaign_id_key UNIQUE (campaign_id);


--
-- Name: campaign_templates campaign_templates_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaign_templates
    ADD CONSTRAINT campaign_templates_pkey PRIMARY KEY (id);


--
-- Name: campaigns campaigns_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaigns
    ADD CONSTRAINT campaigns_pkey PRIMARY KEY (id);


--
-- Name: campaigns campaigns_slug_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaigns
    ADD CONSTRAINT campaigns_slug_key UNIQUE (slug);


--
-- Name: census_links census_links_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.census_links
    ADD CONSTRAINT census_links_pkey PRIMARY KEY (id);


--
-- Name: census_links census_links_token_hash_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.census_links
    ADD CONSTRAINT census_links_token_hash_key UNIQUE (token_hash);


--
-- Name: census_options census_options_kind_label_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.census_options
    ADD CONSTRAINT census_options_kind_label_key UNIQUE (kind, label);


--
-- Name: census_options census_options_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.census_options
    ADD CONSTRAINT census_options_pkey PRIMARY KEY (id);


--
-- Name: community_presence community_presence_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.community_presence
    ADD CONSTRAINT community_presence_pkey PRIMARY KEY (id);


--
-- Name: consents consents_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.consents
    ADD CONSTRAINT consents_pkey PRIMARY KEY (id);


--
-- Name: contact_events contact_events_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.contact_events
    ADD CONSTRAINT contact_events_pkey PRIMARY KEY (id);


--
-- Name: contacts contacts_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.contacts
    ADD CONSTRAINT contacts_pkey PRIMARY KEY (id);


--
-- Name: content_images content_images_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_images
    ADD CONSTRAINT content_images_pkey PRIMARY KEY (id);


--
-- Name: content_items content_items_one_translation; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_items
    ADD CONSTRAINT content_items_one_translation UNIQUE (translation_of, language);


--
-- Name: content_items content_items_path_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_items
    ADD CONSTRAINT content_items_path_key UNIQUE (path);


--
-- Name: content_items content_items_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_items
    ADD CONSTRAINT content_items_pkey PRIMARY KEY (id);


--
-- Name: content_publications content_publications_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_publications
    ADD CONSTRAINT content_publications_pkey PRIMARY KEY (item_id);


--
-- Name: content_revisions content_revisions_item_id_id_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_revisions
    ADD CONSTRAINT content_revisions_item_id_id_key UNIQUE (item_id, id);


--
-- Name: content_revisions content_revisions_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_revisions
    ADD CONSTRAINT content_revisions_pkey PRIMARY KEY (id);


--
-- Name: counterparties counterparties_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.counterparties
    ADD CONSTRAINT counterparties_pkey PRIMARY KEY (id);


--
-- Name: exports exports_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.exports
    ADD CONSTRAINT exports_pkey PRIMARY KEY (id);


--
-- Name: fiscal_years fiscal_years_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.fiscal_years
    ADD CONSTRAINT fiscal_years_pkey PRIMARY KEY (year);


--
-- Name: identities identities_kind_value_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.identities
    ADD CONSTRAINT identities_kind_value_key UNIQUE (kind, value);


--
-- Name: identities identities_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.identities
    ADD CONSTRAINT identities_pkey PRIMARY KEY (id);


--
-- Name: imports imports_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.imports
    ADD CONSTRAINT imports_pkey PRIMARY KEY (id);


--
-- Name: intake_records intake_records_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.intake_records
    ADD CONSTRAINT intake_records_pkey PRIMARY KEY (id);


--
-- Name: intake_records intake_records_source_external_id_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.intake_records
    ADD CONSTRAINT intake_records_source_external_id_key UNIQUE (source, external_id);


--
-- Name: invitations invitations_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.invitations
    ADD CONSTRAINT invitations_pkey PRIMARY KEY (id);


--
-- Name: invitations invitations_token_hash_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.invitations
    ADD CONSTRAINT invitations_token_hash_key UNIQUE (token_hash);


--
-- Name: journal_entries journal_entries_fiscal_year_number_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_entries
    ADD CONSTRAINT journal_entries_fiscal_year_number_key UNIQUE (fiscal_year, number);


--
-- Name: journal_entries journal_entries_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_entries
    ADD CONSTRAINT journal_entries_pkey PRIMARY KEY (id);


--
-- Name: journal_entries journal_entries_reverses_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_entries
    ADD CONSTRAINT journal_entries_reverses_key UNIQUE (reverses);


--
-- Name: journal_lines journal_lines_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_lines
    ADD CONSTRAINT journal_lines_pkey PRIMARY KEY (id);


--
-- Name: ledger_accounts ledger_accounts_code_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.ledger_accounts
    ADD CONSTRAINT ledger_accounts_code_key UNIQUE (code);


--
-- Name: ledger_accounts ledger_accounts_code_kind_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.ledger_accounts
    ADD CONSTRAINT ledger_accounts_code_kind_key UNIQUE (code, kind);


--
-- Name: ledger_accounts ledger_accounts_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.ledger_accounts
    ADD CONSTRAINT ledger_accounts_pkey PRIMARY KEY (id);


--
-- Name: mailing_recipients mailing_recipients_mailing_id_person_id_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.mailing_recipients
    ADD CONSTRAINT mailing_recipients_mailing_id_person_id_key UNIQUE (mailing_id, person_id);


--
-- Name: mailing_recipients mailing_recipients_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.mailing_recipients
    ADD CONSTRAINT mailing_recipients_pkey PRIMARY KEY (id);


--
-- Name: mailing_recipients mailing_recipients_token_hash_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.mailing_recipients
    ADD CONSTRAINT mailing_recipients_token_hash_key UNIQUE (token_hash);


--
-- Name: mailings mailings_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.mailings
    ADD CONSTRAINT mailings_pkey PRIMARY KEY (id);


--
-- Name: message_templates message_templates_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.message_templates
    ADD CONSTRAINT message_templates_pkey PRIMARY KEY (id);


--
-- Name: message_templates message_templates_purpose_private_to_title_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.message_templates
    ADD CONSTRAINT message_templates_purpose_private_to_title_key UNIQUE NULLS NOT DISTINCT (purpose, private_to, title);


--
-- Name: organisation_notes organisation_notes_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.organisation_notes
    ADD CONSTRAINT organisation_notes_pkey PRIMARY KEY (id);


--
-- Name: organisations organisations_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.organisations
    ADD CONSTRAINT organisations_pkey PRIMARY KEY (id);


--
-- Name: outside_links outside_links_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.outside_links
    ADD CONSTRAINT outside_links_pkey PRIMARY KEY (url);


--
-- Name: people people_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.people
    ADD CONSTRAINT people_pkey PRIMARY KEY (id);


--
-- Name: person_events person_events_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.person_events
    ADD CONSTRAINT person_events_pkey PRIMARY KEY (id);


--
-- Name: person_options person_options_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.person_options
    ADD CONSTRAINT person_options_pkey PRIMARY KEY (person_id, option_id);


--
-- Name: person_sources person_sources_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.person_sources
    ADD CONSTRAINT person_sources_pkey PRIMARY KEY (person_id, source);


--
-- Name: projects projects_name_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.projects
    ADD CONSTRAINT projects_name_key UNIQUE (name);


--
-- Name: projects projects_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);


--
-- Name: receipts receipts_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.receipts
    ADD CONSTRAINT receipts_pkey PRIMARY KEY (id);


--
-- Name: redirects redirects_from_path_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.redirects
    ADD CONSTRAINT redirects_from_path_key UNIQUE (from_path);


--
-- Name: redirects redirects_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.redirects
    ADD CONSTRAINT redirects_pkey PRIMARY KEY (id);


--
-- Name: section_themes section_themes_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.section_themes
    ADD CONSTRAINT section_themes_pkey PRIMARY KEY (id);


--
-- Name: settings settings_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.settings
    ADD CONSTRAINT settings_pkey PRIMARY KEY (id);


--
-- Name: site_feed_hidden_items site_feed_hidden_items_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_feed_hidden_items
    ADD CONSTRAINT site_feed_hidden_items_pkey PRIMARY KEY (feed_id, key);


--
-- Name: site_feed_items site_feed_items_feed_id_key_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_feed_items
    ADD CONSTRAINT site_feed_items_feed_id_key_key UNIQUE (feed_id, key);


--
-- Name: site_feed_items site_feed_items_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_feed_items
    ADD CONSTRAINT site_feed_items_pkey PRIMARY KEY (id);


--
-- Name: site_feed_reads site_feed_reads_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_feed_reads
    ADD CONSTRAINT site_feed_reads_pkey PRIMARY KEY (feed_id);


--
-- Name: site_feeds site_feeds_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_feeds
    ADD CONSTRAINT site_feeds_pkey PRIMARY KEY (id);


--
-- Name: site_feeds site_feeds_source_url_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_feeds
    ADD CONSTRAINT site_feeds_source_url_key UNIQUE (source_url);


--
-- Name: site_home_publication site_home_publication_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_home_publication
    ADD CONSTRAINT site_home_publication_pkey PRIMARY KEY (singleton);


--
-- Name: site_home_revisions site_home_revisions_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_home_revisions
    ADD CONSTRAINT site_home_revisions_pkey PRIMARY KEY (id);


--
-- Name: site_languages site_languages_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_languages
    ADD CONSTRAINT site_languages_pkey PRIMARY KEY (language);


--
-- Name: site_navigation_publication site_navigation_publication_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_navigation_publication
    ADD CONSTRAINT site_navigation_publication_pkey PRIMARY KEY (singleton);


--
-- Name: site_navigation_revisions site_navigation_revisions_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_navigation_revisions
    ADD CONSTRAINT site_navigation_revisions_pkey PRIMARY KEY (id);


--
-- Name: site_notices site_notices_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_notices
    ADD CONSTRAINT site_notices_pkey PRIMARY KEY (id);


--
-- Name: site_texts site_texts_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_texts
    ADD CONSTRAINT site_texts_pkey PRIMARY KEY (id);


--
-- Name: staff staff_person_id_key; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.staff
    ADD CONSTRAINT staff_person_id_key UNIQUE (person_id);


--
-- Name: staff staff_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.staff
    ADD CONSTRAINT staff_pkey PRIMARY KEY (user_id);


--
-- Name: staff_roles staff_roles_pkey; Type: CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.staff_roles
    ADD CONSTRAINT staff_roles_pkey PRIMARY KEY (user_id, role);


--
-- Name: accounts accounts_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.accounts
    ADD CONSTRAINT accounts_pkey PRIMARY KEY (id);


--
-- Name: assistant_keys assistant_keys_key_hash_key; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.assistant_keys
    ADD CONSTRAINT assistant_keys_key_hash_key UNIQUE (key_hash);


--
-- Name: assistant_keys assistant_keys_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.assistant_keys
    ADD CONSTRAINT assistant_keys_pkey PRIMARY KEY (id);


--
-- Name: passkeys passkeys_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.passkeys
    ADD CONSTRAINT passkeys_pkey PRIMARY KEY (id);


--
-- Name: rate_limits rate_limits_key_key; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.rate_limits
    ADD CONSTRAINT rate_limits_key_key UNIQUE (key);


--
-- Name: rate_limits rate_limits_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.rate_limits
    ADD CONSTRAINT rate_limits_pkey PRIMARY KEY (id);


--
-- Name: session_step_ups session_step_ups_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.session_step_ups
    ADD CONSTRAINT session_step_ups_pkey PRIMARY KEY (session_id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_token_key; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_token_key UNIQUE (token);


--
-- Name: telegram_link_codes telegram_link_codes_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.telegram_link_codes
    ADD CONSTRAINT telegram_link_codes_pkey PRIMARY KEY (code_hash);


--
-- Name: telegram_links telegram_links_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.telegram_links
    ADD CONSTRAINT telegram_links_pkey PRIMARY KEY (user_id);


--
-- Name: telegram_links telegram_links_telegram_user_id_key; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.telegram_links
    ADD CONSTRAINT telegram_links_telegram_user_id_key UNIQUE (telegram_user_id);


--
-- Name: two_factors two_factors_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.two_factors
    ADD CONSTRAINT two_factors_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: verifications verifications_pkey; Type: CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.verifications
    ADD CONSTRAINT verifications_pkey PRIMARY KEY (id);


--
-- Name: telegram_dialogs telegram_dialogs_pkey; Type: CONSTRAINT; Schema: private; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY private.telegram_dialogs
    ADD CONSTRAINT telegram_dialogs_pkey PRIMARY KEY (telegram_user_id);


--
-- Name: telegram_posts telegram_posts_pkey; Type: CONSTRAINT; Schema: private; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY private.telegram_posts
    ADD CONSTRAINT telegram_posts_pkey PRIMARY KEY (person_id, chat_id);


--
-- Name: telegram_updates telegram_updates_pkey; Type: CONSTRAINT; Schema: private; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY private.telegram_updates
    ADD CONSTRAINT telegram_updates_pkey PRIMARY KEY (update_id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: audit_log_at_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX audit_log_at_idx ON app.audit_log USING btree (at DESC);


--
-- Name: audit_log_row_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX audit_log_row_idx ON app.audit_log USING btree (table_name, row_id);


--
-- Name: bank_statement_lines_entry_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX bank_statement_lines_entry_idx ON app.bank_statement_lines USING btree (entry_id);


--
-- Name: bank_statement_lines_statement_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX bank_statement_lines_statement_idx ON app.bank_statement_lines USING btree (statement_id);


--
-- Name: bank_statements_account_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX bank_statements_account_idx ON app.bank_statements USING btree (account_id, ends_on);


--
-- Name: budget_lines_account_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX budget_lines_account_idx ON app.budget_lines USING btree (account_id);


--
-- Name: campaign_targets_contact_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX campaign_targets_contact_id_idx ON app.campaign_targets USING btree (contact_id);


--
-- Name: census_links_person_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX census_links_person_id_idx ON app.census_links USING btree (person_id);


--
-- Name: census_links_template_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX census_links_template_id_idx ON app.census_links USING btree (template_id);


--
-- Name: community_presence_open_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE UNIQUE INDEX community_presence_open_idx ON app.community_presence USING btree (person_id) WHERE (left_on IS NULL);


--
-- Name: community_presence_person_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX community_presence_person_id_idx ON app.community_presence USING btree (person_id);


--
-- Name: consents_person_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX consents_person_id_idx ON app.consents USING btree (person_id, kind, created_at DESC);


--
-- Name: contact_events_contact_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX contact_events_contact_id_idx ON app.contact_events USING btree (contact_id, created_at DESC);


--
-- Name: contact_events_private_to_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX contact_events_private_to_idx ON app.contact_events USING btree (private_to) WHERE (private_to IS NOT NULL);


--
-- Name: contacts_organisation_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX contacts_organisation_id_idx ON app.contacts USING btree (organisation_id);


--
-- Name: contacts_private_to_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX contacts_private_to_idx ON app.contacts USING btree (private_to) WHERE (private_to IS NOT NULL);


--
-- Name: content_revisions_item_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX content_revisions_item_idx ON app.content_revisions USING btree (item_id, id DESC);


--
-- Name: identities_person_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX identities_person_id_idx ON app.identities USING btree (person_id);


--
-- Name: intake_records_person_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX intake_records_person_id_idx ON app.intake_records USING btree (person_id);


--
-- Name: intake_records_status_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX intake_records_status_idx ON app.intake_records USING btree (status) WHERE (status = ANY (ARRAY['review'::app.intake_status, 'conflict'::app.intake_status]));


--
-- Name: invitations_created_by_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX invitations_created_by_idx ON app.invitations USING btree (created_by);


--
-- Name: journal_entries_date_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX journal_entries_date_idx ON app.journal_entries USING btree (entry_date);


--
-- Name: journal_lines_account_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX journal_lines_account_idx ON app.journal_lines USING btree (account_id);


--
-- Name: journal_lines_entry_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX journal_lines_entry_idx ON app.journal_lines USING btree (entry_id);


--
-- Name: ledger_accounts_year_result_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE UNIQUE INDEX ledger_accounts_year_result_idx ON app.ledger_accounts USING btree (year_result) WHERE year_result;


--
-- Name: mailing_recipients_claimed_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX mailing_recipients_claimed_idx ON app.mailing_recipients USING btree (claimed_at) WHERE (claimed_at IS NOT NULL);


--
-- Name: mailing_recipients_identity_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX mailing_recipients_identity_idx ON app.mailing_recipients USING btree (identity_id);


--
-- Name: mailing_recipients_person_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX mailing_recipients_person_idx ON app.mailing_recipients USING btree (person_id);


--
-- Name: mailing_recipients_queue_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX mailing_recipients_queue_idx ON app.mailing_recipients USING btree (mailing_id, id) WHERE (status = 'queued'::app.mailing_recipient_status);


--
-- Name: mailings_created_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX mailings_created_idx ON app.mailings USING btree (created_at DESC, id DESC);


--
-- Name: message_templates_private_to_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX message_templates_private_to_idx ON app.message_templates USING btree (private_to) WHERE (private_to IS NOT NULL);


--
-- Name: organisation_notes_organisation_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX organisation_notes_organisation_id_idx ON app.organisation_notes USING btree (organisation_id, created_at DESC);


--
-- Name: organisation_notes_private_to_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX organisation_notes_private_to_idx ON app.organisation_notes USING btree (private_to) WHERE (private_to IS NOT NULL);


--
-- Name: organisations_private_to_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX organisations_private_to_idx ON app.organisations USING btree (private_to) WHERE (private_to IS NOT NULL);


--
-- Name: people_name_folded_trgm_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX people_name_folded_trgm_idx ON app.people USING gin (name_folded extensions.gin_trgm_ops);


--
-- Name: people_owner_id_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX people_owner_id_idx ON app.people USING btree (owner_id) WHERE (merged_into IS NULL);


--
-- Name: people_stage_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX people_stage_idx ON app.people USING btree (stage) WHERE (merged_into IS NULL);


--
-- Name: person_events_person_id_created_at_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX person_events_person_id_created_at_idx ON app.person_events USING btree (person_id, created_at DESC);


--
-- Name: receipts_entry_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX receipts_entry_idx ON app.receipts USING btree (entry_id);


--
-- Name: section_themes_name; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE UNIQUE INDEX section_themes_name ON app.section_themes USING btree (page_id, lower(name)) WHERE (NOT removed);


--
-- Name: site_notices_page_idx; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE INDEX site_notices_page_idx ON app.site_notices USING btree (page_id);


--
-- Name: site_texts_one; Type: INDEX; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE UNIQUE INDEX site_texts_one ON app.site_texts USING btree (language, published, md5(spanish));


--
-- Name: accounts_user_id_idx; Type: INDEX; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE INDEX accounts_user_id_idx ON auth.accounts USING btree (user_id);


--
-- Name: assistant_keys_user_id_idx; Type: INDEX; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE INDEX assistant_keys_user_id_idx ON auth.assistant_keys USING btree (user_id);


--
-- Name: passkeys_credential_id_idx; Type: INDEX; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE INDEX passkeys_credential_id_idx ON auth.passkeys USING btree (credential_id);


--
-- Name: passkeys_user_id_idx; Type: INDEX; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE INDEX passkeys_user_id_idx ON auth.passkeys USING btree (user_id);


--
-- Name: sessions_user_id_idx; Type: INDEX; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE INDEX sessions_user_id_idx ON auth.sessions USING btree (user_id);


--
-- Name: telegram_link_codes_session_id_idx; Type: INDEX; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE INDEX telegram_link_codes_session_id_idx ON auth.telegram_link_codes USING btree (session_id);


--
-- Name: telegram_link_codes_user_id_idx; Type: INDEX; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE INDEX telegram_link_codes_user_id_idx ON auth.telegram_link_codes USING btree (user_id);


--
-- Name: two_factors_secret_idx; Type: INDEX; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE INDEX two_factors_secret_idx ON auth.two_factors USING btree (secret);


--
-- Name: two_factors_user_id_idx; Type: INDEX; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE INDEX two_factors_user_id_idx ON auth.two_factors USING btree (user_id);


--
-- Name: verifications_identifier_idx; Type: INDEX; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE INDEX verifications_identifier_idx ON auth.verifications USING btree (identifier);


--
-- Name: staff activation; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER activation BEFORE INSERT OR UPDATE ON app.staff FOR EACH ROW EXECUTE FUNCTION private.staff_activation();


--
-- Name: people arrival; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER arrival BEFORE INSERT OR UPDATE OF arrived_on ON app.people FOR EACH ROW EXECUTE FUNCTION private.arrival_rules();


--
-- Name: person_events attempt_template; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER attempt_template BEFORE INSERT ON app.person_events FOR EACH ROW WHEN ((new.kind = 'contact_attempt'::app.event_kind)) EXECUTE FUNCTION private.attempt_template();


--
-- Name: arrival_channels audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.arrival_channels FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: bank_statement_lines audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.bank_statement_lines FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: bank_statements audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.bank_statements FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: budget_lines audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.budget_lines FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: campaign_targets audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.campaign_targets FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: campaign_templates audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.campaign_templates FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: campaigns audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.campaigns FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: census_links audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.census_links FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: census_options audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.census_options FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: community_presence audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.community_presence FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: consents audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.consents FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: contact_events audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.contact_events FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: contacts audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.contacts FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: content_images audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.content_images FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: content_items audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.content_items FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: content_publications audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.content_publications FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: content_revisions audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.content_revisions FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: counterparties audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.counterparties FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: exports audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.exports FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: fiscal_years audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.fiscal_years FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: identities audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.identities FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: imports audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.imports FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: intake_records audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.intake_records FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: invitations audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.invitations FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: journal_entries audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.journal_entries FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: journal_lines audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.journal_lines FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: ledger_accounts audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.ledger_accounts FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: mailing_recipients audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.mailing_recipients FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: mailings audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.mailings FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: message_templates audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.message_templates FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: organisation_notes audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.organisation_notes FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: organisations audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.organisations FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: people audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.people FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: person_events audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.person_events FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: person_options audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.person_options FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: person_sources audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.person_sources FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: projects audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.projects FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: receipts audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.receipts FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: redirects audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.redirects FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: section_themes audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.section_themes FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: settings audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.settings FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: site_feed_hidden_items audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.site_feed_hidden_items FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: site_feeds audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.site_feeds FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: site_home_publication audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.site_home_publication FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: site_home_revisions audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.site_home_revisions FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: site_languages audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.site_languages FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: site_navigation_publication audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.site_navigation_publication FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: site_navigation_revisions audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.site_navigation_revisions FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: site_notices audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.site_notices FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: site_texts audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.site_texts FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: staff audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.staff FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: staff_roles audit; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER audit AFTER INSERT OR DELETE OR UPDATE ON app.staff_roles FOR EACH ROW EXECUTE FUNCTION private.audit();


--
-- Name: journal_entries closed_year; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER closed_year BEFORE INSERT OR UPDATE ON app.journal_entries FOR EACH ROW EXECUTE FUNCTION private.closed_years_refuse();


--
-- Name: person_events contact_attempt; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER contact_attempt AFTER INSERT ON app.person_events FOR EACH ROW WHEN ((new.kind = 'contact_attempt'::app.event_kind)) EXECUTE FUNCTION private.contact_attempt_rules();


--
-- Name: contacts details; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER details BEFORE INSERT OR UPDATE OF emails, phones, websites, socials ON app.contacts FOR EACH ROW EXECUTE FUNCTION private.contact_details_rules();


--
-- Name: census_links erased; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER erased BEFORE INSERT ON app.census_links FOR EACH ROW EXECUTE FUNCTION private.refuse_anonymised_detail();


--
-- Name: community_presence erased; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER erased BEFORE INSERT OR UPDATE ON app.community_presence FOR EACH ROW EXECUTE FUNCTION private.refuse_anonymised_detail();


--
-- Name: consents erased; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER erased BEFORE INSERT ON app.consents FOR EACH ROW EXECUTE FUNCTION private.refuse_anonymised_detail();


--
-- Name: identities erased; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER erased BEFORE INSERT OR UPDATE ON app.identities FOR EACH ROW EXECUTE FUNCTION private.refuse_anonymised_detail();


--
-- Name: people erased; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER erased BEFORE UPDATE ON app.people FOR EACH ROW WHEN ((old.anonymised_at IS NOT NULL)) EXECUTE FUNCTION private.refuse_anonymised_person();


--
-- Name: person_options erased; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER erased BEFORE INSERT ON app.person_options FOR EACH ROW EXECUTE FUNCTION private.refuse_anonymised_detail();


--
-- Name: person_sources erased; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER erased BEFORE INSERT ON app.person_sources FOR EACH ROW EXECUTE FUNCTION private.refuse_anonymised_detail();


--
-- Name: audit_log forbid_mutation; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_mutation BEFORE DELETE OR UPDATE ON app.audit_log FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: consents forbid_mutation; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_mutation BEFORE DELETE OR UPDATE ON app.consents FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: contact_events forbid_mutation; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_mutation BEFORE DELETE OR UPDATE ON app.contact_events FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: content_revisions forbid_mutation; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_mutation BEFORE DELETE OR UPDATE ON app.content_revisions FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: organisation_notes forbid_mutation; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_mutation BEFORE DELETE OR UPDATE ON app.organisation_notes FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: person_events forbid_mutation; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_mutation BEFORE DELETE OR UPDATE ON app.person_events FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: site_home_revisions forbid_mutation; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_mutation BEFORE DELETE OR UPDATE ON app.site_home_revisions FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: site_navigation_revisions forbid_mutation; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_mutation BEFORE DELETE OR UPDATE ON app.site_navigation_revisions FOR EACH ROW EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: audit_log forbid_truncate; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.audit_log FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: consents forbid_truncate; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.consents FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: contact_events forbid_truncate; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.contact_events FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: content_revisions forbid_truncate; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.content_revisions FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: organisation_notes forbid_truncate; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.organisation_notes FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: person_events forbid_truncate; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.person_events FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: site_home_revisions forbid_truncate; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.site_home_revisions FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: site_navigation_revisions forbid_truncate; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER forbid_truncate BEFORE TRUNCATE ON app.site_navigation_revisions FOR EACH STATEMENT EXECUTE FUNCTION private.forbid_mutation();


--
-- Name: contact_events happened; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER happened BEFORE INSERT ON app.contact_events FOR EACH ROW WHEN ((new.happened_on IS NOT NULL)) EXECUTE FUNCTION private.happened_rules();


--
-- Name: organisation_notes happened; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER happened BEFORE INSERT ON app.organisation_notes FOR EACH ROW WHEN ((new.happened_on IS NOT NULL)) EXECUTE FUNCTION private.happened_rules();


--
-- Name: person_events happened; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER happened BEFORE INSERT ON app.person_events FOR EACH ROW WHEN ((new.happened_on IS NOT NULL)) EXECUTE FUNCTION private.happened_rules();


--
-- Name: content_publications images; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER images AFTER INSERT OR UPDATE ON app.content_publications FOR EACH ROW EXECUTE FUNCTION private.images_are_there();


--
-- Name: content_revisions images; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER images AFTER INSERT ON app.content_revisions FOR EACH ROW EXECUTE FUNCTION private.images_are_there();


--
-- Name: site_home_publication images; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER images AFTER INSERT OR UPDATE ON app.site_home_publication FOR EACH ROW EXECUTE FUNCTION private.images_are_there();


--
-- Name: site_home_revisions images; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER images AFTER INSERT ON app.site_home_revisions FOR EACH ROW EXECUTE FUNCTION private.images_are_there();


--
-- Name: staff keep_an_admin; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER keep_an_admin AFTER UPDATE OF active ON app.staff FOR EACH ROW WHEN ((old.active AND (NOT new.active))) EXECUTE FUNCTION private.keep_an_admin();


--
-- Name: staff_roles keep_an_admin; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER keep_an_admin AFTER DELETE ON app.staff_roles FOR EACH ROW WHEN ((old.role = 'admin'::app.staff_role)) EXECUTE FUNCTION private.keep_an_admin();


--
-- Name: content_items moved; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER moved AFTER UPDATE OF path ON app.content_items FOR EACH ROW WHEN ((old.path IS DISTINCT FROM new.path)) EXECUTE FUNCTION private.content_moved();


--
-- Name: staff own_display_name; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER own_display_name BEFORE UPDATE OF display_name ON app.staff FOR EACH ROW EXECUTE FUNCTION private.own_display_name();


--
-- Name: section_themes page; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER page AFTER INSERT ON app.section_themes FOR EACH ROW EXECUTE FUNCTION private.section_theme_page();


--
-- Name: staff person_is_live; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER person_is_live BEFORE INSERT OR UPDATE OF person_id ON app.staff FOR EACH ROW EXECUTE FUNCTION private.staff_person_is_live();


--
-- Name: contact_events privacy; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER privacy BEFORE INSERT ON app.contact_events FOR EACH ROW EXECUTE FUNCTION private.inherit_privacy();


--
-- Name: organisation_notes privacy; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER privacy BEFORE INSERT ON app.organisation_notes FOR EACH ROW EXECUTE FUNCTION private.inherit_privacy();


--
-- Name: contacts private_rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER private_rules AFTER INSERT OR UPDATE OF private_to, organisation_id ON app.contacts FOR EACH ROW EXECUTE FUNCTION private.private_rules();


--
-- Name: organisations private_rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER private_rules AFTER INSERT OR UPDATE OF private_to ON app.organisations FOR EACH ROW EXECUTE FUNCTION private.private_rules();


--
-- Name: staff revokes_assistant_keys; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER revokes_assistant_keys AFTER UPDATE OF active ON app.staff FOR EACH ROW WHEN ((old.active AND (NOT new.active))) EXECUTE FUNCTION private.revoke_assistant_keys();


--
-- Name: staff_roles revokes_assistant_keys; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER revokes_assistant_keys AFTER DELETE OR UPDATE ON app.staff_roles FOR EACH ROW WHEN ((old.role = ANY (ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]))) EXECUTE FUNCTION private.revoke_assistant_keys();


--
-- Name: bank_statement_lines rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT OR DELETE OR UPDATE ON app.bank_statement_lines FOR EACH ROW EXECUTE FUNCTION private.bank_line_rules();


--
-- Name: bank_statements rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules AFTER INSERT ON app.bank_statements FOR EACH ROW EXECUTE FUNCTION private.bank_statement_rules();


--
-- Name: budget_lines rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT OR DELETE OR UPDATE ON app.budget_lines FOR EACH ROW EXECUTE FUNCTION private.budget_line_rules();


--
-- Name: campaign_targets rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT OR UPDATE ON app.campaign_targets FOR EACH ROW EXECUTE FUNCTION private.target_rules();


--
-- Name: content_items rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT ON app.content_items FOR EACH ROW EXECUTE FUNCTION private.content_item_rules();


--
-- Name: content_publications rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT OR UPDATE ON app.content_publications FOR EACH ROW EXECUTE FUNCTION private.content_publication_rules();


--
-- Name: content_revisions rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT ON app.content_revisions FOR EACH ROW EXECUTE FUNCTION private.content_revision_rules();


--
-- Name: fiscal_years rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT OR UPDATE ON app.fiscal_years FOR EACH ROW EXECUTE FUNCTION private.fiscal_year_rules();


--
-- Name: journal_entries rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT OR DELETE OR UPDATE ON app.journal_entries FOR EACH ROW EXECUTE FUNCTION private.journal_entry_rules();


--
-- Name: journal_lines rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules AFTER INSERT OR DELETE OR UPDATE ON app.journal_lines FOR EACH ROW EXECUTE FUNCTION private.journal_line_rules();


--
-- Name: ledger_accounts rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT ON app.ledger_accounts FOR EACH ROW EXECUTE FUNCTION private.ledger_account_rules();


--
-- Name: mailings rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE UPDATE ON app.mailings FOR EACH ROW EXECUTE FUNCTION private.mailing_rules();


--
-- Name: people rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE UPDATE ON app.people FOR EACH ROW EXECUTE FUNCTION private.person_rules();


--
-- Name: receipts rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT OR DELETE ON app.receipts FOR EACH ROW EXECUTE FUNCTION private.receipt_rules();


--
-- Name: redirects rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules AFTER INSERT OR UPDATE ON app.redirects FOR EACH ROW EXECUTE FUNCTION private.redirect_rules();


--
-- Name: section_themes rules; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT OR UPDATE ON app.section_themes FOR EACH ROW EXECUTE FUNCTION private.section_theme_rules();


--
-- Name: census_links sent; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER sent BEFORE UPDATE ON app.census_links FOR EACH ROW EXECUTE FUNCTION private.census_link_sent();


--
-- Name: contacts share_history; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER share_history AFTER UPDATE OF private_to ON app.contacts FOR EACH ROW WHEN (((old.private_to IS NOT NULL) AND (new.private_to IS NULL))) EXECUTE FUNCTION private.share_history();


--
-- Name: organisations share_history; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER share_history AFTER UPDATE OF private_to ON app.organisations FOR EACH ROW WHEN (((old.private_to IS NOT NULL) AND (new.private_to IS NULL))) EXECUTE FUNCTION private.share_history();


--
-- Name: campaign_targets shared; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER shared AFTER INSERT ON app.campaign_targets FOR EACH ROW EXECUTE FUNCTION private.target_shared();


--
-- Name: arrival_channels stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.arrival_channels FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: audit_log stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.audit_log FOR EACH ROW EXECUTE FUNCTION private.stamp('actor_id');


--
-- Name: bank_statement_lines stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.bank_statement_lines FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: bank_statements stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.bank_statements FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: budget_lines stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.budget_lines FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: campaign_targets stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.campaign_targets FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: campaign_templates stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.campaign_templates FOR EACH ROW EXECUTE FUNCTION private.stamp('updated_by', 'updated_at');


--
-- Name: campaigns stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.campaigns FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: census_links stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.census_links FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: census_options stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.census_options FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: community_presence stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.community_presence FOR EACH ROW EXECUTE FUNCTION private.stamp('created_at');


--
-- Name: consents stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.consents FOR EACH ROW EXECUTE FUNCTION private.stamp('created_at');


--
-- Name: contact_events stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.contact_events FOR EACH ROW EXECUTE FUNCTION private.stamp('actor_id', 'created_at');


--
-- Name: contacts stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.contacts FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: content_images stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.content_images FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: content_items stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.content_items FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: content_publications stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.content_publications FOR EACH ROW EXECUTE FUNCTION private.stamp('updated_by', 'updated_at');


--
-- Name: content_revisions stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.content_revisions FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: counterparties stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.counterparties FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: exports stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.exports FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: fiscal_years stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.fiscal_years FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: identities stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.identities FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: intake_records stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.intake_records FOR EACH ROW EXECUTE FUNCTION private.stamp('created_at');


--
-- Name: invitations stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.invitations FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: journal_entries stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.journal_entries FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: journal_lines stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.journal_lines FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: ledger_accounts stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.ledger_accounts FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: mailing_recipients stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.mailing_recipients FOR EACH ROW EXECUTE FUNCTION private.stamp('created_at');


--
-- Name: mailings stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.mailings FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: message_templates stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.message_templates FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: organisation_notes stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.organisation_notes FOR EACH ROW EXECUTE FUNCTION private.stamp('actor_id', 'created_at');


--
-- Name: organisations stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.organisations FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: people stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.people FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: person_events stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.person_events FOR EACH ROW EXECUTE FUNCTION private.stamp('actor_id', 'created_at');


--
-- Name: person_options stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.person_options FOR EACH ROW EXECUTE FUNCTION private.stamp('created_at');


--
-- Name: projects stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.projects FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: receipts stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.receipts FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: redirects stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.redirects FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: section_themes stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.section_themes FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: settings stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.settings FOR EACH ROW EXECUTE FUNCTION private.stamp('updated_by', 'updated_at');


--
-- Name: site_feed_hidden_items stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.site_feed_hidden_items FOR EACH ROW EXECUTE FUNCTION private.stamp('hidden_by', 'hidden_at');


--
-- Name: site_feeds stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_feeds FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: site_home_publication stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_home_publication FOR EACH ROW EXECUTE FUNCTION private.stamp('updated_by', 'updated_at');


--
-- Name: site_home_revisions stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.site_home_revisions FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: site_languages stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_languages FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: site_navigation_publication stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_navigation_publication FOR EACH ROW EXECUTE FUNCTION private.stamp('updated_by', 'updated_at');


--
-- Name: site_navigation_revisions stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT ON app.site_navigation_revisions FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: site_notices stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_notices FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: site_texts stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.site_texts FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at', 'updated_by', 'updated_at');


--
-- Name: staff stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.staff FOR EACH ROW EXECUTE FUNCTION private.stamp('created_at');


--
-- Name: staff_roles stamp; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp BEFORE INSERT OR UPDATE ON app.staff_roles FOR EACH ROW EXECUTE FUNCTION private.stamp('created_by', 'created_at');


--
-- Name: contact_events stamp_channel; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp_channel BEFORE INSERT ON app.contact_events FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();


--
-- Name: content_images stamp_channel; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp_channel BEFORE INSERT ON app.content_images FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();


--
-- Name: content_revisions stamp_channel; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp_channel BEFORE INSERT ON app.content_revisions FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();


--
-- Name: organisation_notes stamp_channel; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp_channel BEFORE INSERT ON app.organisation_notes FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();


--
-- Name: person_events stamp_channel; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp_channel BEFORE INSERT ON app.person_events FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();


--
-- Name: site_home_revisions stamp_channel; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp_channel BEFORE INSERT ON app.site_home_revisions FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();


--
-- Name: site_navigation_revisions stamp_channel; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER stamp_channel BEFORE INSERT ON app.site_navigation_revisions FOR EACH ROW EXECUTE FUNCTION private.stamp_channel();


--
-- Name: census_links template; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER template BEFORE INSERT ON app.census_links FOR EACH ROW EXECUTE FUNCTION private.census_link_template();


--
-- Name: content_publications theme; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER theme BEFORE INSERT OR UPDATE ON app.content_publications FOR EACH ROW EXECUTE FUNCTION private.content_publication_theme();


--
-- Name: content_revisions theme; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER theme BEFORE INSERT ON app.content_revisions FOR EACH ROW EXECUTE FUNCTION private.content_revision_theme();


--
-- Name: campaign_targets timeline; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER timeline AFTER UPDATE ON app.campaign_targets FOR EACH ROW EXECUTE FUNCTION private.target_timeline();


--
-- Name: community_presence timeline; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER timeline AFTER INSERT OR UPDATE OF left_on ON app.community_presence FOR EACH ROW EXECUTE FUNCTION private.presence_timeline();


--
-- Name: contacts timeline; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER timeline AFTER INSERT OR UPDATE ON app.contacts FOR EACH ROW EXECUTE FUNCTION private.contact_timeline();


--
-- Name: people timeline; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER timeline AFTER INSERT OR UPDATE ON app.people FOR EACH ROW EXECUTE FUNCTION private.person_timeline();


--
-- Name: invitations transition; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER transition BEFORE UPDATE ON app.invitations FOR EACH ROW EXECUTE FUNCTION private.invitation_transition();


--
-- Name: content_revisions translation; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER translation BEFORE INSERT ON app.content_revisions FOR EACH ROW EXECUTE FUNCTION private.content_revision_translation();


--
-- Name: staff unlinks_telegram; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER unlinks_telegram AFTER UPDATE OF active ON app.staff FOR EACH ROW WHEN ((old.active AND (NOT new.active))) EXECUTE FUNCTION private.unlink_telegram();


--
-- Name: staff_roles unlinks_telegram; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER unlinks_telegram AFTER DELETE OR UPDATE ON app.staff_roles FOR EACH ROW WHEN ((old.role = 'onboarding'::app.staff_role)) EXECUTE FUNCTION private.unlink_telegram();


--
-- Name: content_images unused; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER unused BEFORE DELETE ON app.content_images FOR EACH ROW EXECUTE FUNCTION private.image_is_unused();


--
-- Name: campaign_templates version; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER version BEFORE UPDATE ON app.campaign_templates FOR EACH ROW EXECUTE FUNCTION private.template_version();


--
-- Name: message_templates version; Type: TRIGGER; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER version BEFORE UPDATE ON app.message_templates FOR EACH ROW EXECUTE FUNCTION private.message_template_version();


--
-- Name: sessions aal2_needs_second_factor; Type: TRIGGER; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER aal2_needs_second_factor BEFORE INSERT OR UPDATE OF aal ON auth.sessions FOR EACH ROW WHEN ((new.aal = 2)) EXECUTE FUNCTION private.session_needs_second_factor();


--
-- Name: telegram_link_codes needs_onboarding; Type: TRIGGER; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER needs_onboarding BEFORE INSERT ON auth.telegram_link_codes FOR EACH ROW EXECUTE FUNCTION private.telegram_needs_onboarding();


--
-- Name: telegram_links needs_onboarding; Type: TRIGGER; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER needs_onboarding BEFORE INSERT ON auth.telegram_links FOR EACH ROW EXECUTE FUNCTION private.telegram_needs_onboarding();


--
-- Name: telegram_links needs_second_factor; Type: TRIGGER; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER needs_second_factor BEFORE INSERT ON auth.telegram_links FOR EACH ROW EXECUTE FUNCTION private.link_needs_second_factor();


--
-- Name: telegram_link_codes needs_session; Type: TRIGGER; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER needs_session BEFORE INSERT ON auth.telegram_link_codes FOR EACH ROW EXECUTE FUNCTION private.link_code_needs_session();


--
-- Name: passkeys passkey_needs_second_factor; Type: TRIGGER; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER passkey_needs_second_factor BEFORE INSERT OR UPDATE OF user_id ON auth.passkeys FOR EACH ROW EXECUTE FUNCTION private.passkey_needs_second_factor();


--
-- Name: assistant_keys rules; Type: TRIGGER; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER rules BEFORE INSERT ON auth.assistant_keys FOR EACH ROW EXECUTE FUNCTION private.assistant_key_rules();


--
-- Name: sessions session_within_a_week; Type: TRIGGER; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER session_within_a_week BEFORE INSERT OR UPDATE OF expires_at, created_at ON auth.sessions FOR EACH ROW EXECUTE FUNCTION private.session_within_a_week();


--
-- Name: session_step_ups step_up_needs_aal2; Type: TRIGGER; Schema: auth; Owner: pauseai_backoffice_owner
--

CREATE TRIGGER step_up_needs_aal2 BEFORE INSERT OR UPDATE ON auth.session_step_ups FOR EACH ROW EXECUTE FUNCTION private.step_up_needs_aal2();


--
-- Name: bank_statement_lines bank_statement_lines_entry_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.bank_statement_lines
    ADD CONSTRAINT bank_statement_lines_entry_id_fkey FOREIGN KEY (entry_id) REFERENCES app.journal_entries(id);


--
-- Name: bank_statement_lines bank_statement_lines_statement_id_account_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.bank_statement_lines
    ADD CONSTRAINT bank_statement_lines_statement_id_account_id_fkey FOREIGN KEY (statement_id, account_id) REFERENCES app.bank_statements(id, account_id) ON DELETE CASCADE;


--
-- Name: bank_statements bank_statements_account_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.bank_statements
    ADD CONSTRAINT bank_statements_account_id_fkey FOREIGN KEY (account_id) REFERENCES app.ledger_accounts(id);


--
-- Name: budget_lines budget_lines_account_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.budget_lines
    ADD CONSTRAINT budget_lines_account_id_fkey FOREIGN KEY (account_id) REFERENCES app.ledger_accounts(id);


--
-- Name: budget_lines budget_lines_fiscal_year_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.budget_lines
    ADD CONSTRAINT budget_lines_fiscal_year_fkey FOREIGN KEY (fiscal_year) REFERENCES app.fiscal_years(year);


--
-- Name: campaign_targets campaign_targets_campaign_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaign_targets
    ADD CONSTRAINT campaign_targets_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES app.campaigns(id);


--
-- Name: campaign_targets campaign_targets_contact_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaign_targets
    ADD CONSTRAINT campaign_targets_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES app.contacts(id);


--
-- Name: campaign_targets campaign_targets_owner_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaign_targets
    ADD CONSTRAINT campaign_targets_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES app.staff(user_id);


--
-- Name: campaign_templates campaign_templates_campaign_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaign_templates
    ADD CONSTRAINT campaign_templates_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES app.campaigns(id);


--
-- Name: campaigns campaigns_owner_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.campaigns
    ADD CONSTRAINT campaigns_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES app.staff(user_id);


--
-- Name: census_links census_links_person_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.census_links
    ADD CONSTRAINT census_links_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: census_links census_links_template_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.census_links
    ADD CONSTRAINT census_links_template_id_fkey FOREIGN KEY (template_id) REFERENCES app.message_templates(id);


--
-- Name: community_presence community_presence_joined_reported_by_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.community_presence
    ADD CONSTRAINT community_presence_joined_reported_by_fkey FOREIGN KEY (joined_reported_by) REFERENCES app.staff(user_id);


--
-- Name: community_presence community_presence_left_reported_by_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.community_presence
    ADD CONSTRAINT community_presence_left_reported_by_fkey FOREIGN KEY (left_reported_by) REFERENCES app.staff(user_id);


--
-- Name: community_presence community_presence_person_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.community_presence
    ADD CONSTRAINT community_presence_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: consents consents_person_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.consents
    ADD CONSTRAINT consents_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: contact_events contact_events_campaign_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.contact_events
    ADD CONSTRAINT contact_events_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES app.campaigns(id);


--
-- Name: contact_events contact_events_contact_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.contact_events
    ADD CONSTRAINT contact_events_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES app.contacts(id);


--
-- Name: contact_events contact_events_private_to_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.contact_events
    ADD CONSTRAINT contact_events_private_to_fkey FOREIGN KEY (private_to) REFERENCES app.staff(user_id);


--
-- Name: contacts contacts_organisation_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.contacts
    ADD CONSTRAINT contacts_organisation_id_fkey FOREIGN KEY (organisation_id) REFERENCES app.organisations(id);


--
-- Name: contacts contacts_owner_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.contacts
    ADD CONSTRAINT contacts_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES app.staff(user_id);


--
-- Name: contacts contacts_private_to_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.contacts
    ADD CONSTRAINT contacts_private_to_fkey FOREIGN KEY (private_to) REFERENCES app.staff(user_id);


--
-- Name: content_items content_items_translation_of_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_items
    ADD CONSTRAINT content_items_translation_of_fkey FOREIGN KEY (translation_of) REFERENCES app.content_items(id);


--
-- Name: content_publications content_publications_item_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_publications
    ADD CONSTRAINT content_publications_item_id_fkey FOREIGN KEY (item_id) REFERENCES app.content_items(id);


--
-- Name: content_publications content_publications_item_id_published_revision_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_publications
    ADD CONSTRAINT content_publications_item_id_published_revision_id_fkey FOREIGN KEY (item_id, published_revision_id) REFERENCES app.content_revisions(item_id, id);


--
-- Name: content_publications content_publications_item_id_scheduled_revision_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_publications
    ADD CONSTRAINT content_publications_item_id_scheduled_revision_id_fkey FOREIGN KEY (item_id, scheduled_revision_id) REFERENCES app.content_revisions(item_id, id);


--
-- Name: content_revisions content_revisions_item_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_revisions
    ADD CONSTRAINT content_revisions_item_id_fkey FOREIGN KEY (item_id) REFERENCES app.content_items(id);


--
-- Name: content_revisions content_revisions_theme_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_revisions
    ADD CONSTRAINT content_revisions_theme_id_fkey FOREIGN KEY (theme_id) REFERENCES app.section_themes(id);


--
-- Name: content_revisions content_revisions_translated_from_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.content_revisions
    ADD CONSTRAINT content_revisions_translated_from_fkey FOREIGN KEY (translated_from) REFERENCES app.content_revisions(id);


--
-- Name: identities identities_person_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.identities
    ADD CONSTRAINT identities_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: imports imports_started_by_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.imports
    ADD CONSTRAINT imports_started_by_fkey FOREIGN KEY (started_by) REFERENCES app.staff(user_id);


--
-- Name: intake_records intake_records_import_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.intake_records
    ADD CONSTRAINT intake_records_import_id_fkey FOREIGN KEY (import_id) REFERENCES app.imports(id);


--
-- Name: intake_records intake_records_person_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.intake_records
    ADD CONSTRAINT intake_records_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: intake_records intake_records_reported_by_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.intake_records
    ADD CONSTRAINT intake_records_reported_by_fkey FOREIGN KEY (reported_by) REFERENCES app.staff(user_id);


--
-- Name: invitations invitations_accepted_by_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.invitations
    ADD CONSTRAINT invitations_accepted_by_fkey FOREIGN KEY (accepted_by) REFERENCES app.staff(user_id);


--
-- Name: invitations invitations_created_by_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.invitations
    ADD CONSTRAINT invitations_created_by_fkey FOREIGN KEY (created_by) REFERENCES app.staff(user_id);


--
-- Name: journal_entries journal_entries_counterparty_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_entries
    ADD CONSTRAINT journal_entries_counterparty_id_fkey FOREIGN KEY (counterparty_id) REFERENCES app.counterparties(id);


--
-- Name: journal_entries journal_entries_fiscal_year_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_entries
    ADD CONSTRAINT journal_entries_fiscal_year_fkey FOREIGN KEY (fiscal_year) REFERENCES app.fiscal_years(year);


--
-- Name: journal_entries journal_entries_project_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_entries
    ADD CONSTRAINT journal_entries_project_id_fkey FOREIGN KEY (project_id) REFERENCES app.projects(id);


--
-- Name: journal_entries journal_entries_reverses_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_entries
    ADD CONSTRAINT journal_entries_reverses_fkey FOREIGN KEY (reverses) REFERENCES app.journal_entries(id);


--
-- Name: journal_lines journal_lines_account_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_lines
    ADD CONSTRAINT journal_lines_account_id_fkey FOREIGN KEY (account_id) REFERENCES app.ledger_accounts(id);


--
-- Name: journal_lines journal_lines_entry_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_lines
    ADD CONSTRAINT journal_lines_entry_id_fkey FOREIGN KEY (entry_id) REFERENCES app.journal_entries(id) ON DELETE CASCADE;


--
-- Name: journal_lines journal_lines_project_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.journal_lines
    ADD CONSTRAINT journal_lines_project_id_fkey FOREIGN KEY (project_id) REFERENCES app.projects(id);


--
-- Name: ledger_accounts ledger_accounts_parent_code_kind_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.ledger_accounts
    ADD CONSTRAINT ledger_accounts_parent_code_kind_fkey FOREIGN KEY (parent_code, kind) REFERENCES app.ledger_accounts(code, kind);


--
-- Name: mailing_recipients mailing_recipients_identity_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.mailing_recipients
    ADD CONSTRAINT mailing_recipients_identity_id_fkey FOREIGN KEY (identity_id) REFERENCES app.identities(id) ON DELETE SET NULL;


--
-- Name: mailing_recipients mailing_recipients_mailing_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.mailing_recipients
    ADD CONSTRAINT mailing_recipients_mailing_id_fkey FOREIGN KEY (mailing_id) REFERENCES app.mailings(id);


--
-- Name: mailing_recipients mailing_recipients_person_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.mailing_recipients
    ADD CONSTRAINT mailing_recipients_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: message_templates message_templates_private_to_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.message_templates
    ADD CONSTRAINT message_templates_private_to_fkey FOREIGN KEY (private_to) REFERENCES app.staff(user_id);


--
-- Name: organisation_notes organisation_notes_organisation_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.organisation_notes
    ADD CONSTRAINT organisation_notes_organisation_id_fkey FOREIGN KEY (organisation_id) REFERENCES app.organisations(id);


--
-- Name: organisation_notes organisation_notes_private_to_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.organisation_notes
    ADD CONSTRAINT organisation_notes_private_to_fkey FOREIGN KEY (private_to) REFERENCES app.staff(user_id);


--
-- Name: organisations organisations_private_to_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.organisations
    ADD CONSTRAINT organisations_private_to_fkey FOREIGN KEY (private_to) REFERENCES app.staff(user_id);


--
-- Name: people people_arrival_channel_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.people
    ADD CONSTRAINT people_arrival_channel_id_fkey FOREIGN KEY (arrival_channel_id) REFERENCES app.arrival_channels(id);


--
-- Name: people people_merged_into_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.people
    ADD CONSTRAINT people_merged_into_fkey FOREIGN KEY (merged_into) REFERENCES app.people(id);


--
-- Name: people people_owner_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.people
    ADD CONSTRAINT people_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES app.staff(user_id);


--
-- Name: person_events person_events_person_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.person_events
    ADD CONSTRAINT person_events_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: person_options person_options_option_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.person_options
    ADD CONSTRAINT person_options_option_id_fkey FOREIGN KEY (option_id) REFERENCES app.census_options(id);


--
-- Name: person_options person_options_person_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.person_options
    ADD CONSTRAINT person_options_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: person_sources person_sources_person_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.person_sources
    ADD CONSTRAINT person_sources_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: person_sources person_sources_reported_by_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.person_sources
    ADD CONSTRAINT person_sources_reported_by_fkey FOREIGN KEY (reported_by) REFERENCES app.staff(user_id);


--
-- Name: projects projects_funder_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.projects
    ADD CONSTRAINT projects_funder_id_fkey FOREIGN KEY (funder_id) REFERENCES app.counterparties(id);


--
-- Name: receipts receipts_entry_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.receipts
    ADD CONSTRAINT receipts_entry_id_fkey FOREIGN KEY (entry_id) REFERENCES app.journal_entries(id);


--
-- Name: section_themes section_themes_page_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.section_themes
    ADD CONSTRAINT section_themes_page_id_fkey FOREIGN KEY (page_id) REFERENCES app.content_items(id);


--
-- Name: site_feed_hidden_items site_feed_hidden_items_feed_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_feed_hidden_items
    ADD CONSTRAINT site_feed_hidden_items_feed_id_fkey FOREIGN KEY (feed_id) REFERENCES app.site_feeds(id);


--
-- Name: site_feed_items site_feed_items_feed_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_feed_items
    ADD CONSTRAINT site_feed_items_feed_id_fkey FOREIGN KEY (feed_id) REFERENCES app.site_feeds(id);


--
-- Name: site_feed_reads site_feed_reads_feed_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_feed_reads
    ADD CONSTRAINT site_feed_reads_feed_id_fkey FOREIGN KEY (feed_id) REFERENCES app.site_feeds(id);


--
-- Name: site_home_publication site_home_publication_revision_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_home_publication
    ADD CONSTRAINT site_home_publication_revision_id_fkey FOREIGN KEY (revision_id) REFERENCES app.site_home_revisions(id);


--
-- Name: site_navigation_publication site_navigation_publication_revision_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_navigation_publication
    ADD CONSTRAINT site_navigation_publication_revision_id_fkey FOREIGN KEY (revision_id) REFERENCES app.site_navigation_revisions(id);


--
-- Name: site_notices site_notices_page_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_notices
    ADD CONSTRAINT site_notices_page_id_fkey FOREIGN KEY (page_id) REFERENCES app.content_items(id);


--
-- Name: site_texts site_texts_language_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.site_texts
    ADD CONSTRAINT site_texts_language_fkey FOREIGN KEY (language) REFERENCES app.site_languages(language);


--
-- Name: staff staff_invited_by_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.staff
    ADD CONSTRAINT staff_invited_by_fkey FOREIGN KEY (invited_by) REFERENCES app.staff(user_id);


--
-- Name: staff staff_person_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.staff
    ADD CONSTRAINT staff_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: staff_roles staff_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.staff_roles
    ADD CONSTRAINT staff_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES app.staff(user_id);


--
-- Name: staff staff_user_id_fkey; Type: FK CONSTRAINT; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY app.staff
    ADD CONSTRAINT staff_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);


--
-- Name: accounts accounts_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.accounts
    ADD CONSTRAINT accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: assistant_keys assistant_keys_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.assistant_keys
    ADD CONSTRAINT assistant_keys_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: passkeys passkeys_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.passkeys
    ADD CONSTRAINT passkeys_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: session_step_ups session_step_ups_session_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.session_step_ups
    ADD CONSTRAINT session_step_ups_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;


--
-- Name: sessions sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: telegram_link_codes telegram_link_codes_session_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.telegram_link_codes
    ADD CONSTRAINT telegram_link_codes_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;


--
-- Name: telegram_link_codes telegram_link_codes_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.telegram_link_codes
    ADD CONSTRAINT telegram_link_codes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: telegram_links telegram_links_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.telegram_links
    ADD CONSTRAINT telegram_links_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: two_factors two_factors_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY auth.two_factors
    ADD CONSTRAINT two_factors_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: telegram_posts telegram_posts_person_id_fkey; Type: FK CONSTRAINT; Schema: private; Owner: pauseai_backoffice_owner
--

ALTER TABLE ONLY private.telegram_posts
    ADD CONSTRAINT telegram_posts_person_id_fkey FOREIGN KEY (person_id) REFERENCES app.people(id);


--
-- Name: invitations admin_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_delete ON app.invitations FOR DELETE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can) AND ((accepted_at IS NOT NULL) OR (revoked_at IS NOT NULL) OR (expires_at <= now()))));


--
-- Name: staff_roles admin_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_delete ON app.staff_roles FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: mailings admin_delete_draft; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_delete_draft ON app.mailings FOR DELETE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can) AND (status = 'draft'::app.mailing_status)));


--
-- Name: arrival_channels admin_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_insert ON app.arrival_channels FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: census_options admin_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_insert ON app.census_options FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: exports admin_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_insert ON app.exports FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: invitations admin_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_insert ON app.invitations FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: mailings admin_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_insert ON app.mailings FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: staff_roles admin_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_insert ON app.staff_roles FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: audit_log admin_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_read ON app.audit_log FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: exports admin_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_read ON app.exports FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: invitations admin_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_read ON app.invitations FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: mailing_recipients admin_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_read ON app.mailing_recipients FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: mailings admin_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_read ON app.mailings FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: invitations admin_revoke; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_revoke ON app.invitations FOR UPDATE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can) AND (accepted_at IS NULL) AND (revoked_at IS NULL))) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: arrival_channels admin_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_update ON app.arrival_channels FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: census_options admin_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_update ON app.census_options FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: mailings admin_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_update ON app.mailings FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: settings admin_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_update ON app.settings FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: staff admin_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY admin_update ON app.staff FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can));


--
-- Name: arrival_channels; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.arrival_channels ENABLE ROW LEVEL SECURITY;

--
-- Name: content_images assistant_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_insert ON app.content_images FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: content_items assistant_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_insert ON app.content_items FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: content_revisions assistant_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_insert ON app.content_revisions FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can) AND (byline IS NULL) AND (EXISTS ( SELECT 1
   FROM app.content_items i
  WHERE (i.id = content_revisions.item_id)))));


--
-- Name: site_home_revisions assistant_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_insert ON app.site_home_revisions FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: site_navigation_revisions assistant_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_insert ON app.site_navigation_revisions FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: site_texts assistant_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_insert ON app.site_texts FOR INSERT TO pauseai_backoffice_app WITH CHECK (((NOT published) AND ( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can)));


--
-- Name: content_images assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.content_images FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: content_items assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.content_items FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: content_publications assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.content_publications FOR SELECT TO pauseai_backoffice_app USING ((( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can) AND (EXISTS ( SELECT 1
   FROM app.content_items i
  WHERE (i.id = content_publications.item_id)))));


--
-- Name: content_revisions assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.content_revisions FOR SELECT TO pauseai_backoffice_app USING ((( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can) AND (EXISTS ( SELECT 1
   FROM app.content_items i
  WHERE (i.id = content_revisions.item_id)))));


--
-- Name: redirects assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.redirects FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: section_themes assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.section_themes FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: site_home_publication assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.site_home_publication FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: site_home_revisions assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.site_home_revisions FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: site_navigation_publication assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.site_navigation_publication FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: site_navigation_revisions assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.site_navigation_revisions FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: site_texts assistant_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_read ON app.site_texts FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can));


--
-- Name: site_texts assistant_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY assistant_update ON app.site_texts FOR UPDATE TO pauseai_backoffice_app USING (((NOT published) AND ( SELECT private.assistant_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS assistant_can)));


--
-- Name: audit_log; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.audit_log ENABLE ROW LEVEL SECURITY;

--
-- Name: bank_statement_lines; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.bank_statement_lines ENABLE ROW LEVEL SECURITY;

--
-- Name: bank_statements; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.bank_statements ENABLE ROW LEVEL SECURITY;

--
-- Name: bank_statement_lines books_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY books_read ON app.bank_statement_lines FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: bank_statements books_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY books_read ON app.bank_statements FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: budget_lines books_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY books_read ON app.budget_lines FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: counterparties books_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY books_read ON app.counterparties FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: fiscal_years books_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY books_read ON app.fiscal_years FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: journal_entries books_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY books_read ON app.journal_entries FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: journal_lines books_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY books_read ON app.journal_lines FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: ledger_accounts books_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY books_read ON app.ledger_accounts FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: projects books_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY books_read ON app.projects FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: receipts books_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY books_read ON app.receipts FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: budget_lines; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.budget_lines ENABLE ROW LEVEL SECURITY;

--
-- Name: campaign_targets; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.campaign_targets ENABLE ROW LEVEL SECURITY;

--
-- Name: campaign_templates; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.campaign_templates ENABLE ROW LEVEL SECURITY;

--
-- Name: campaigns; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.campaigns ENABLE ROW LEVEL SECURITY;

--
-- Name: census_links; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.census_links ENABLE ROW LEVEL SECURITY;

--
-- Name: census_options; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.census_options ENABLE ROW LEVEL SECURITY;

--
-- Name: community_presence; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.community_presence ENABLE ROW LEVEL SECURITY;

--
-- Name: consents; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.consents ENABLE ROW LEVEL SECURITY;

--
-- Name: contact_events; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.contact_events ENABLE ROW LEVEL SECURITY;

--
-- Name: contacts; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.contacts ENABLE ROW LEVEL SECURITY;

--
-- Name: content_images content_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_delete ON app.content_images FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_images; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.content_images ENABLE ROW LEVEL SECURITY;

--
-- Name: content_images content_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_insert ON app.content_images FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_items content_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_insert ON app.content_items FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_revisions content_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_insert ON app.content_revisions FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: section_themes content_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_insert ON app.section_themes FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_home_revisions content_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_insert ON app.site_home_revisions FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_navigation_revisions content_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_insert ON app.site_navigation_revisions FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_items; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.content_items ENABLE ROW LEVEL SECURITY;

--
-- Name: content_publications; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.content_publications ENABLE ROW LEVEL SECURITY;

--
-- Name: content_images content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.content_images FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_items content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.content_items FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_publications content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.content_publications FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_revisions content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.content_revisions FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: outside_links content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.outside_links FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: redirects content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.redirects FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: section_themes content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.section_themes FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_feed_hidden_items content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.site_feed_hidden_items FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_feed_items content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.site_feed_items FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_feed_reads content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.site_feed_reads FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_feeds content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.site_feeds FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_home_publication content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.site_home_publication FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_home_revisions content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.site_home_revisions FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_navigation_publication content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.site_navigation_publication FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_navigation_revisions content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.site_navigation_revisions FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_notices content_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_read ON app.site_notices FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_revisions; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.content_revisions ENABLE ROW LEVEL SECURITY;

--
-- Name: content_images content_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY content_update ON app.content_images FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: counterparties; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.counterparties ENABLE ROW LEVEL SECURITY;

--
-- Name: exports; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.exports ENABLE ROW LEVEL SECURITY;

--
-- Name: fiscal_years; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.fiscal_years ENABLE ROW LEVEL SECURITY;

--
-- Name: identities; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.identities ENABLE ROW LEVEL SECURITY;

--
-- Name: imports; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.imports ENABLE ROW LEVEL SECURITY;

--
-- Name: intake_records; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.intake_records ENABLE ROW LEVEL SECURITY;

--
-- Name: invitations; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.invitations ENABLE ROW LEVEL SECURITY;

--
-- Name: journal_entries; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.journal_entries ENABLE ROW LEVEL SECURITY;

--
-- Name: journal_lines; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.journal_lines ENABLE ROW LEVEL SECURITY;

--
-- Name: ledger_accounts; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.ledger_accounts ENABLE ROW LEVEL SECURITY;

--
-- Name: mailing_recipients; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.mailing_recipients ENABLE ROW LEVEL SECURITY;

--
-- Name: mailings; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.mailings ENABLE ROW LEVEL SECURITY;

--
-- Name: message_templates; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.message_templates ENABLE ROW LEVEL SECURITY;

--
-- Name: identities onboarding_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_delete ON app.identities FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: person_options onboarding_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_delete ON app.person_options FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: consents onboarding_email_answer; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_email_answer ON app.consents FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can) AND (kind = 'email'::text) AND (source = 'manual'::app.source_kind) AND (wording_version = 'staff'::text)));


--
-- Name: census_links onboarding_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_insert ON app.census_links FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: community_presence onboarding_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_insert ON app.community_presence FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: identities onboarding_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_insert ON app.identities FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can) AND (source = 'manual'::app.source_kind)));


--
-- Name: person_events onboarding_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_insert ON app.person_events FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can) AND ((kind = ANY (ARRAY['note'::app.event_kind, 'contact_attempt'::app.event_kind])) OR (pg_trigger_depth() > 0))));


--
-- Name: person_options onboarding_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_insert ON app.person_options FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: arrival_channels onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.arrival_channels FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: census_links onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.census_links FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: community_presence onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.community_presence FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: consents onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.consents FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: identities onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.identities FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: imports onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.imports FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: intake_records onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.intake_records FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: message_templates onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.message_templates FOR SELECT TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id)))));


--
-- Name: people onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.people FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: person_events onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.person_events FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: person_options onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.person_options FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: person_sources onboarding_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_read ON app.person_sources FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: census_links onboarding_send; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_send ON app.census_links FOR UPDATE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can) AND (sent_at IS NULL))) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: community_presence onboarding_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_update ON app.community_presence FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: identities onboarding_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_update ON app.identities FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: people onboarding_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY onboarding_update ON app.people FOR UPDATE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can) AND (merged_into IS NULL) AND (anonymised_at IS NULL))) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can));


--
-- Name: organisation_notes; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.organisation_notes ENABLE ROW LEVEL SECURITY;

--
-- Name: organisations; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.organisations ENABLE ROW LEVEL SECURITY;

--
-- Name: campaign_targets outreach_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_delete ON app.campaign_targets FOR DELETE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND (status = ANY (ARRAY['pending'::app.target_status, 'ready'::app.target_status, 'skip'::app.target_status])) AND (sent_at IS NULL)));


--
-- Name: campaign_targets outreach_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_insert ON app.campaign_targets FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND (status = ANY (ARRAY['pending'::app.target_status, 'ready'::app.target_status, 'skip'::app.target_status])) AND (sent_at IS NULL) AND (replied_at IS NULL) AND (meeting_at IS NULL)));


--
-- Name: campaign_templates outreach_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_insert ON app.campaign_templates FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can));


--
-- Name: campaigns outreach_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_insert ON app.campaigns FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can));


--
-- Name: contact_events outreach_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_insert ON app.contact_events FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND ((kind = 'note'::app.contact_event_kind) OR (pg_trigger_depth() > 0)) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id))) AND (EXISTS ( SELECT 1
   FROM app.contacts c
  WHERE (c.id = contact_events.contact_id)))));


--
-- Name: contacts outreach_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_insert ON app.contacts FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id)))));


--
-- Name: organisation_notes outreach_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_insert ON app.organisation_notes FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND (body IS NOT NULL) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id))) AND (EXISTS ( SELECT 1
   FROM app.organisations o
  WHERE (o.id = organisation_notes.organisation_id)))));


--
-- Name: organisations outreach_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_insert ON app.organisations FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id)))));


--
-- Name: campaign_targets outreach_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_read ON app.campaign_targets FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can));


--
-- Name: campaign_templates outreach_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_read ON app.campaign_templates FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can));


--
-- Name: campaigns outreach_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_read ON app.campaigns FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can));


--
-- Name: contact_events outreach_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_read ON app.contact_events FOR SELECT TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id))) AND (EXISTS ( SELECT 1
   FROM app.contacts c
  WHERE (c.id = contact_events.contact_id)))));


--
-- Name: contacts outreach_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_read ON app.contacts FOR SELECT TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id)))));


--
-- Name: organisation_notes outreach_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_read ON app.organisation_notes FOR SELECT TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id))) AND (EXISTS ( SELECT 1
   FROM app.organisations o
  WHERE (o.id = organisation_notes.organisation_id)))));


--
-- Name: organisations outreach_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_read ON app.organisations FOR SELECT TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id)))));


--
-- Name: campaign_targets outreach_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_update ON app.campaign_targets FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can));


--
-- Name: campaign_templates outreach_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_update ON app.campaign_templates FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can));


--
-- Name: campaigns outreach_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_update ON app.campaigns FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can));


--
-- Name: contacts outreach_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_update ON app.contacts FOR UPDATE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND (anonymised_at IS NULL) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id))))) WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id)))));


--
-- Name: organisations outreach_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY outreach_update ON app.organisations FOR UPDATE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id))))) WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can) AND ((private_to IS NULL) OR (private_to = ( SELECT private.current_user_id() AS current_user_id)))));


--
-- Name: outside_links; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.outside_links ENABLE ROW LEVEL SECURITY;

--
-- Name: people; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.people ENABLE ROW LEVEL SECURITY;

--
-- Name: person_events; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.person_events ENABLE ROW LEVEL SECURITY;

--
-- Name: person_options; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.person_options ENABLE ROW LEVEL SECURITY;

--
-- Name: person_sources; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.person_sources ENABLE ROW LEVEL SECURITY;

--
-- Name: projects; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.projects ENABLE ROW LEVEL SECURITY;

--
-- Name: redirects publicacion_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_delete ON app.redirects FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_feed_hidden_items publicacion_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_delete ON app.site_feed_hidden_items FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_publications publicacion_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_insert ON app.content_publications FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: redirects publicacion_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_insert ON app.redirects FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_feed_hidden_items publicacion_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_insert ON app.site_feed_hidden_items FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_feeds publicacion_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_insert ON app.site_feeds FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_home_publication publicacion_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_insert ON app.site_home_publication FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_navigation_publication publicacion_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_insert ON app.site_navigation_publication FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_notices publicacion_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_insert ON app.site_notices FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_items publicacion_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_update ON app.content_items FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: content_publications publicacion_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_update ON app.content_publications FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: redirects publicacion_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_update ON app.redirects FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: section_themes publicacion_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_update ON app.section_themes FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_feeds publicacion_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_update ON app.site_feeds FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_home_publication publicacion_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_update ON app.site_home_publication FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_navigation_publication publicacion_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_update ON app.site_navigation_publication FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_notices publicacion_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY publicacion_update ON app.site_notices FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: receipts; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.receipts ENABLE ROW LEVEL SECURITY;

--
-- Name: redirects; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.redirects ENABLE ROW LEVEL SECURITY;

--
-- Name: section_themes; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.section_themes ENABLE ROW LEVEL SECURITY;

--
-- Name: settings; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.settings ENABLE ROW LEVEL SECURITY;

--
-- Name: site_feed_hidden_items; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_feed_hidden_items ENABLE ROW LEVEL SECURITY;

--
-- Name: site_feed_items; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_feed_items ENABLE ROW LEVEL SECURITY;

--
-- Name: site_feed_reads; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_feed_reads ENABLE ROW LEVEL SECURITY;

--
-- Name: site_feeds; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_feeds ENABLE ROW LEVEL SECURITY;

--
-- Name: site_home_publication; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_home_publication ENABLE ROW LEVEL SECURITY;

--
-- Name: site_home_revisions; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_home_revisions ENABLE ROW LEVEL SECURITY;

--
-- Name: site_languages; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_languages ENABLE ROW LEVEL SECURITY;

--
-- Name: site_languages site_languages_select; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY site_languages_select ON app.site_languages FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_languages site_languages_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY site_languages_update ON app.site_languages FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_navigation_publication; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_navigation_publication ENABLE ROW LEVEL SECURITY;

--
-- Name: site_navigation_revisions; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_navigation_revisions ENABLE ROW LEVEL SECURITY;

--
-- Name: site_notices; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_notices ENABLE ROW LEVEL SECURITY;

--
-- Name: site_texts; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.site_texts ENABLE ROW LEVEL SECURITY;

--
-- Name: site_texts site_texts_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY site_texts_delete ON app.site_texts FOR DELETE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can) OR ((NOT published) AND ( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role]) AS staff_can))));


--
-- Name: site_texts site_texts_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY site_texts_insert ON app.site_texts FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can) OR ((NOT published) AND ( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role]) AS staff_can))));


--
-- Name: site_texts site_texts_select; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY site_texts_select ON app.site_texts FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: site_texts site_texts_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY site_texts_update ON app.site_texts FOR UPDATE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['publicacion'::app.staff_role]) AS staff_can) OR ((NOT published) AND ( SELECT private.staff_can(VARIADIC ARRAY['redaccion'::app.staff_role]) AS staff_can))));


--
-- Name: staff; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.staff ENABLE ROW LEVEL SECURITY;

--
-- Name: census_options staff_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY staff_read ON app.census_options FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can));


--
-- Name: settings staff_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY staff_read ON app.settings FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role, 'outreach'::app.staff_role]) AS staff_can));


--
-- Name: staff staff_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY staff_read ON app.staff FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role, 'outreach'::app.staff_role, 'tesoreria'::app.staff_role, 'redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: staff_roles staff_read; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY staff_read ON app.staff_roles FOR SELECT TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role, 'outreach'::app.staff_role, 'tesoreria'::app.staff_role, 'redaccion'::app.staff_role, 'publicacion'::app.staff_role]) AS staff_can));


--
-- Name: staff_roles; Type: ROW SECURITY; Schema: app; Owner: pauseai_backoffice_owner
--

ALTER TABLE app.staff_roles ENABLE ROW LEVEL SECURITY;

--
-- Name: message_templates team_or_own_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY team_or_own_insert ON app.message_templates FOR INSERT TO pauseai_backoffice_app WITH CHECK ((((private_to IS NULL) AND ( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can)) OR ((private_to = ( SELECT private.current_user_id() AS current_user_id)) AND ( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can))));


--
-- Name: message_templates team_or_own_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY team_or_own_update ON app.message_templates FOR UPDATE TO pauseai_backoffice_app USING ((((private_to IS NULL) AND ( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can)) OR ((private_to = ( SELECT private.current_user_id() AS current_user_id)) AND ( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can)))) WITH CHECK ((((private_to IS NULL) AND ( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role]) AS staff_can)) OR ((private_to = ( SELECT private.current_user_id() AS current_user_id)) AND ( SELECT private.staff_can(VARIADIC ARRAY['admin'::app.staff_role, 'onboarding'::app.staff_role]) AS staff_can))));


--
-- Name: bank_statements tesoreria_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_delete ON app.bank_statements FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: budget_lines tesoreria_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_delete ON app.budget_lines FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: counterparties tesoreria_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_delete ON app.counterparties FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: journal_entries tesoreria_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_delete ON app.journal_entries FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: journal_lines tesoreria_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_delete ON app.journal_lines FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: ledger_accounts tesoreria_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_delete ON app.ledger_accounts FOR DELETE TO pauseai_backoffice_app USING ((( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can) AND (NOT year_result)));


--
-- Name: projects tesoreria_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_delete ON app.projects FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: receipts tesoreria_delete; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_delete ON app.receipts FOR DELETE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: bank_statement_lines tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.bank_statement_lines FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: bank_statements tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.bank_statements FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: budget_lines tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.budget_lines FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: counterparties tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.counterparties FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: exports tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.exports FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can) AND (kind = 'books_csv'::text)));


--
-- Name: fiscal_years tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.fiscal_years FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: journal_entries tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.journal_entries FOR INSERT TO pauseai_backoffice_app WITH CHECK ((( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can) AND ((kind <> ALL (ARRAY['opening'::app.entry_kind, 'closing'::app.entry_kind])) OR (pg_trigger_depth() > 0))));


--
-- Name: journal_lines tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.journal_lines FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: ledger_accounts tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.ledger_accounts FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: projects tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.projects FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: receipts tesoreria_insert; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_insert ON app.receipts FOR INSERT TO pauseai_backoffice_app WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: bank_statement_lines tesoreria_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_update ON app.bank_statement_lines FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: budget_lines tesoreria_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_update ON app.budget_lines FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: counterparties tesoreria_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_update ON app.counterparties FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: fiscal_years tesoreria_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_update ON app.fiscal_years FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: journal_entries tesoreria_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_update ON app.journal_entries FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: ledger_accounts tesoreria_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_update ON app.ledger_accounts FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: projects tesoreria_update; Type: POLICY; Schema: app; Owner: pauseai_backoffice_owner
--

CREATE POLICY tesoreria_update ON app.projects FOR UPDATE TO pauseai_backoffice_app USING (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can)) WITH CHECK (( SELECT private.staff_can(VARIADIC ARRAY['tesoreria'::app.staff_role]) AS staff_can));


--
-- Name: SCHEMA app; Type: ACL; Schema: -; Owner: pauseai_backoffice_owner
--

GRANT USAGE ON SCHEMA app TO pauseai_backoffice_app;


--
-- Name: SCHEMA auth; Type: ACL; Schema: -; Owner: pauseai_backoffice_owner
--

GRANT USAGE ON SCHEMA auth TO pauseai_backoffice_auth;


--
-- Name: SCHEMA extensions; Type: ACL; Schema: -; Owner: pauseai_backoffice_owner
--

GRANT USAGE ON SCHEMA extensions TO pauseai_backoffice_app;


--
-- Name: SCHEMA private; Type: ACL; Schema: -; Owner: pauseai_backoffice_owner
--

GRANT USAGE ON SCHEMA private TO pauseai_backoffice_app;
GRANT USAGE ON SCHEMA private TO pauseai_backoffice_public;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- Name: FUNCTION accept_invitation(token_hash text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.accept_invitation(token_hash text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.accept_invitation(token_hash text) TO pauseai_backoffice_app;


--
-- Name: FUNCTION anonymise_contact(contact uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.anonymise_contact(contact uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.anonymise_contact(contact uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION anonymise_person(person uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.anonymise_person(person uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.anonymise_person(person uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION arrival_channel(word text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.arrival_channel(word text) FROM PUBLIC;


--
-- Name: FUNCTION arrival_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.arrival_rules() FROM PUBLIC;


--
-- Name: FUNCTION assistant_can(VARIADIC roles app.staff_role[]); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.assistant_can(VARIADIC roles app.staff_role[]) FROM PUBLIC;
GRANT ALL ON FUNCTION private.assistant_can(VARIADIC roles app.staff_role[]) TO pauseai_backoffice_app;


--
-- Name: FUNCTION assistant_key_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.assistant_key_rules() FROM PUBLIC;


--
-- Name: FUNCTION attempt_template(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.attempt_template() FROM PUBLIC;


--
-- Name: FUNCTION audit(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.audit() FROM PUBLIC;


--
-- Name: FUNCTION bank_line_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.bank_line_rules() FROM PUBLIC;


--
-- Name: FUNCTION bank_statement_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.bank_statement_rules() FROM PUBLIC;


--
-- Name: FUNCTION bot_can(VARIADIC roles app.staff_role[]); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.bot_can(VARIADIC roles app.staff_role[]) FROM PUBLIC;
GRANT ALL ON FUNCTION private.bot_can(VARIADIC roles app.staff_role[]) TO pauseai_backoffice_app;


--
-- Name: FUNCTION bot_candidates(arrival_name text, province text, phones text[], emails text[]); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.bot_candidates(arrival_name text, province text, phones text[], emails text[]) FROM PUBLIC;
GRANT ALL ON FUNCTION private.bot_candidates(arrival_name text, province text, phones text[], emails text[]) TO pauseai_backoffice_app;


--
-- Name: FUNCTION bot_people(scope text, query text, phones text[], emails text[], digits text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.bot_people(scope text, query text, phones text[], emails text[], digits text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.bot_people(scope text, query text, phones text[], emails text[], digits text) TO pauseai_backoffice_app;


--
-- Name: FUNCTION bot_summary(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.bot_summary() FROM PUBLIC;
GRANT ALL ON FUNCTION private.bot_summary() TO pauseai_backoffice_app;


--
-- Name: FUNCTION budget_line_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.budget_line_rules() FROM PUBLIC;


--
-- Name: FUNCTION census_apply(person uuid, answer jsonb, link text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.census_apply(person uuid, answer jsonb, link text) FROM PUBLIC;


--
-- Name: FUNCTION census_form(token_hash text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.census_form(token_hash text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.census_form(token_hash text) TO pauseai_backoffice_public;


--
-- Name: FUNCTION census_link_person(token_hash text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.census_link_person(token_hash text) FROM PUBLIC;


--
-- Name: FUNCTION census_link_sent(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.census_link_sent() FROM PUBLIC;


--
-- Name: FUNCTION census_link_template(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.census_link_template() FROM PUBLIC;


--
-- Name: FUNCTION check_census(answer jsonb); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.check_census(answer jsonb) FROM PUBLIC;


--
-- Name: FUNCTION check_payload(payload jsonb); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.check_payload(payload jsonb) FROM PUBLIC;


--
-- Name: FUNCTION claim_person(person uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.claim_person(person uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.claim_person(person uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION closed_years_refuse(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.closed_years_refuse() FROM PUBLIC;


--
-- Name: FUNCTION contact_attempt_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.contact_attempt_rules() FROM PUBLIC;


--
-- Name: FUNCTION contact_details_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.contact_details_rules() FROM PUBLIC;


--
-- Name: FUNCTION contact_timeline(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.contact_timeline() FROM PUBLIC;


--
-- Name: FUNCTION content_item_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.content_item_rules() FROM PUBLIC;


--
-- Name: FUNCTION content_moved(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.content_moved() FROM PUBLIC;


--
-- Name: FUNCTION content_publication_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.content_publication_rules() FROM PUBLIC;


--
-- Name: FUNCTION content_publication_theme(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.content_publication_theme() FROM PUBLIC;


--
-- Name: FUNCTION content_redirects(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.content_redirects() FROM PUBLIC;
GRANT ALL ON FUNCTION private.content_redirects() TO pauseai_backoffice_public;


--
-- Name: FUNCTION content_revision_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.content_revision_rules() FROM PUBLIC;


--
-- Name: FUNCTION content_revision_theme(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.content_revision_theme() FROM PUBLIC;


--
-- Name: FUNCTION content_revision_translation(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.content_revision_translation() FROM PUBLIC;


--
-- Name: TABLE content_revisions; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.item_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(item_id) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.title; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(title) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.description; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(description) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.body; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(body) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.happened_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(happened_on) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.byline; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(byline) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.theme; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(theme) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.claim; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(claim) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.answer; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(answer) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.sources; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(sources) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.keywords; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(keywords) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.theme_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(theme_id) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.description_shown; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(description_shown) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.cover_image; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(cover_image) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.cover_x; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(cover_x) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.cover_y; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(cover_y) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.written_by; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(written_by) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.translated_by; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(translated_by) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.translated_from; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(translated_from) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN content_revisions.findable; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(findable) ON TABLE app.content_revisions TO pauseai_backoffice_app;


--
-- Name: FUNCTION content_words(version app.content_revisions); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.content_words(version app.content_revisions) FROM PUBLIC;
GRANT ALL ON FUNCTION private.content_words(version app.content_revisions) TO pauseai_backoffice_app;


--
-- Name: FUNCTION current_aal(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.current_aal() FROM PUBLIC;
GRANT ALL ON FUNCTION private.current_aal() TO pauseai_backoffice_app;


--
-- Name: FUNCTION current_channel(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.current_channel() FROM PUBLIC;
GRANT ALL ON FUNCTION private.current_channel() TO pauseai_backoffice_app;


--
-- Name: FUNCTION current_notice(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.current_notice() FROM PUBLIC;
GRANT ALL ON FUNCTION private.current_notice() TO pauseai_backoffice_public;


--
-- Name: FUNCTION current_user_id(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.current_user_id() FROM PUBLIC;
GRANT ALL ON FUNCTION private.current_user_id() TO pauseai_backoffice_app;


--
-- Name: FUNCTION erased_ref(source app.source_kind, external_id text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.erased_ref(source app.source_kind, external_id text) FROM PUBLIC;


--
-- Name: FUNCTION export_contact(contact uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.export_contact(contact uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.export_contact(contact uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION feed_image(item uuid, version text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.feed_image(item uuid, version text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.feed_image(item uuid, version text) TO pauseai_backoffice_public;


--
-- Name: FUNCTION feeds_to_read(only_feed uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.feeds_to_read(only_feed uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.feeds_to_read(only_feed uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION finish_mailings(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.finish_mailings() FROM PUBLIC;


--
-- Name: FUNCTION fiscal_year_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.fiscal_year_rules() FROM PUBLIC;


--
-- Name: FUNCTION fold_name(input text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.fold_name(input text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.fold_name(input text) TO pauseai_backoffice_app;


--
-- Name: FUNCTION forbid_mutation(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.forbid_mutation() FROM PUBLIC;


--
-- Name: FUNCTION hand_over_private(departed uuid, heir uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.hand_over_private(departed uuid, heir uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.hand_over_private(departed uuid, heir uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION happened_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.happened_rules() FROM PUBLIC;


--
-- Name: FUNCTION image_is_unused(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.image_is_unused() FROM PUBLIC;


--
-- Name: FUNCTION images_are_there(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.images_are_there() FROM PUBLIC;


--
-- Name: FUNCTION import_batch(kind text, source app.source_kind, file_sha256 text, records jsonb); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.import_batch(kind text, source app.source_kind, file_sha256 text, records jsonb) FROM PUBLIC;


--
-- Name: FUNCTION import_csv(file_sha256 text, rows jsonb); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.import_csv(file_sha256 text, rows jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION private.import_csv(file_sha256 text, rows jsonb) TO pauseai_backoffice_app;


--
-- Name: FUNCTION inherit_privacy(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.inherit_privacy() FROM PUBLIC;


--
-- Name: TABLE intake_records; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.intake_records TO pauseai_backoffice_app;


--
-- Name: FUNCTION intake_attach(intake app.intake_records, person uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.intake_attach(intake app.intake_records, person uuid) FROM PUBLIC;


--
-- Name: FUNCTION intake_create(intake app.intake_records); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.intake_create(intake app.intake_records) FROM PUBLIC;


--
-- Name: FUNCTION intake_identities(payload jsonb); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.intake_identities(payload jsonb) FROM PUBLIC;


--
-- Name: FUNCTION intake_process(intake_id uuid, decision text, target uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.intake_process(intake_id uuid, decision text, target uuid) FROM PUBLIC;


--
-- Name: FUNCTION invitation_transition(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.invitation_transition() FROM PUBLIC;


--
-- Name: FUNCTION journal_entry_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.journal_entry_rules() FROM PUBLIC;


--
-- Name: FUNCTION journal_line_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.journal_line_rules() FROM PUBLIC;


--
-- Name: FUNCTION keep_an_admin(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.keep_an_admin() FROM PUBLIC;


--
-- Name: FUNCTION ledger_account_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.ledger_account_rules() FROM PUBLIC;


--
-- Name: FUNCTION link_code_needs_session(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.link_code_needs_session() FROM PUBLIC;


--
-- Name: FUNCTION link_needs_second_factor(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.link_needs_second_factor() FROM PUBLIC;


--
-- Name: FUNCTION links_to_check(links text[]); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.links_to_check(links text[]) FROM PUBLIC;
GRANT ALL ON FUNCTION private.links_to_check(links text[]) TO pauseai_backoffice_app;


--
-- Name: FUNCTION mailing_audience(people uuid[]); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.mailing_audience(people uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION private.mailing_audience(people uuid[]) TO pauseai_backoffice_app;


--
-- Name: FUNCTION mailing_claim(token_hashes text[], daily_limit integer); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.mailing_claim(token_hashes text[], daily_limit integer) FROM PUBLIC;
GRANT ALL ON FUNCTION private.mailing_claim(token_hashes text[], daily_limit integer) TO pauseai_backoffice_app;


--
-- Name: FUNCTION mailing_done(recipient uuid, outcome text, failure text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.mailing_done(recipient uuid, outcome text, failure text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.mailing_done(recipient uuid, outcome text, failure text) TO pauseai_backoffice_app;


--
-- Name: FUNCTION mailing_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.mailing_rules() FROM PUBLIC;


--
-- Name: TABLE content_items; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.content_items TO pauseai_backoffice_app;


--
-- Name: COLUMN content_items.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind) ON TABLE app.content_items TO pauseai_backoffice_app;


--
-- Name: COLUMN content_items.path; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(path),UPDATE(path) ON TABLE app.content_items TO pauseai_backoffice_app;


--
-- Name: COLUMN content_items.language; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(language) ON TABLE app.content_items TO pauseai_backoffice_app;


--
-- Name: COLUMN content_items.translation_of; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(translation_of) ON TABLE app.content_items TO pauseai_backoffice_app;


--
-- Name: FUNCTION may_be_shown(item app.content_items); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.may_be_shown(item app.content_items) FROM PUBLIC;


--
-- Name: FUNCTION may_intake(bot boolean); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.may_intake(bot boolean) FROM PUBLIC;


--
-- Name: FUNCTION merge_people(survivor uuid, merged uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.merge_people(survivor uuid, merged uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.merge_people(survivor uuid, merged uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION merge_private_contact(private_contact uuid, team_contact uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.merge_private_contact(private_contact uuid, team_contact uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.merge_private_contact(private_contact uuid, team_contact uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION message_template_version(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.message_template_version() FROM PUBLIC;


--
-- Name: FUNCTION own_display_name(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.own_display_name() FROM PUBLIC;


--
-- Name: FUNCTION passkey_needs_second_factor(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.passkey_needs_second_factor() FROM PUBLIC;


--
-- Name: FUNCTION pending_invitation(token_hash text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.pending_invitation(token_hash text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.pending_invitation(token_hash text) TO pauseai_backoffice_app;


--
-- Name: FUNCTION person_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.person_rules() FROM PUBLIC;


--
-- Name: FUNCTION person_timeline(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.person_timeline() FROM PUBLIC;


--
-- Name: FUNCTION presence_timeline(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.presence_timeline() FROM PUBLIC;


--
-- Name: FUNCTION private_records(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.private_records() FROM PUBLIC;
GRANT ALL ON FUNCTION private.private_records() TO pauseai_backoffice_app;


--
-- Name: FUNCTION private_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.private_rules() FROM PUBLIC;


--
-- Name: FUNCTION published_content(content_path text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.published_content(content_path text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.published_content(content_path text) TO pauseai_backoffice_public;


--
-- Name: FUNCTION published_doubts(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.published_doubts() FROM PUBLIC;
GRANT ALL ON FUNCTION private.published_doubts() TO pauseai_backoffice_public;


--
-- Name: FUNCTION published_home(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.published_home() FROM PUBLIC;
GRANT ALL ON FUNCTION private.published_home() TO pauseai_backoffice_public;


--
-- Name: FUNCTION published_images(images uuid[]); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.published_images(images uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION private.published_images(images uuid[]) TO pauseai_backoffice_public;


--
-- Name: FUNCTION published_index(content_kind app.content_kind); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.published_index(content_kind app.content_kind) FROM PUBLIC;
GRANT ALL ON FUNCTION private.published_index(content_kind app.content_kind) TO pauseai_backoffice_public;


--
-- Name: FUNCTION published_navigation(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.published_navigation() FROM PUBLIC;
GRANT ALL ON FUNCTION private.published_navigation() TO pauseai_backoffice_public;


--
-- Name: FUNCTION published_page(page_path text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.published_page(page_path text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.published_page(page_path text) TO pauseai_backoffice_public;


--
-- Name: FUNCTION published_pages(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.published_pages() FROM PUBLIC;
GRANT ALL ON FUNCTION private.published_pages() TO pauseai_backoffice_public;


--
-- Name: FUNCTION queue_mailing(mailing uuid, people uuid[]); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.queue_mailing(mailing uuid, people uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION private.queue_mailing(mailing uuid, people uuid[]) TO pauseai_backoffice_app;


--
-- Name: FUNCTION receipt_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.receipt_rules() FROM PUBLIC;


--
-- Name: FUNCTION receipts_without_row(ids uuid[]); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.receipts_without_row(ids uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION private.receipts_without_row(ids uuid[]) TO pauseai_backoffice_app;


--
-- Name: FUNCTION record_feed_read(feed uuid, failure text, things jsonb); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.record_feed_read(feed uuid, failure text, things jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION private.record_feed_read(feed uuid, failure text, things jsonb) TO pauseai_backoffice_app;


--
-- Name: FUNCTION record_link_checks(links text[], answers jsonb); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.record_link_checks(links text[], answers jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION private.record_link_checks(links text[], answers jsonb) TO pauseai_backoffice_app;


--
-- Name: FUNCTION redirect_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.redirect_rules() FROM PUBLIC;


--
-- Name: FUNCTION refuse_anonymised_detail(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.refuse_anonymised_detail() FROM PUBLIC;


--
-- Name: FUNCTION refuse_anonymised_person(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.refuse_anonymised_person() FROM PUBLIC;


--
-- Name: FUNCTION report_leave(person uuid, left_on date); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.report_leave(person uuid, left_on date) FROM PUBLIC;
GRANT ALL ON FUNCTION private.report_leave(person uuid, left_on date) TO pauseai_backoffice_app;


--
-- Name: FUNCTION resolve_intake(intake_id uuid, decision text, target uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.resolve_intake(intake_id uuid, decision text, target uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.resolve_intake(intake_id uuid, decision text, target uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION revoke_assistant_keys(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.revoke_assistant_keys() FROM PUBLIC;


--
-- Name: FUNCTION rights_contacts(query text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.rights_contacts(query text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.rights_contacts(query text) TO pauseai_backoffice_app;


--
-- Name: FUNCTION section_of(item app.content_items); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.section_of(item app.content_items) FROM PUBLIC;
GRANT ALL ON FUNCTION private.section_of(item app.content_items) TO pauseai_backoffice_app;


--
-- Name: FUNCTION section_theme_page(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.section_theme_page() FROM PUBLIC;


--
-- Name: FUNCTION section_theme_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.section_theme_rules() FROM PUBLIC;


--
-- Name: FUNCTION section_theme_used(theme uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.section_theme_used(theme uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.section_theme_used(theme uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION session_needs_second_factor(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.session_needs_second_factor() FROM PUBLIC;


--
-- Name: FUNCTION session_within_a_week(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.session_within_a_week() FROM PUBLIC;


--
-- Name: FUNCTION share_history(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.share_history() FROM PUBLIC;


--
-- Name: FUNCTION similar_people(name text, province text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.similar_people(name text, province text) FROM PUBLIC;


--
-- Name: FUNCTION site_languages(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.site_languages() FROM PUBLIC;
GRANT ALL ON FUNCTION private.site_languages() TO pauseai_backoffice_public;


--
-- Name: FUNCTION site_texts(in_language text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.site_texts(in_language text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.site_texts(in_language text) TO pauseai_backoffice_public;


--
-- Name: FUNCTION staff_activation(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.staff_activation() FROM PUBLIC;


--
-- Name: FUNCTION staff_can(VARIADIC roles app.staff_role[]); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.staff_can(VARIADIC roles app.staff_role[]) FROM PUBLIC;
GRANT ALL ON FUNCTION private.staff_can(VARIADIC roles app.staff_role[]) TO pauseai_backoffice_app;


--
-- Name: FUNCTION staff_person_is_live(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.staff_person_is_live() FROM PUBLIC;


--
-- Name: FUNCTION staff_person_suggestions(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.staff_person_suggestions() FROM PUBLIC;
GRANT ALL ON FUNCTION private.staff_person_suggestions() TO pauseai_backoffice_app;


--
-- Name: FUNCTION stamp(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.stamp() FROM PUBLIC;


--
-- Name: FUNCTION stamp_channel(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.stamp_channel() FROM PUBLIC;


--
-- Name: FUNCTION step_up_needs_aal2(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.step_up_needs_aal2() FROM PUBLIC;


--
-- Name: FUNCTION submit_census(token_hash text, answer jsonb); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.submit_census(token_hash text, answer jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION private.submit_census(token_hash text, answer jsonb) TO pauseai_backoffice_public;


--
-- Name: FUNCTION submit_intake(source app.source_kind, external_id text, payload jsonb, decision text, target uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.submit_intake(source app.source_kind, external_id text, payload jsonb, decision text, target uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.submit_intake(source app.source_kind, external_id text, payload jsonb, decision text, target uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION survivor(person uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.survivor(person uuid) FROM PUBLIC;


--
-- Name: FUNCTION target_rules(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.target_rules() FROM PUBLIC;


--
-- Name: FUNCTION target_shared(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.target_shared() FROM PUBLIC;


--
-- Name: FUNCTION target_timeline(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.target_timeline() FROM PUBLIC;


--
-- Name: FUNCTION team_card(person uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.team_card(person uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.team_card(person uuid) TO pauseai_backoffice_app;


--
-- Name: FUNCTION team_unposted(chat bigint); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.team_unposted(chat bigint) FROM PUBLIC;
GRANT ALL ON FUNCTION private.team_unposted(chat bigint) TO pauseai_backoffice_app;


--
-- Name: FUNCTION telegram_needs_onboarding(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.telegram_needs_onboarding() FROM PUBLIC;


--
-- Name: FUNCTION template_version(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.template_version() FROM PUBLIC;


--
-- Name: FUNCTION texts_with_links(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.texts_with_links() FROM PUBLIC;
GRANT ALL ON FUNCTION private.texts_with_links() TO pauseai_backoffice_app;


--
-- Name: FUNCTION unlink_telegram(); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.unlink_telegram() FROM PUBLIC;


--
-- Name: FUNCTION unsubscribe(token_hash text); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.unsubscribe(token_hash text) FROM PUBLIC;
GRANT ALL ON FUNCTION private.unsubscribe(token_hash text) TO pauseai_backoffice_public;


--
-- Name: FUNCTION words_have_changed(version uuid); Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

REVOKE ALL ON FUNCTION private.words_have_changed(version uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION private.words_have_changed(version uuid) TO pauseai_backoffice_app;


--
-- Name: TABLE arrival_channels; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.arrival_channels TO pauseai_backoffice_app;


--
-- Name: COLUMN arrival_channels.label; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(label),UPDATE(label) ON TABLE app.arrival_channels TO pauseai_backoffice_app;


--
-- Name: COLUMN arrival_channels.active; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(active),UPDATE(active) ON TABLE app.arrival_channels TO pauseai_backoffice_app;


--
-- Name: COLUMN arrival_channels."position"; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT("position"),UPDATE("position") ON TABLE app.arrival_channels TO pauseai_backoffice_app;


--
-- Name: TABLE audit_log; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.audit_log TO pauseai_backoffice_app;


--
-- Name: TABLE bank_statement_lines; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statement_lines.statement_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(statement_id) ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statement_lines.account_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(account_id) ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statement_lines.booked_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(booked_on) ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statement_lines.value_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(value_on) ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statement_lines.common_concept; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(common_concept) ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statement_lines.amount_cents; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(amount_cents) ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statement_lines.description; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(description) ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statement_lines.reference; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(reference) ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statement_lines.fingerprint; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(fingerprint) ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statement_lines.entry_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(entry_id) ON TABLE app.bank_statement_lines TO pauseai_backoffice_app;


--
-- Name: TABLE bank_statements; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.bank_statements TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statements.account_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(account_id) ON TABLE app.bank_statements TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statements.sha256; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(sha256) ON TABLE app.bank_statements TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statements.starts_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(starts_on) ON TABLE app.bank_statements TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statements.ends_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(ends_on) ON TABLE app.bank_statements TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statements.opening_cents; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(opening_cents) ON TABLE app.bank_statements TO pauseai_backoffice_app;


--
-- Name: COLUMN bank_statements.closing_cents; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(closing_cents) ON TABLE app.bank_statements TO pauseai_backoffice_app;


--
-- Name: TABLE budget_lines; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.budget_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN budget_lines.fiscal_year; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(fiscal_year) ON TABLE app.budget_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN budget_lines.account_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(account_id) ON TABLE app.budget_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN budget_lines.amount_cents; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(amount_cents),UPDATE(amount_cents) ON TABLE app.budget_lines TO pauseai_backoffice_app;


--
-- Name: TABLE campaign_targets; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.campaign_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(campaign_id) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.contact_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(contact_id) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.status; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(status),UPDATE(status) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.owner_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(owner_id),UPDATE(owner_id) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.priority; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(priority),UPDATE(priority) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.next_action; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(next_action),UPDATE(next_action) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.next_action_due; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(next_action_due),UPDATE(next_action_due) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.sent_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(sent_at) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.template_version; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(template_version),UPDATE(template_version) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.replied_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(replied_at) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.meeting_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(meeting_at) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_targets.notes; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(notes),UPDATE(notes) ON TABLE app.campaign_targets TO pauseai_backoffice_app;


--
-- Name: TABLE campaign_templates; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.campaign_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_templates.campaign_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(campaign_id) ON TABLE app.campaign_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_templates.subject; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(subject),UPDATE(subject) ON TABLE app.campaign_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_templates.body; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(body),UPDATE(body) ON TABLE app.campaign_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_templates.max_words; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(max_words),UPDATE(max_words) ON TABLE app.campaign_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_templates.sources; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(sources),UPDATE(sources) ON TABLE app.campaign_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN campaign_templates.notes; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(notes),UPDATE(notes) ON TABLE app.campaign_templates TO pauseai_backoffice_app;


--
-- Name: TABLE campaigns; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.campaigns TO pauseai_backoffice_app;


--
-- Name: COLUMN campaigns.slug; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(slug) ON TABLE app.campaigns TO pauseai_backoffice_app;


--
-- Name: COLUMN campaigns.name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(name),UPDATE(name) ON TABLE app.campaigns TO pauseai_backoffice_app;


--
-- Name: COLUMN campaigns.goal; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(goal),UPDATE(goal) ON TABLE app.campaigns TO pauseai_backoffice_app;


--
-- Name: COLUMN campaigns.language; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(language),UPDATE(language) ON TABLE app.campaigns TO pauseai_backoffice_app;


--
-- Name: COLUMN campaigns.from_name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(from_name),UPDATE(from_name) ON TABLE app.campaigns TO pauseai_backoffice_app;


--
-- Name: COLUMN campaigns.from_email; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(from_email),UPDATE(from_email) ON TABLE app.campaigns TO pauseai_backoffice_app;


--
-- Name: COLUMN campaigns.signature; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(signature),UPDATE(signature) ON TABLE app.campaigns TO pauseai_backoffice_app;


--
-- Name: COLUMN campaigns.status; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(status),UPDATE(status) ON TABLE app.campaigns TO pauseai_backoffice_app;


--
-- Name: COLUMN campaigns.owner_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(owner_id),UPDATE(owner_id) ON TABLE app.campaigns TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT(id) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.person_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT(person_id),INSERT(person_id) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.token_hash; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(token_hash) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.expires_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT(expires_at),INSERT(expires_at) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.created_by; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT(created_by) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.created_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT(created_at) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.sent_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT(sent_at),UPDATE(sent_at) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.sent_by; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT(sent_by) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.used_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT(used_at) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.template_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT(template_id),INSERT(template_id) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: COLUMN census_links.template_version; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT(template_version),INSERT(template_version) ON TABLE app.census_links TO pauseai_backoffice_app;


--
-- Name: TABLE census_options; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.census_options TO pauseai_backoffice_app;


--
-- Name: COLUMN census_options.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind) ON TABLE app.census_options TO pauseai_backoffice_app;


--
-- Name: COLUMN census_options.label; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(label),UPDATE(label) ON TABLE app.census_options TO pauseai_backoffice_app;


--
-- Name: COLUMN census_options.active; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(active),UPDATE(active) ON TABLE app.census_options TO pauseai_backoffice_app;


--
-- Name: COLUMN census_options."position"; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT("position"),UPDATE("position") ON TABLE app.census_options TO pauseai_backoffice_app;


--
-- Name: TABLE community_presence; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.community_presence TO pauseai_backoffice_app;


--
-- Name: COLUMN community_presence.person_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(person_id) ON TABLE app.community_presence TO pauseai_backoffice_app;


--
-- Name: COLUMN community_presence.joined_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(joined_on),UPDATE(joined_on) ON TABLE app.community_presence TO pauseai_backoffice_app;


--
-- Name: COLUMN community_presence.left_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(left_on),UPDATE(left_on) ON TABLE app.community_presence TO pauseai_backoffice_app;


--
-- Name: COLUMN community_presence.chat; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(chat),UPDATE(chat) ON TABLE app.community_presence TO pauseai_backoffice_app;


--
-- Name: COLUMN community_presence.joined_reported_by; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(joined_reported_by) ON TABLE app.community_presence TO pauseai_backoffice_app;


--
-- Name: COLUMN community_presence.left_reported_by; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(left_reported_by),UPDATE(left_reported_by) ON TABLE app.community_presence TO pauseai_backoffice_app;


--
-- Name: TABLE consents; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.consents TO pauseai_backoffice_app;


--
-- Name: COLUMN consents.person_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(person_id) ON TABLE app.consents TO pauseai_backoffice_app;


--
-- Name: COLUMN consents.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind) ON TABLE app.consents TO pauseai_backoffice_app;


--
-- Name: COLUMN consents.granted; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(granted) ON TABLE app.consents TO pauseai_backoffice_app;


--
-- Name: COLUMN consents.wording_version; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(wording_version) ON TABLE app.consents TO pauseai_backoffice_app;


--
-- Name: COLUMN consents.source; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(source) ON TABLE app.consents TO pauseai_backoffice_app;


--
-- Name: TABLE contact_events; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.contact_events TO pauseai_backoffice_app;


--
-- Name: COLUMN contact_events.contact_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(contact_id) ON TABLE app.contact_events TO pauseai_backoffice_app;


--
-- Name: COLUMN contact_events.campaign_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(campaign_id) ON TABLE app.contact_events TO pauseai_backoffice_app;


--
-- Name: COLUMN contact_events.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind) ON TABLE app.contact_events TO pauseai_backoffice_app;


--
-- Name: COLUMN contact_events.body; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(body) ON TABLE app.contact_events TO pauseai_backoffice_app;


--
-- Name: COLUMN contact_events.data; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(data) ON TABLE app.contact_events TO pauseai_backoffice_app;


--
-- Name: COLUMN contact_events.happened_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(happened_on) ON TABLE app.contact_events TO pauseai_backoffice_app;


--
-- Name: COLUMN contact_events.private_to; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(private_to) ON TABLE app.contact_events TO pauseai_backoffice_app;


--
-- Name: TABLE contacts; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: COLUMN contacts.organisation_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(organisation_id),UPDATE(organisation_id) ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: COLUMN contacts.person_name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(person_name),UPDATE(person_name) ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: COLUMN contacts.role; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(role),UPDATE(role) ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: COLUMN contacts.stage; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(stage),UPDATE(stage) ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: COLUMN contacts.owner_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(owner_id),UPDATE(owner_id) ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: COLUMN contacts.private_to; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(private_to),UPDATE(private_to) ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: COLUMN contacts.emails; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(emails),UPDATE(emails) ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: COLUMN contacts.phones; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(phones),UPDATE(phones) ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: COLUMN contacts.websites; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(websites),UPDATE(websites) ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: COLUMN contacts.socials; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(socials),UPDATE(socials) ON TABLE app.contacts TO pauseai_backoffice_app;


--
-- Name: TABLE content_images; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.content_images TO pauseai_backoffice_app;


--
-- Name: COLUMN content_images.id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(id) ON TABLE app.content_images TO pauseai_backoffice_app;


--
-- Name: COLUMN content_images.alt; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(alt),UPDATE(alt) ON TABLE app.content_images TO pauseai_backoffice_app;


--
-- Name: COLUMN content_images.width; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(width) ON TABLE app.content_images TO pauseai_backoffice_app;


--
-- Name: COLUMN content_images.height; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(height) ON TABLE app.content_images TO pauseai_backoffice_app;


--
-- Name: COLUMN content_images.credit; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(credit),UPDATE(credit) ON TABLE app.content_images TO pauseai_backoffice_app;


--
-- Name: COLUMN content_images.credit_url; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(credit_url),UPDATE(credit_url) ON TABLE app.content_images TO pauseai_backoffice_app;


--
-- Name: TABLE content_publications; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.content_publications TO pauseai_backoffice_app;


--
-- Name: COLUMN content_publications.item_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(item_id) ON TABLE app.content_publications TO pauseai_backoffice_app;


--
-- Name: COLUMN content_publications.published_revision_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(published_revision_id),UPDATE(published_revision_id) ON TABLE app.content_publications TO pauseai_backoffice_app;


--
-- Name: COLUMN content_publications.scheduled_revision_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(scheduled_revision_id),UPDATE(scheduled_revision_id) ON TABLE app.content_publications TO pauseai_backoffice_app;


--
-- Name: COLUMN content_publications.publish_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(publish_at),UPDATE(publish_at) ON TABLE app.content_publications TO pauseai_backoffice_app;


--
-- Name: TABLE counterparties; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.counterparties TO pauseai_backoffice_app;


--
-- Name: COLUMN counterparties.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind),UPDATE(kind) ON TABLE app.counterparties TO pauseai_backoffice_app;


--
-- Name: COLUMN counterparties.name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(name),UPDATE(name) ON TABLE app.counterparties TO pauseai_backoffice_app;


--
-- Name: COLUMN counterparties.tax_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(tax_id),UPDATE(tax_id) ON TABLE app.counterparties TO pauseai_backoffice_app;


--
-- Name: COLUMN counterparties.province; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(province),UPDATE(province) ON TABLE app.counterparties TO pauseai_backoffice_app;


--
-- Name: COLUMN counterparties.iban; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(iban),UPDATE(iban) ON TABLE app.counterparties TO pauseai_backoffice_app;


--
-- Name: TABLE section_themes; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.section_themes TO pauseai_backoffice_app;


--
-- Name: COLUMN section_themes.page_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(page_id) ON TABLE app.section_themes TO pauseai_backoffice_app;


--
-- Name: COLUMN section_themes.name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(name),UPDATE(name) ON TABLE app.section_themes TO pauseai_backoffice_app;


--
-- Name: COLUMN section_themes."position"; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE("position") ON TABLE app.section_themes TO pauseai_backoffice_app;


--
-- Name: COLUMN section_themes.removed; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(removed) ON TABLE app.section_themes TO pauseai_backoffice_app;


--
-- Name: TABLE doubt_themes; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.doubt_themes TO pauseai_backoffice_app;


--
-- Name: COLUMN doubt_themes.page_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(page_id) ON TABLE app.doubt_themes TO pauseai_backoffice_app;


--
-- Name: COLUMN doubt_themes.name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(name),UPDATE(name) ON TABLE app.doubt_themes TO pauseai_backoffice_app;


--
-- Name: COLUMN doubt_themes."position"; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE("position") ON TABLE app.doubt_themes TO pauseai_backoffice_app;


--
-- Name: COLUMN doubt_themes.removed; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(removed) ON TABLE app.doubt_themes TO pauseai_backoffice_app;


--
-- Name: TABLE exports; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.exports TO pauseai_backoffice_app;


--
-- Name: COLUMN exports.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind) ON TABLE app.exports TO pauseai_backoffice_app;


--
-- Name: COLUMN exports.filter; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(filter) ON TABLE app.exports TO pauseai_backoffice_app;


--
-- Name: COLUMN exports.row_count; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(row_count) ON TABLE app.exports TO pauseai_backoffice_app;


--
-- Name: TABLE fiscal_years; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.fiscal_years TO pauseai_backoffice_app;


--
-- Name: COLUMN fiscal_years.year; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(year) ON TABLE app.fiscal_years TO pauseai_backoffice_app;


--
-- Name: COLUMN fiscal_years.status; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(status) ON TABLE app.fiscal_years TO pauseai_backoffice_app;


--
-- Name: COLUMN fiscal_years.assembly_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(assembly_on) ON TABLE app.fiscal_years TO pauseai_backoffice_app;


--
-- Name: TABLE identities; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.identities TO pauseai_backoffice_app;


--
-- Name: COLUMN identities.person_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(person_id) ON TABLE app.identities TO pauseai_backoffice_app;


--
-- Name: COLUMN identities.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind) ON TABLE app.identities TO pauseai_backoffice_app;


--
-- Name: COLUMN identities.value; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(value) ON TABLE app.identities TO pauseai_backoffice_app;


--
-- Name: COLUMN identities.verified; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(verified),UPDATE(verified) ON TABLE app.identities TO pauseai_backoffice_app;


--
-- Name: COLUMN identities.source; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(source) ON TABLE app.identities TO pauseai_backoffice_app;


--
-- Name: TABLE imports; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.imports TO pauseai_backoffice_app;


--
-- Name: TABLE invitations; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.invitations TO pauseai_backoffice_app;


--
-- Name: COLUMN invitations.email; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(email) ON TABLE app.invitations TO pauseai_backoffice_app;


--
-- Name: COLUMN invitations.roles; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(roles) ON TABLE app.invitations TO pauseai_backoffice_app;


--
-- Name: COLUMN invitations.token_hash; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(token_hash) ON TABLE app.invitations TO pauseai_backoffice_app;


--
-- Name: COLUMN invitations.expires_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(expires_at) ON TABLE app.invitations TO pauseai_backoffice_app;


--
-- Name: COLUMN invitations.revoked_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(revoked_at) ON TABLE app.invitations TO pauseai_backoffice_app;


--
-- Name: TABLE journal_entries; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.journal_entries TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_entries.entry_date; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(entry_date),UPDATE(entry_date) ON TABLE app.journal_entries TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_entries.description; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(description),UPDATE(description) ON TABLE app.journal_entries TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_entries.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind) ON TABLE app.journal_entries TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_entries.status; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(status) ON TABLE app.journal_entries TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_entries.reverses; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(reverses) ON TABLE app.journal_entries TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_entries.counterparty_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(counterparty_id),UPDATE(counterparty_id) ON TABLE app.journal_entries TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_entries.project_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(project_id),UPDATE(project_id) ON TABLE app.journal_entries TO pauseai_backoffice_app;


--
-- Name: TABLE journal_lines; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.journal_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_lines.entry_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(entry_id) ON TABLE app.journal_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_lines.account_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(account_id) ON TABLE app.journal_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_lines.debit_cents; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(debit_cents) ON TABLE app.journal_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_lines.credit_cents; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(credit_cents) ON TABLE app.journal_lines TO pauseai_backoffice_app;


--
-- Name: COLUMN journal_lines.project_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(project_id) ON TABLE app.journal_lines TO pauseai_backoffice_app;


--
-- Name: TABLE ledger_accounts; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.ledger_accounts TO pauseai_backoffice_app;


--
-- Name: COLUMN ledger_accounts.code; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(code) ON TABLE app.ledger_accounts TO pauseai_backoffice_app;


--
-- Name: COLUMN ledger_accounts.name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(name),UPDATE(name) ON TABLE app.ledger_accounts TO pauseai_backoffice_app;


--
-- Name: COLUMN ledger_accounts.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind) ON TABLE app.ledger_accounts TO pauseai_backoffice_app;


--
-- Name: COLUMN ledger_accounts.parent_code; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(parent_code) ON TABLE app.ledger_accounts TO pauseai_backoffice_app;


--
-- Name: COLUMN ledger_accounts.treasury; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(treasury),UPDATE(treasury) ON TABLE app.ledger_accounts TO pauseai_backoffice_app;


--
-- Name: COLUMN ledger_accounts.iban; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(iban),UPDATE(iban) ON TABLE app.ledger_accounts TO pauseai_backoffice_app;


--
-- Name: COLUMN ledger_accounts.active; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(active) ON TABLE app.ledger_accounts TO pauseai_backoffice_app;


--
-- Name: TABLE mailing_recipients; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.mailing_recipients TO pauseai_backoffice_app;


--
-- Name: TABLE mailings; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.mailings TO pauseai_backoffice_app;


--
-- Name: COLUMN mailings.subject; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(subject),UPDATE(subject) ON TABLE app.mailings TO pauseai_backoffice_app;


--
-- Name: COLUMN mailings.body; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(body),UPDATE(body) ON TABLE app.mailings TO pauseai_backoffice_app;


--
-- Name: COLUMN mailings.body_nameless; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(body_nameless),UPDATE(body_nameless) ON TABLE app.mailings TO pauseai_backoffice_app;


--
-- Name: COLUMN mailings.reply_to; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(reply_to),UPDATE(reply_to) ON TABLE app.mailings TO pauseai_backoffice_app;


--
-- Name: COLUMN mailings.criteria; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(criteria),UPDATE(criteria) ON TABLE app.mailings TO pauseai_backoffice_app;


--
-- Name: COLUMN mailings.status; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(status) ON TABLE app.mailings TO pauseai_backoffice_app;


--
-- Name: TABLE message_templates; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.message_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN message_templates.purpose; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(purpose) ON TABLE app.message_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN message_templates.title; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(title),UPDATE(title) ON TABLE app.message_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN message_templates.body; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(body),UPDATE(body) ON TABLE app.message_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN message_templates.body_nameless; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(body_nameless),UPDATE(body_nameless) ON TABLE app.message_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN message_templates.active; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(active),UPDATE(active) ON TABLE app.message_templates TO pauseai_backoffice_app;


--
-- Name: COLUMN message_templates.private_to; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(private_to) ON TABLE app.message_templates TO pauseai_backoffice_app;


--
-- Name: TABLE organisation_notes; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.organisation_notes TO pauseai_backoffice_app;


--
-- Name: COLUMN organisation_notes.organisation_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(organisation_id) ON TABLE app.organisation_notes TO pauseai_backoffice_app;


--
-- Name: COLUMN organisation_notes.body; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(body) ON TABLE app.organisation_notes TO pauseai_backoffice_app;


--
-- Name: COLUMN organisation_notes.happened_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(happened_on) ON TABLE app.organisation_notes TO pauseai_backoffice_app;


--
-- Name: COLUMN organisation_notes.private_to; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(private_to) ON TABLE app.organisation_notes TO pauseai_backoffice_app;


--
-- Name: TABLE organisations; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.organisations TO pauseai_backoffice_app;


--
-- Name: COLUMN organisations.name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(name),UPDATE(name) ON TABLE app.organisations TO pauseai_backoffice_app;


--
-- Name: COLUMN organisations.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind),UPDATE(kind) ON TABLE app.organisations TO pauseai_backoffice_app;


--
-- Name: COLUMN organisations.territory; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(territory),UPDATE(territory) ON TABLE app.organisations TO pauseai_backoffice_app;


--
-- Name: COLUMN organisations.website; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(website),UPDATE(website) ON TABLE app.organisations TO pauseai_backoffice_app;


--
-- Name: COLUMN organisations.private_to; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(private_to),UPDATE(private_to) ON TABLE app.organisations TO pauseai_backoffice_app;


--
-- Name: TABLE outside_links; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.outside_links TO pauseai_backoffice_app;


--
-- Name: TABLE people; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.full_name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(full_name) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.preferred_name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(preferred_name) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.province; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(province) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.town; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(town) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.languages; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(languages) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.pronouns; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(pronouns) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.availability; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(availability) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.how_heard; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(how_heard) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.stage; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(stage) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.owner_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(owner_id) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.next_action; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(next_action) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.next_action_due; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(next_action_due) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.skills_other; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(skills_other) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.interests_other; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(interests_other) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.arrived_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(arrived_on) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.arrival_channel_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(arrival_channel_id) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.summary; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(summary) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.country; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(country) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.origin_country; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(origin_country) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: COLUMN people.origin_province; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(origin_province) ON TABLE app.people TO pauseai_backoffice_app;


--
-- Name: TABLE person_events; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.person_events TO pauseai_backoffice_app;


--
-- Name: COLUMN person_events.person_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(person_id) ON TABLE app.person_events TO pauseai_backoffice_app;


--
-- Name: COLUMN person_events.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind) ON TABLE app.person_events TO pauseai_backoffice_app;


--
-- Name: COLUMN person_events.body; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(body) ON TABLE app.person_events TO pauseai_backoffice_app;


--
-- Name: COLUMN person_events.data; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(data) ON TABLE app.person_events TO pauseai_backoffice_app;


--
-- Name: COLUMN person_events.happened_on; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(happened_on) ON TABLE app.person_events TO pauseai_backoffice_app;


--
-- Name: TABLE settings; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.settings TO pauseai_backoffice_app;


--
-- Name: COLUMN settings.follow_up_days; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(follow_up_days) ON TABLE app.settings TO pauseai_backoffice_app;


--
-- Name: COLUMN settings.unresponsive_attempts; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(unresponsive_attempts) ON TABLE app.settings TO pauseai_backoffice_app;


--
-- Name: COLUMN settings.unresponsive_days; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(unresponsive_days) ON TABLE app.settings TO pauseai_backoffice_app;


--
-- Name: COLUMN settings.unassigned_alert_hours; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(unassigned_alert_hours) ON TABLE app.settings TO pauseai_backoffice_app;


--
-- Name: COLUMN settings.match_threshold; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(match_threshold) ON TABLE app.settings TO pauseai_backoffice_app;


--
-- Name: COLUMN settings.community_chats; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(community_chats) ON TABLE app.settings TO pauseai_backoffice_app;


--
-- Name: COLUMN settings.team_post_days; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(team_post_days) ON TABLE app.settings TO pauseai_backoffice_app;


--
-- Name: COLUMN settings.mailing_from_name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(mailing_from_name) ON TABLE app.settings TO pauseai_backoffice_app;


--
-- Name: COLUMN settings.mailing_reply_to; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(mailing_reply_to) ON TABLE app.settings TO pauseai_backoffice_app;


--
-- Name: TABLE people_attention; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.people_attention TO pauseai_backoffice_app;


--
-- Name: TABLE person_options; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.person_options TO pauseai_backoffice_app;


--
-- Name: COLUMN person_options.person_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(person_id) ON TABLE app.person_options TO pauseai_backoffice_app;


--
-- Name: COLUMN person_options.option_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(option_id) ON TABLE app.person_options TO pauseai_backoffice_app;


--
-- Name: TABLE person_sources; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.person_sources TO pauseai_backoffice_app;


--
-- Name: TABLE projects; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.projects TO pauseai_backoffice_app;


--
-- Name: COLUMN projects.name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(name),UPDATE(name) ON TABLE app.projects TO pauseai_backoffice_app;


--
-- Name: COLUMN projects.funder_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(funder_id),UPDATE(funder_id) ON TABLE app.projects TO pauseai_backoffice_app;


--
-- Name: COLUMN projects.description; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(description),UPDATE(description) ON TABLE app.projects TO pauseai_backoffice_app;


--
-- Name: COLUMN projects.active; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(active),UPDATE(active) ON TABLE app.projects TO pauseai_backoffice_app;


--
-- Name: TABLE receipts; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.receipts TO pauseai_backoffice_app;


--
-- Name: COLUMN receipts.id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(id) ON TABLE app.receipts TO pauseai_backoffice_app;


--
-- Name: COLUMN receipts.entry_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(entry_id) ON TABLE app.receipts TO pauseai_backoffice_app;


--
-- Name: COLUMN receipts.file_name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(file_name) ON TABLE app.receipts TO pauseai_backoffice_app;


--
-- Name: COLUMN receipts.content_type; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(content_type) ON TABLE app.receipts TO pauseai_backoffice_app;


--
-- Name: COLUMN receipts.byte_size; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(byte_size) ON TABLE app.receipts TO pauseai_backoffice_app;


--
-- Name: COLUMN receipts.sha256; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(sha256) ON TABLE app.receipts TO pauseai_backoffice_app;


--
-- Name: TABLE redirects; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.redirects TO pauseai_backoffice_app;


--
-- Name: COLUMN redirects.from_path; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(from_path) ON TABLE app.redirects TO pauseai_backoffice_app;


--
-- Name: COLUMN redirects.to_path; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(to_path),UPDATE(to_path) ON TABLE app.redirects TO pauseai_backoffice_app;


--
-- Name: TABLE site_feed_hidden_items; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.site_feed_hidden_items TO pauseai_backoffice_app;


--
-- Name: COLUMN site_feed_hidden_items.feed_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(feed_id) ON TABLE app.site_feed_hidden_items TO pauseai_backoffice_app;


--
-- Name: COLUMN site_feed_hidden_items.key; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(key) ON TABLE app.site_feed_hidden_items TO pauseai_backoffice_app;


--
-- Name: TABLE site_feed_items; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.site_feed_items TO pauseai_backoffice_app;


--
-- Name: TABLE site_feed_reads; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.site_feed_reads TO pauseai_backoffice_app;


--
-- Name: TABLE site_feeds; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.site_feeds TO pauseai_backoffice_app;


--
-- Name: COLUMN site_feeds.kind; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(kind) ON TABLE app.site_feeds TO pauseai_backoffice_app;


--
-- Name: COLUMN site_feeds.name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(name),UPDATE(name) ON TABLE app.site_feeds TO pauseai_backoffice_app;


--
-- Name: COLUMN site_feeds.url; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(url) ON TABLE app.site_feeds TO pauseai_backoffice_app;


--
-- Name: COLUMN site_feeds.source_url; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(source_url) ON TABLE app.site_feeds TO pauseai_backoffice_app;


--
-- Name: COLUMN site_feeds.removed; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(removed) ON TABLE app.site_feeds TO pauseai_backoffice_app;


--
-- Name: TABLE site_home_publication; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.site_home_publication TO pauseai_backoffice_app;


--
-- Name: COLUMN site_home_publication.revision_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(revision_id),UPDATE(revision_id) ON TABLE app.site_home_publication TO pauseai_backoffice_app;


--
-- Name: TABLE site_home_revisions; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.site_home_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN site_home_revisions.document; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(document) ON TABLE app.site_home_revisions TO pauseai_backoffice_app;


--
-- Name: TABLE site_languages; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.site_languages TO pauseai_backoffice_app;


--
-- Name: COLUMN site_languages.shown; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(shown) ON TABLE app.site_languages TO pauseai_backoffice_app;


--
-- Name: TABLE site_navigation_publication; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.site_navigation_publication TO pauseai_backoffice_app;


--
-- Name: COLUMN site_navigation_publication.revision_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(revision_id),UPDATE(revision_id) ON TABLE app.site_navigation_publication TO pauseai_backoffice_app;


--
-- Name: TABLE site_navigation_revisions; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.site_navigation_revisions TO pauseai_backoffice_app;


--
-- Name: COLUMN site_navigation_revisions.document; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(document) ON TABLE app.site_navigation_revisions TO pauseai_backoffice_app;


--
-- Name: TABLE site_notices; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.site_notices TO pauseai_backoffice_app;


--
-- Name: COLUMN site_notices.text; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(text),UPDATE(text) ON TABLE app.site_notices TO pauseai_backoffice_app;


--
-- Name: COLUMN site_notices.page_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(page_id),UPDATE(page_id) ON TABLE app.site_notices TO pauseai_backoffice_app;


--
-- Name: COLUMN site_notices.url; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(url),UPDATE(url) ON TABLE app.site_notices TO pauseai_backoffice_app;


--
-- Name: COLUMN site_notices.starts_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(starts_at),UPDATE(starts_at) ON TABLE app.site_notices TO pauseai_backoffice_app;


--
-- Name: COLUMN site_notices.ends_at; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(ends_at),UPDATE(ends_at) ON TABLE app.site_notices TO pauseai_backoffice_app;


--
-- Name: TABLE site_texts; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.site_texts TO pauseai_backoffice_app;


--
-- Name: COLUMN site_texts.language; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(language) ON TABLE app.site_texts TO pauseai_backoffice_app;


--
-- Name: COLUMN site_texts.published; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(published) ON TABLE app.site_texts TO pauseai_backoffice_app;


--
-- Name: COLUMN site_texts.spanish; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(spanish) ON TABLE app.site_texts TO pauseai_backoffice_app;


--
-- Name: COLUMN site_texts.text; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(text),UPDATE(text) ON TABLE app.site_texts TO pauseai_backoffice_app;


--
-- Name: TABLE staff; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT ON TABLE app.staff TO pauseai_backoffice_app;


--
-- Name: COLUMN staff.display_name; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(display_name) ON TABLE app.staff TO pauseai_backoffice_app;


--
-- Name: COLUMN staff.active; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(active) ON TABLE app.staff TO pauseai_backoffice_app;


--
-- Name: COLUMN staff.person_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(person_id) ON TABLE app.staff TO pauseai_backoffice_app;


--
-- Name: TABLE staff_roles; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT SELECT,DELETE ON TABLE app.staff_roles TO pauseai_backoffice_app;


--
-- Name: COLUMN staff_roles.user_id; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(user_id) ON TABLE app.staff_roles TO pauseai_backoffice_app;


--
-- Name: COLUMN staff_roles.role; Type: ACL; Schema: app; Owner: pauseai_backoffice_owner
--

GRANT INSERT(role) ON TABLE app.staff_roles TO pauseai_backoffice_app;


--
-- Name: TABLE accounts; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE auth.accounts TO pauseai_backoffice_auth;


--
-- Name: TABLE assistant_keys; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE ON TABLE auth.assistant_keys TO pauseai_backoffice_auth;


--
-- Name: COLUMN assistant_keys.last_used_at; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(last_used_at) ON TABLE auth.assistant_keys TO pauseai_backoffice_auth;


--
-- Name: TABLE passkeys; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE auth.passkeys TO pauseai_backoffice_auth;


--
-- Name: TABLE rate_limits; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE auth.rate_limits TO pauseai_backoffice_auth;


--
-- Name: TABLE session_step_ups; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE auth.session_step_ups TO pauseai_backoffice_auth;


--
-- Name: TABLE sessions; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE auth.sessions TO pauseai_backoffice_auth;


--
-- Name: TABLE telegram_link_codes; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE ON TABLE auth.telegram_link_codes TO pauseai_backoffice_auth;


--
-- Name: COLUMN telegram_link_codes.used_at; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(used_at) ON TABLE auth.telegram_link_codes TO pauseai_backoffice_auth;


--
-- Name: TABLE telegram_links; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE ON TABLE auth.telegram_links TO pauseai_backoffice_auth;


--
-- Name: TABLE two_factors; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE auth.two_factors TO pauseai_backoffice_auth;


--
-- Name: TABLE users; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE auth.users TO pauseai_backoffice_auth;


--
-- Name: TABLE verifications; Type: ACL; Schema: auth; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE auth.verifications TO pauseai_backoffice_auth;


--
-- Name: TABLE telegram_dialogs; Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE private.telegram_dialogs TO pauseai_backoffice_app;


--
-- Name: TABLE telegram_posts; Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE ON TABLE private.telegram_posts TO pauseai_backoffice_app;


--
-- Name: COLUMN telegram_posts.message_id; Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

GRANT UPDATE(message_id) ON TABLE private.telegram_posts TO pauseai_backoffice_app;


--
-- Name: TABLE telegram_updates; Type: ACL; Schema: private; Owner: pauseai_backoffice_owner
--

GRANT SELECT,INSERT,DELETE ON TABLE private.telegram_updates TO pauseai_backoffice_app;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: -; Owner: pauseai_backoffice_owner
--

ALTER DEFAULT PRIVILEGES FOR ROLE pauseai_backoffice_owner REVOKE ALL ON FUNCTIONS FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict schema


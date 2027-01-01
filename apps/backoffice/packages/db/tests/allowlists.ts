/**
 * Which runtime role may execute which function in `app`, `private` and `auth`, as "<role> <schema>.<function>(<args>)".
 * Adding an entry requires updating ADR-0002 (closed by default).
 */
export const EXECUTE_ALLOWLIST: readonly string[] = [
  'pauseai_backoffice_app private.accept_invitation(token_hash text)',
  'pauseai_backoffice_app private.anonymise_contact(contact uuid)',
  'pauseai_backoffice_app private.anonymise_person(person uuid)',
  // What the writing assistant's policies ask (ADR-0008), as staff_can and bot_can.
  'pauseai_backoffice_app private.assistant_can(VARIADIC roles app.staff_role[])',
  'pauseai_backoffice_app private.bot_can(VARIADIC roles app.staff_role[])',
  'pauseai_backoffice_app private.bot_candidates(arrival_name text, province text, phones text[], emails text[])',
  'pauseai_backoffice_app private.bot_people(scope text, query text, phones text[], emails text[], digits text)',
  'pauseai_backoffice_app private.bot_summary()',
  'pauseai_backoffice_app private.claim_person(person uuid)',
  'pauseai_backoffice_app private.current_aal()',
  'pauseai_backoffice_app private.current_channel()',
  'pauseai_backoffice_app private.current_user_id()',
  // Whether a translation is behind its original (ADR-0005 of the repository), an invoker, and the words it compares.
  'pauseai_backoffice_app private.content_words(version app.content_revisions)',
  // Outreach's private records (PLAN M5, step 6): a rights request's export and lookup, and a departed member's
  // records, for admins; sharing one's own private contact into a team one, for its own person.
  'pauseai_backoffice_app private.export_contact(contact uuid)',
  // Reading the site's feeds (content spec §3c, ADR-0002 §7): what there is to read and what it brought, outside any
  // actor, on the feeds' tables alone.
  'pauseai_backoffice_app private.feeds_to_read(only_feed uuid)',
  'pauseai_backoffice_app private.fold_name(input text)',
  'pauseai_backoffice_app private.hand_over_private(departed uuid, heir uuid)',
  'pauseai_backoffice_app private.import_csv(file_sha256 text, rows jsonb)',
  // The nightly look at the site's links to other sites (content spec §4, ADR-0002 §7), outside any actor: what the
  // site shows, here and below, for them to be found in, those to look at, and what each answered.
  'pauseai_backoffice_app private.links_to_check(links text[])',
  // Emails to members (ADR-0007): who may get one, as the admin sees them (an invoker), the press (admins), and
  // delivery's claim and close, outside any actor, which reach the queue alone.
  'pauseai_backoffice_app private.mailing_audience(people uuid[])',
  'pauseai_backoffice_app private.mailing_claim(token_hashes text[], daily_limit integer)',
  'pauseai_backoffice_app private.mailing_done(recipient uuid, outcome text, failure text)',
  'pauseai_backoffice_app private.merge_people(survivor uuid, merged uuid)',
  'pauseai_backoffice_app private.merge_private_contact(private_contact uuid, team_contact uuid)',
  'pauseai_backoffice_app private.pending_invitation(token_hash text)',
  'pauseai_backoffice_app private.private_records()',
  'pauseai_backoffice_app private.queue_mailing(mailing uuid, people uuid[])',
  // Receipts' files without a row (ADR-0006 decision 7): ids in, ids out, at the API's start, without an actor.
  'pauseai_backoffice_app private.receipts_without_row(ids uuid[])',
  'pauseai_backoffice_app private.record_feed_read(feed uuid, failure text, things jsonb)',
  'pauseai_backoffice_app private.record_link_checks(links text[], answers jsonb)',
  'pauseai_backoffice_app private.report_leave(person uuid, left_on date)',
  'pauseai_backoffice_app private.resolve_intake(intake_id uuid, decision text, target uuid)',
  'pauseai_backoffice_app private.rights_contacts(query text)',
  // The section a page is in and whether a page is under a theme (content spec §3d), both invokers.
  'pauseai_backoffice_app private.section_of(item app.content_items)',
  'pauseai_backoffice_app private.section_theme_used(theme uuid)',
  'pauseai_backoffice_app private.staff_can(VARIADIC roles app.staff_role[])',
  'pauseai_backoffice_app private.staff_person_suggestions()',
  'pauseai_backoffice_app private.submit_intake(source app.source_kind, external_id text, payload jsonb, decision text, target uuid)',
  'pauseai_backoffice_app private.team_card(person uuid)',
  'pauseai_backoffice_app private.team_unposted(chat bigint)',
  'pauseai_backoffice_app private.texts_with_links()',
  'pauseai_backoffice_app private.words_have_changed(version uuid)',
  // The census form's (ADR-0002 §7): its lists and greeting, and one answer at a time; nothing else.
  'pauseai_backoffice_public private.census_form(token_hash text)',
  'pauseai_backoffice_public private.submit_census(token_hash text, answer jsonb)',
  // What the site reads (content spec §6, ADR-0002 §7): what is published, the redirects, the menu, the notice, the
  // home page with what its feeds brought, and their pictures; and the pages' own.
  'pauseai_backoffice_public private.content_redirects()',
  'pauseai_backoffice_public private.current_notice()',
  'pauseai_backoffice_public private.feed_image(item uuid, version text)',
  'pauseai_backoffice_public private.published_content(content_path text)',
  'pauseai_backoffice_public private.published_doubts()',
  'pauseai_backoffice_public private.published_home()',
  'pauseai_backoffice_public private.published_images(images uuid[])',
  'pauseai_backoffice_public private.published_index(content_kind app.content_kind)',
  'pauseai_backoffice_public private.published_navigation()',
  'pauseai_backoffice_public private.published_page(page_path text)',
  'pauseai_backoffice_public private.published_pages()',
  // The languages it's offered in, and its short texts in one (ADR-0005 of the repository).
  'pauseai_backoffice_public private.site_languages()',
  'pauseai_backoffice_public private.site_texts(in_language text)',
  // The link at the end of an email to members (ADR-0007): its token says no to email, nothing else.
  'pauseai_backoffice_public private.unsubscribe(token_hash text)',
];

/** SECURITY DEFINER functions allowed in `app`, `private` and `auth` (ADR-0002). */
export const SECURITY_DEFINER_ALLOWLIST: readonly string[] = [
  'private.accept_invitation',
  // Erasure (personal data spec, rights): admins only, through the staff app.
  'private.anonymise_contact',
  'private.anonymise_person',
  // The writing assistant (ADR-0008): what its policies ask; and two triggers, reading the staff tables for Better
  // Auth's role and reaching `auth` for the app role, that keep its keys to active staff who write the pages.
  'private.assistant_can',
  'private.assistant_key_rules',
  'private.audit',
  'private.bot_can',
  // The bot's reads and acts, each checking its caller and channel itself (ADR-0004).
  'private.bot_candidates',
  'private.bot_people',
  'private.bot_summary',
  // The census form's two (ADR-0002 §7), for the public role alone.
  'private.census_form',
  'private.claim_person',
  // What the site reads (content spec §3b, §6), for the public role alone: published pages, the redirects, the menu
  // with those pages' addresses and the notice of the moment.
  'private.content_redirects',
  'private.current_notice',
  // Outreach's private records (PLAN M5, step 6), past the policies that hide them: for admins, a rights request's
  // export (recorded) and lookup by an exact email, phone or name, and a departed member's records, counted (never
  // shown) and handed to someone in outreach; for a private contact's own person, its merge into a team contact.
  'private.export_contact',
  // The site's feeds (content spec §3c): a picture for the public role alone; and for the app role outside any actor,
  // what there is to read and, further down, what a reading brought.
  'private.feed_image',
  'private.feeds_to_read',
  'private.hand_over_private',
  'private.import_csv',
  'private.keep_an_admin',
  // The nightly look at the site's links to other sites (content spec §4), outside any actor, here and further down:
  // those to look at, what each answered, and what the site shows, for them to be found in.
  'private.links_to_check',
  // Emails to members (ADR-0007): delivery's claim and close, outside any actor, on the queue alone; the press, for an
  // active admin through the staff app, which queues only whom the audience admits.
  'private.mailing_claim',
  'private.mailing_done',
  'private.merge_people',
  'private.merge_private_contact',
  'private.pending_invitation',
  'private.private_records',
  'private.published_content',
  'private.published_doubts',
  'private.published_home',
  'private.published_images',
  'private.published_index',
  'private.published_navigation',
  'private.published_page',
  'private.published_pages',
  'private.queue_mailing',
  // Which receipt files on the API's volume have no row (ADR-0006 decision 7): ids among those given, nothing else,
  // for the API's start, which has no actor to see the rows with.
  'private.receipts_without_row',
  'private.record_feed_read',
  'private.record_link_checks',
  'private.report_leave',
  'private.resolve_intake',
  'private.revoke_assistant_keys',
  'private.rights_contacts',
  // Sharing one's private contact or organisation with its history (PLAN R52): a trigger, as it's shared and only
  // when its person ticks it, makes its private timeline the team's; the timelines are append-only.
  'private.share_history',
  // Which languages the site is offered in (ADR-0005 of the repository), for the site: their codes alone.
  'private.site_languages',
  // And what its menu, home page and the like say in one of them, once published.
  'private.site_texts',
  'private.staff_can',
  // A team account's person, suggested by a shared email (PLAN M5): admins only, ids only, reaching `auth`.
  'private.staff_person_suggestions',
  'private.submit_census',
  'private.submit_intake',
  // The bot is the onboarding team's (ADR-0004): codes and links only for it, unlinked when the role or the
  // account goes. Triggers, reading the staff tables for Better Auth's role and reaching `auth` for the app role.
  'private.telegram_needs_onboarding',
  // The team group's posts (ADR-0004): without an actor, only what a post shows, of the last 48 hours' arrivals.
  'private.team_card',
  'private.team_unposted',
  'private.texts_with_links',
  'private.unlink_telegram',
  // The link at the end of an email to members (ADR-0007), for the public role alone: a "no" to email, nothing else.
  'private.unsubscribe',
];

/**
 * Policies that admit the Telegram bot (ADR-0004), as "<table> <policy>": each one names private.bot_can on purpose.
 * None: the bot reaches people only through the definer functions of migration intake (bot_people, bot_candidates,
 * submit_intake, claim_person, report_leave), which check the channel themselves and never return contact details.
 */
export const BOT_POLICIES: readonly string[] = [];

/**
 * Policies that admit the writing assistant (ADR-0008), as "<table> <policy>": each one names private.assistant_can on
 * purpose. The site's pages, home page, menu and short texts alone: it reads them, adds one, saves drafts and adds
 * pictures; it writes no publication, redirect or text that visitors see.
 */
export const ASSISTANT_POLICIES: readonly string[] = [
  'content_images assistant_insert',
  'content_images assistant_read',
  'content_items assistant_insert',
  'content_items assistant_read',
  'content_publications assistant_read',
  'content_revisions assistant_insert',
  'content_revisions assistant_read',
  'redirects assistant_read',
  'section_themes assistant_read',
  'site_home_publication assistant_read',
  'site_home_revisions assistant_insert',
  'site_home_revisions assistant_read',
  'site_navigation_publication assistant_read',
  'site_navigation_revisions assistant_insert',
  'site_navigation_revisions assistant_read',
  'site_texts assistant_insert',
  'site_texts assistant_read',
  'site_texts assistant_update',
];

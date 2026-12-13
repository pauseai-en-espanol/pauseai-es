# ADR-0007: Emails to members

- **Status:** Accepted (Dani, 2026-12-13: "yes", to this record with admins alone sending, D27). In scope by D26
  (Dani, 2026-12-12: "we want to be able to send emails to members based on criteria"). Specified in
  [member emails](../spec/member-emails.md); decision 5's job acts through two definer functions rather than a system
  actor's policies, as the spec found.
- **Date:** 2026-12-12; accepted 2026-12-13
- **Deciders:** Dani; drafted by Claude
- **Relates to:** [BRIEF](../BRIEF.md) G8, §2 (non-goals), §4, §5; [ADR-0001](0001-hosting-and-delivery.md) §2
  (jobs) and §6 (mail); [ADR-0002](0002-authorization-and-data-protection.md) (RLS, the second factor of the last 12
  hours, public surfaces); [personal data](../spec/personal-data.md) §3, §8b; [staff API](../spec/staff-api.md)

## Context

- **The need (Dani, 2026-12-12):** write to the people who match some criteria. The first: the newcomers who
  arrived up to a date, to tell them about an onboarding meeting. Later ones will choose by stage, place or "Canal
  de alta" the same way.
- **The brief rules it out today.** Its non-goals are "no bulk messaging" and "no newsletter or mass mailing", and
  its constraints "a person always sends" (§4; D8 for outreach). D26 brings emails to members in; outreach keeps D8,
  and the newsletter stays where it is.
- **Doing it by hand is the risk.** Membership of an organisation with a political aim can reveal political
  opinions (personal data §3). A list exported to a laptop, or one email with every address in it, is one slip into
  To or Cc from showing each recipient who else is a member.
- **Most of what it needs exists:**
  - the criteria: the filters of Personas and the Onboarding Pipeline (stage, owner, province and country, "Canal de
    alta", in the community, "Del equipo", "Fecha de alta");
  - the addresses: email identities, several per person, some verified ([onboarding §1](../spec/onboarding.md));
  - who said no: the census asks "Podéis escribirme por correo electrónico" and keeps the answer, dated, with its
    wording's version (`app.consents`, kind `email`);
  - the sender: the API's mailer sends plain text through the mail server by SMTP submission (ADR-0001 §6), and
    already writes RFC 8058's one-click unsubscribe headers;
  - jobs as CronJobs (ADR-0001 §2), a public app on a port of its own (the forms app, ADR-0002 §7), and the second
    factor of the last 12 hours for the riskiest actions (PLAN D23);
  - Mensajes' placeholders: `{nombre}`, with a version for someone without a name (PLAN M5, step 7).
- **Sending has a daily ceiling.** The mail server, and what it hands mail on to, limit how much goes out a day,
  shared with the rest of its mail. The numbers are the deployment's, in gitops: the app stays under a budget it is
  given, and a long list takes more than a day.
- **The law, as far as it is checked here (Dani decides):** the basis is the one personal data §3 sets, the
  association's activity with its members and regular contacts (GDPR art. 9(2)(d)). The rule on unsolicited email in
  Ley 34/2002 (LSSI, art. 21) concerns commercial communications, which the law ties to a commercial or professional
  activity; an association's notice to its own people about its own activity shouldn't be one. **Cited from memory:
  check it in the BOE before relying on it**, and whether asking for donations changes it. Either way, an easy way to
  stop the emails, in each one, is good practice, and the census's "no" is honoured.

## Options considered

Against the same criteria: where the member list lives, the risk of exposing it, honouring a "no", and what it
takes to build and run.

1. **Where it is done.**
   - (a) An admin exports the people (Personas' CSV) and writes from a mailbox with everyone in Bcc. No code, but the
     list sits on a laptop, a slip into To or Cc exposes it, a "no" depends on someone remembering it, and nothing
     records who was told.
   - (b) A hosted mailing service. Templates, bounces and statistics come with it, but the member list goes to a
     third party, open and click tracking are usually on by default, and erasure has to happen there too.
   - (c) A self-hosted list manager beside the backoffice. In our cluster, but a second copy of the list, with its
     own sign-in, roles and audit, a sync to keep honest, and another public app to patch.
   - (d) **A module of the backoffice.** One copy of the list, under the same RLS, audit log and erasure; the
     criteria and the answers are already there. The cost is building it, and bounces are read by a person.
2. **Who sends.** (a) Rules that send on their own (a welcome to each arrival, a reminder before a meeting). (b) **A
   person presses send for each email**, as the brief asks of everything that leaves the app.
3. **How it goes out.** (a) All at once, from the request that pressed send: simplest, but a list over the day's
   budget fails halfway, and the request waits on the mail server for minutes. (b) **A queue in the database,
   delivered within a daily budget**, started by the press and carried on by a job.
4. **The format.** (a) HTML from a designed template: it brings remote images and the temptation to track, and is
   harder to make accessible in every mail client. (b) **Plain text**: what the mailer sends today, read the same
   everywhere and by screen readers, with nothing to track.
5. **Stopping them.** (a) Reply and ask. (b) **One-click unsubscribe** in the headers and a link at the end,
   recorded as the person's answer.

## Decision

1. **A module of the backoffice, "Correos"** (1d), in the Onboarding group of the menu, built like the rest: tables
   in `app` under RLS through `private.staff_can`, grants, the audit trigger, stamps, `personal data` comments, an
   entry in the RLS matrix and a mutation for each rule; every string in `packages/i18n`; states said in words, never
   by colour alone. It writes to people (`app.people`), newcomers and members alike, never to outreach contacts (D8
   stands), and it is not a newsletter.
2. **A person sends, every time** (2b). Nothing sends on a rule or a schedule. An email goes out only after an admin
   has seen who gets it and pressed "Enviar a N personas", and that press wants the second factor of the last 12
   hours (D23). Admins alone write and send (D27).
3. **Who gets it: criteria, then a list frozen at the press.**
   - The criteria are the filters Personas and the Onboarding Pipeline already have, with several stages at once and
     "Fecha de alta" as a range. A new one is added when a real email needs it. With a range set, someone whose
     "Fecha de alta" nobody knows is left out unless the admin includes them.
   - **Always left out**, whatever the criteria, by the database function that freezes the list (the screen only
     says so): an anonymised person; Baja and Descartado; someone without an email; someone whose latest answer to
     email is no (the census's, or an unsubscribe).
   - One address per person: a verified one before the rest, then the oldest. Lists show names, never addresses (the
     staff API's rule).
   - The preview says how many get it and who (by name), how many are left out and why ("Sin correo: 9", with a link
     to them in Personas, to reach by WhatsApp), and when the last will go at the day's budget.
   - Pressing send writes one row per recipient naming the person and the identity, never a copy of the address.
     When a row's turn comes, it is skipped if the address was removed, or the person unsubscribed, left (Baja) or
     was erased meanwhile.
4. **What it says: plain text** (4b). A subject and a body written in the page, with `{nombre}` and its version for
   someone without a name, as in Mensajes; anything else in braces is refused. The app adds the end, which can't be
   edited: why they get it, the unsubscribe link, the privacy notice. Links are left as written: no tracking, no
   rewriting, no images. From: the sender's address, as "{whoever pressed send} vía {the association}" (PLAN R103:
   nobody sends in someone else's name); Reply-To: an address someone reads, from Ajustes, changeable for each email.
   "Enviarme una prueba" sends it to the admin's own address first, marked as a test.
5. **How it goes out: a queue, within a budget** (3b).
   - The press starts delivery from the API at once. An hourly CronJob, from the API's image, as `app` without an
     actor, through two definer functions that reach only the queue (one claims what the budget allows, one closes
     what was sent), carries on what the budget left and retries.
   - The budget is configuration: at most `MAILING_DAILY_LIMIT` member emails in any 24 hours, `MAILING_PER_RUN` at a
     time, with a pause between them. Gitops sets them under what the mail server and its relays allow; the chart's
     defaults are low.
   - **A sender of its own** when configured (`MAILING_SMTP_URL`, `MAILING_FROM`): a mailbox for these emails alone,
     so they never use up what invitations and password links need. Without it, the backoffice's one sender.
   - **At most once.** A row is claimed in the database before its email is handed over, so the API and the job never
     send it twice. Handed over: sent, with the time. Refused for good (5xx): failed, with the code, never the
     message. Refused for now (4xx, no connection): tried again at the next run, three times at most. Claimed and
     never confirmed (a crash): "Sin confirmar", never sent again.
   - Once send is pressed, the subject and the body can't change. "Detener" stops what hasn't gone.
   - An email whose admin is no longer an active admin stops at the next run.
   - Bounces arrive in the sender's mailbox, where a person reads them (D3: the app reads no mailbox).
6. **What it leaves behind.**
   - Each person's history gets "Correo: «asunto»" on the day it went, so onboarders see who was told. It is not a
     contact attempt: the Panel's time to first contact still counts what onboarders did.
   - The page lists every email: who wrote it and who sent it, the criteria, the counts (sent, failed, skipped, still
     to go), and who got it.
   - The team group, when there is one (D11), hears that an email went out, to how many and by whom: no names of
     recipients.
   - A person's export includes the emails they were sent; erasure removes their rows, and the history's words go as
     they do today.
7. **Stopping them** (5b). Every email carries `List-Unsubscribe` with `List-Unsubscribe-Post` (RFC 8058), and a link
   at the end, to a page of the forms app. One press records the person's answer to email as no, dated, with where it
   came from; the page doesn't say who they are. The token is one per recipient, 32 random bytes kept as their
   SHA-256; it travels in the URL, not the fragment, because mail providers post to it, and logs redact it. It works
   for as long as the person's record exists. The API serves it on the forms port, as `public`, through one definer
   function that does nothing else. Staff see "No quiere correos" on the person's page and as a filter, and change it
   only at the person's request.

## Consequences

- **Easier:** the first use, inviting the newcomers to an onboarding meeting, is one screen; each later email reuses
  the same criteria; the list never leaves the app; a "no" is kept once and honoured by every email after it; the
  history says who was told what.
- **Harder:** a new public route and a definer function for `public` (ADR-0002 §2 and §7, amended when built); a
  job; one more action wanting the second factor (D23's list); the screens, the queue and the forms app's page to
  build and test.
- **Risks accepted:**
  - A taken-over admin account could write to every member from the association's address. The second factor of the
    last 12 hours, the team group's notice, the audit log, the daily budget (which also caps how many get it before
    someone notices) and "Detener" limit it.
  - These emails share the domain's reputation with invitations and password links: one that many mark as spam hurts
    both. Plain text, a clear reason at the end and one-click unsubscribe keep complaints down; a sender of its own
    keeps the daily counts apart.
  - Bounces are read by hand, so a dead address is tried again by each email until someone removes it.
- **Dani's calls before the first email:** that the basis and the LSSI read as above; whether those who never
  answered the census get them (recommended: yes, they gave their address to join); the wording of the end; and that
  whoever carries the emails beyond the association's own servers is a processor the privacy notice names (GDPR art.
  13.1.e and 28), which already applies to invitations and password links.
- **Revisit:** onboarding sending (D27, if the team asks); emails routinely over the day's budget (a larger
  allowance, in gitops); bounces handled by the app; a press for later ("send at 9:00", still pressed by a person);
  HTML.

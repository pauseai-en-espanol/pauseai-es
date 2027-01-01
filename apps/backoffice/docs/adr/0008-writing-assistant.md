# ADR-0008: A writing assistant for the site's pages

- **Status:** Accepted in outline (Dani, 2026-12-27: "make sure the MCP is ready so that you can regenerate the content
  the right way"), as one that reads the pages, saves drafts and never publishes. The details below are this record's.
  Amended 2026-12-28: it reads the doubts too, and saves drafts of them ([content](../spec/content.md) §3d); and it adds
  pictures to the library, for its drafts to have them (Dani: "quiero que pueda subir imágenes y que genere el borrador
  con ellas"). Amended 2026-12-31: its drafts say an AI had a hand in them ([content](../spec/content.md) §3e); and it
  saves drafts of the home page and of the menu with the footer too (Dani, asked whether it may, with publishing still
  a person's alone: yes); and drafts of the translations, as the site's languages were agreed (pauseai-es ADR-0005,
  point 5). Amended 2027-01-01: a doubt is a page like any other ([content](../spec/content.md) §3d), so `save_draft` saves
  what `save_doubt` did
- **Date:** 2026-12-27
- **Deciders:** Dani; drafted by Claude
- **Relates to:** [BRIEF](../BRIEF.md) §4; [ADR-0002](0002-authorization-and-data-protection.md) (channels, RLS, public
  surfaces, amended with this); [ADR-0004](0004-telegram-bot.md) (the bot, the other narrow channel);
  [content](../spec/content.md); [personal data](../spec/personal-data.md) §10; PLAN D10, R109

## Context

- **The need:** the site's pages move into the backoffice, 17 of them kept or rewritten from the current site, and are
  then kept up to date. The people who write them do it with an AI assistant, and copy its text into the editor by hand.
- **D10 said no MCP server for now** (Dani, 2026-10-16), until the association agrees to send personal data to a model's
  provider. The pages are written to be public, so an assistant that reaches them and nothing about anyone needs no such
  agreement. D10 stands for everything else.
- **MCP** (Model Context Protocol) is how Claude, and most other assistants, use a service's tools. Its official
  TypeScript SDK (`@modelcontextprotocol/server` 2.6.0, checked on npm on 2026-12-27) serves it over HTTP without
  sessions, to clients of its older versions too.
- **What can go wrong:** a key copied to a laptop leaks; a page's text, or a source the assistant reads, tells it to do
  something its person didn't ask for; an assistant writes something false. The answer to all three is the same: what it
  can do is small, undone by not publishing, and a person reads every page before visitors do.

## Options considered

Against the same criteria: what a leaked key or a misled assistant can do, what a person has to do, and what it takes to
build and run.

1. **How the texts get in.**
   - (a) By hand, as now. Nothing to build; seventeen pages, and every change after, copied across.
   - (b) A script that writes to the database, as [content](../spec/content.md) §7 planned. It serves the move and
     nothing after it, and runs with an admin's access in production.
   - (c) **An MCP server with tools for the pages alone.** It serves the move and the upkeep, by whoever writes.
2. **Who it is.**
   - (a) An account of its own. Every draft would be "the assistant's", whoever asked for it.
   - (b) **Its person, through a channel of its own**, as the bot is. Drafts carry the person's name, and say an
     assistant wrote them; the channel closes everything else, whatever that person's roles.
3. **How it proves it.**
   - (a) OAuth, the protocol's own way: an authorization server, consent pages, client registration and refresh tokens,
     to connect a handful of programs. It is what claude.ai's connectors need, which this doesn't serve.
   - (b) **A key its person makes in Ajustes**, sent as a bearer token. Claude Code and most programs take one.
4. **Whether it publishes.** (a) If its person may. (b) **Never.** A person reads each page first.
5. **How a picture gets in** (2026-12-28).
   - (a) By a person, in the backoffice, as since C4: each picture of each page is then two people's work, or one's
     twice.
   - (b) In a tool's call, as base64: a photo is millions of characters, which the model would have to write out.
   - (c) From an address the assistant gives and the API reads: the API would then call wherever a text says, and a
     picture on someone's laptop has none.
   - (d) **To an address of its own, asked for with a tool**, which the assistant's program sends the file to. It needs
     a program that can run a command, as those that write the pages with files at hand are.

## Decision

1. **An MCP server in the API, at `/api/mcp`** on the staff host. No new deployable, port or host. It keeps no
   session: each request stands alone.
2. **Thirteen tools:** `list_pages`, `read_page`, `save_draft` and, since 2026-12-28, `list_images` and `add_image`;
   and, since 2026-12-31, `read_home`, `save_home`, `read_menu` and `save_menu`, and `read_translation`,
   `save_translation`, `read_texts` and `save_texts`. Nothing publishes, moves, withdraws or deletes, and nothing
   reaches the notices, the redirects or the feeds. Its instructions say how the site's pages are written, with every
   block (a test keeps them complete).
3. **A third channel, `assistant`** (`app.channel`), with its own helper, `private.assistant_can`, true only through it,
   at aal 2, for an active staff member who holds one of the roles. `staff_can` and `bot_can` stay false there, so the
   assistant is closed to everything by default, as the bot is. Policies open to it, on purpose:
   - `content_items` and `content_revisions`: read and added to by `redaccion` or
     `publicacion`; a revision only without a byline. A page's cover is one more field of its draft, and a version that
     says nothing of it keeps the one it had. A revision never says that people wrote it alone, translated it or read it
     through: a constraint of the table refuses it, whosever role it is (PLAN R136);
   - `content_publications` and `redirects`: read, to say what visitors see and which addresses are taken;
   - `section_themes`: read, to save a page under one of its section's that is there. It adds, renames and removes none:
     a person does;
   - `site_home_revisions` and `site_navigation_revisions` (2026-12-31): read and added to, by either role; and
     `site_home_publication` and `site_navigation_publication`, read, to say which version visitors see. It doesn't see
     the feeds the home page takes its news from: a draft keeps those there were, and one with another is refused;
   - `site_texts` (2026-12-31): read, and written while a draft: what visitors read is a person's to change, and so is
     taking a draft away. A page's translation is an item of its own, so the first of these is all it
     needs;
   - `content_images`: read and added to, for a draft to have one. It learns what is seen in each, its size and whether
     it says whose it is, never whose nor who added it, and doesn't get the picture itself. It describes none anew and
     deletes none: a person does.
4. **Who wrote what:** each revision, the home page's and the menu's included, and each picture keeps the channel it
   came through (`channel`, stamped), and the staff app shows "con su asistente" beside its person's name. The audit log
   keeps the channel too.
   What is in the menu or the home page is on every visitor's way, and one link changed in it is easy to miss: so, since
   2026-12-31, their editors list what publishing the latest version would change on the site, in words, with every
   address, whoever saved it ([content](../spec/content.md) §3b, §3c), as a page's Cambios does.
5. **No personal data.** The assistant never gets a byline, nor who saved a version. A signed page is read without its
   byline, and saving over one is refused, so the byline isn't lost: a person does it.
6. **Nobody's work is overwritten:** a save names the revision it started from, and is refused if there's a newer
   one. Every version is kept in any case.
   A translation's save names the version in Spanish it was made from too, and is refused if the site shows another
   since; its answer says which links, pictures and blocks aren't as in Spanish. A short text's says what it was.
7. **Keys** (`auth.assistant_keys`):
   - made in Ajustes by whoever writes the pages, with a second factor of the last 12 hours (PLAN D23), five at most;
   - 256 random bits, shown once, kept as their SHA-256;
   - 90 days at most, which the database enforces, and revoked at any time;
   - gone at once when their person loses both roles, is deactivated, resets their password, or has their authenticator
     reset. A request reads the person's roles afresh every time, so there's no gap in between.
8. **The door:** the key is checked before the body is read. A request with an `Origin` is refused, so no browser gets
   in, and cookies are never looked at. 240 requests a minute per address, counted before the key is looked up, under a
   ceiling of the gateway's (`rateLimit.assistant`). Bodies up to 1 MB. The key is never logged, nor passed on to the
   protocol's library.
9. **A picture's own door** (2026-12-28), `PUT /api/mcp/images?ticket=…`: `add_image` takes what is seen in the picture
   and, since 2026-12-29, whose it is, as its person tells it, and answers with this address, for one file, once and
   within ten minutes.
   - The ticket, 256 random bits, stands in the place of the key, which the program that has it doesn't show the model.
     It's kept in memory (the API runs as one copy), taken before the body is read, and in the address's query, which no
     log of the API's keeps.
   - The same limit by address as the key's, no browser, 20 MB at most, and 100 pictures an hour for each person.
   - Their roles are read again as it arrives, and the row is written through the assistant's channel, so the policy
     decides here too.
   - The file is drawn anew, as one a person uploads ([content](../spec/content.md) §3): what isn't a picture is
     refused, and nothing hidden in one is kept.

## Consequences

- **Easier:** the move of the current pages, and any change after it, from the assistant someone already uses. Another
  tool for the pages is a function and, if it needs more, a policy.
- **Harder:** a third channel in every new policy's review; a library to keep up to date, on a protocol still changing.
- **Risks accepted:**
  - A leaked key reads the pages' drafts and saves more of them, for 90 days at most, or until it is revoked. Drafts are
    texts meant to be public.
  - The key opens the way in without a second factor each time: that is what it is for.
  - What a page says goes to the assistant's provider, whom its person chose. Nobody should put in a draft what can't
    be public, which was so already.
  - An assistant writes convincing mistakes. The person who publishes answers for the page.
  - A misled assistant could send a link of the menu, or a button of the home page, somewhere else. It stays a draft,
    its person's editor lists the address that changes and that an assistant saved it, and what the site showed before
    is a version to publish again.
  - A picture may be someone's face, or someone else's work. The tool asks for those its person gave or chose, and the
    library says which ones an assistant added; the person answers for them, and nobody outside the team sees one until
    a page that has it is published. Whoever finds one that shouldn't be there deletes it.
  - An address given to a picture works for its ten minutes though the key is revoked meanwhile, unless its person no
    longer writes the pages.
- **Revisit:** OAuth, if someone wants it from claude.ai or a phone. Anything about people needs D10 decided first, and
  a record of its own.

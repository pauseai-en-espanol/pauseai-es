# ADR-0009: Translating the site's texts with Claude

- **Status:** Accepted in outline (Dani, 2026-12-31, "go for it" to the repository's
  [ADR-0005](../../../../docs/adr/0005-languages-of-the-site.md), whose point 5 this carries out). The details below
  are this record's
- **Date:** 2026-12-31
- **Deciders:** Dani; drafted by Claude
- **Relates to:** the repository's ADR-0005; [ADR-0002](0002-authorization-and-data-protection.md);
  [ADR-0003](0003-application-stack.md) (a new dependency); [ADR-0008](0008-writing-assistant.md);
  [content](../spec/content.md) §3f; PLAN D10, R142

## Context

- **The need:** 45 pages and doubts and some 130 short texts, in three languages, by a few volunteers, and again each
  time the Spanish changes. Dani, of automatic translations: "maybe offered but overrideable".
- **D10** keeps personal data from any model's provider until the association agrees. The site's texts are written to be
  public and have nothing about anyone, so it doesn't stand in the way, as it didn't for ADR-0008.
- **Facts checked** on 2026-12-31 in Anthropic's documentation:
  - Claude Opus 5.6 costs $4 and $20 for each million tokens in and out. A page is cents; the whole site in three
    languages, a few dollars.
  - It keeps what it's sent for 30 days, for safety, and doesn't work for organisations that ask for less.
  - Its safety filters can refuse a harmless text, and the site's are about AI risk. The request can name a fallback,
    which answers instead.
  - A workspace can have a monthly spend limit, past which every request is refused.
- **How long it takes:** a long page takes minutes. The staff app gives up on the API after seconds, and so do gateways.

## Options considered

1. **Who translates.**
   - (a) A translation service. Cheaper by the letter, but it knows nothing of the site: not how it says things already,
     nor what a block or a link's address is, nor how to change one sentence and leave the rest.
   - (b) **Claude, from the API.** It takes instructions, and answers in a shape the code can check.
   - (c) The writing assistant (ADR-0008) alone. It needs no key, but each person needs a program of their own.
2. **What happens to the answer.**
   - (a) It's saved as a draft. Then every try is a version kept for good, and somebody's words can be replaced before
     they've seen by what.
   - (b) **It fills the editor,** unsaved, and can be undone.
3. **How a translation is brought up to date.**
   - (a) Claude writes it whole again, told to leave the rest. It rewords here and there, and nobody notices.
   - (b) **Claude says which pieces to replace with what,** and the code replaces only those.

## Decision

1. **`src/translating/` in the API,** the only code that talks to Anthropic, through its official SDK
   (`@anthropic-ai/sdk`), with `claude-opus-5-6` and the documented fallback for refusals. It's on when there is
   `ANTHROPIC_API_KEY`; without it there's no button.
2. **What is sent:** the Spanish text of a page or a doubt, its translation when there is one, how the site already says
   its titles and menu entries, and instructions on the language. Never a byline, who asks, or anything from outside the
   site's content: the API reads the originals from the database, through the asker's own access, and leaves out of the
   short texts whatever isn't one of the site's.
3. **Who may ask:** whoever writes the pages (`redaccion`, `publicacion`), as with every other change to them.
4. **It saves nothing.** The answer goes to the editor's fields, labelled «Traducido con IA», for a person to read,
   correct, save and publish.
5. **The answer isn't trusted:**
   - It comes in a fixed shape, and is checked again when it arrives.
   - Its headings, links, pictures and blocks must be the original's. If they aren't, it's asked once more, told what is
     wrong; if they still aren't, the editor says so.
   - Bringing one up to date, each piece to replace must be in the translation exactly once; if not, it's asked once
     more, and then nothing is changed.
   - What the site refuses in any text (HTML, unknown blocks), it refuses here too.
6. **It runs apart from the request:** asking gives an id, and the browser asks for it until it's there. They're kept in
   memory for 15 minutes, since the API runs as one copy; one lost to a restart is asked for again.
7. **Limits:** three at once for each person, 120 an hour for everyone, and the key's own monthly limit, set in the
   Console. A key is for this alone, in a workspace of its own.
8. **When it fails,** the person reads why. What somebody has to fix (a bad key, the limit reached) also goes to error
   tracking, with neither the text nor the key.

## Consequences

- **Easier:** a page in another language is a matter of reading it instead of writing it, and what changes in Spanish is
  followed in minutes.
- **Harder:** one more provider, key and bill; and an SDK that changes often, kept in one file for that.
- **Risks accepted:**
  - A translation that reads well and is wrong. A person reads it first, and the label says when nobody has said they
    did. The Basque is the likeliest to have mistakes.
  - Drafts reach Anthropic before they're public, and are kept there for 30 days.
  - A text of the site's that gives Claude orders: at worst it spoils a translation, which a person reads.
- **Revisit:** if anything about a person is ever to be translated (D10 comes first), or if the API runs as more than one
  copy.

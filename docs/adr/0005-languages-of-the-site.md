# ADR-0005: The site in Catalan, Galician and Basque

- **Status:** Accepted (Dani, 2026-12-31)
- **Date:** 2026-12-31
- **Deciders:** Dani; drafted by Claude
- **Relates to:** [PLAN](../PLAN.md) D6, D12; [ADR-0003](0003-site-content.md) (the site's content) and
  [ADR-0004](0004-technology-and-conventions.md) ("Spanish only… No translation pipeline"), which this changes; the
  backoffice's ADR-0008 (the writing assistant) and its content spec §3e (how a text was made)

## Context

- Dani, 2026-12-31: "multi language: at least all co-official languages in Spain"; "english not in scope right now";
  of automatic translations, "maybe offered but overrideable"; "tagging should apply to a translation"; and "if we make
  a change in spanish (as I foresee happening) will there be a warning to review/update rest of translations?"
- **What there is to translate:** 45 pages and doubts, about 26,000 words, changed often; the menu, the footer, the
  home page, the notices and the images' descriptions, all edited in the backoffice; and 56 texts in the site's code.
- **What went wrong before:** the current site translates everything from English by itself, so nobody answers for what
  it says, and D6 dropped that.
- Each version of a text already says how it was written and translated.

## Options considered

1. **Translate each page as it's asked for,** by a service or in the visitor's browser. Nothing to keep, but nobody
   reads it before it's public, it can't be corrected, and search engines don't find it.
2. **Fields for each language in every version of a page.** One item for all, but a comma changed in Galician makes a
   new version of the Spanish, and the four can't be published apart.
3. **A translation is a page of its own that knows which one it translates,** and from which version. The editor, the
   preview, «Cambios», the images, publishing, the addresses that redirect and the audit log work as they are.

## Decision

Option 3.

1. **Languages:** Spanish, the original of everything; Catalan (shown as «Català / Valencià», one text for both),
   Galician and Basque. Another one is a change of code, since the site's own words are needed in it. The backoffice
   stays in Spanish.
2. **Addresses:** the Spanish ones don't change. The others start with their language and are in it: `/propuesta`,
   `/ca/proposta`, `/gl/proposta`, `/eu/proposamena`. Each page tells search engines which are its translations.
3. **A translation** is an item with its language and the item it translates, one for each language. Each of its versions
   keeps the Spanish version it was made from.
4. **When the Spanish changes,** its translations are out of date from the moment the change is published:
   - Páginas says «por actualizar» beside each, with how many there are, and before the Spanish is published its screen
     says which translations it will leave behind.
   - The translation's editor shows what changed in Spanish since, beside the text to correct.
   - It's saved again as made from the new Spanish version, corrected or, if the change doesn't affect it (a comma),
     as it was: whoever saves it ticks «La traducción ya recoge estos cambios». Saving without the tick leaves it behind.
   - Until then the site goes on showing it, with a line that says the Spanish one is newer and leads to it.
   - Only words count: a new cover, theme or label leaves no translation behind.
5. **«Traducir con IA»** is offered, and never happens by itself. It makes a draft, which says «Traducido con IA», and
   a person corrects, publishes or discards it. On a translation there is already, it changes only what changed in
   Spanish and keeps every word people wrote elsewhere; it asks before replacing a whole text that people have edited.
   It's the API that asks Claude, with the site's texts and nothing about anyone. Without its key there is no button,
   and the writing assistant can save the same drafts.
6. **Short texts** (the menu, the footer, the home page, the notices, the themes and the images' descriptions) aren't
   copied for each language: their translations are kept by their Spanish words. So the menu is arranged once for all;
   and one whose Spanish changes has no translation until someone gives it one, which a list of what is missing says.
   Until then it's in Spanish, marked as such for screen readers.
7. **What isn't translated** isn't hidden: its links lead to the Spanish page, saying it's in Spanish. A language is
   offered to visitors only once someone turns it on.
8. **Left as they are:** news, videos and events, in the language they were published in, and Global's join form.

## Consequences

- **Easier:** a language can grow page by page, each published when it's ready, and nobody has to remember what a
  change in Spanish leaves behind.
- **Harder:** every change in Spanish asks for three more. Whoever publishes sees them pile up if nobody takes them on.
- **Cost:** translating the whole site once is a few dollars of Claude's API, and each later change cents; the key has a
  monthly limit.
- **Risk:** an AI's Basque is likelier to have mistakes than its Catalan or Galician. The label says when nobody has
  read it through; who reads each language is still to be found.
- **Revisit:** if a page needs to say something different in one language, or if English is wanted.

## Building it

Each step is shown before it goes live:

1. The model: languages, translations and the version each was made from, with their rules and tests.
2. The backoffice: a page's languages, its translation beside the Spanish, and what is out of date.
3. The site: addresses, the language button, the line on an old translation, and its own words in each language.
4. The short texts.
5. «Traducir con IA».

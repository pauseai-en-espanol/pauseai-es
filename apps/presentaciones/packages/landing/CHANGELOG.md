# @pauseai-es/landing

## 1.4.1

### Patch Changes

- af59158: Dependencies bump

## 1.4.0

### Minor Changes

- 29bdbbb: The presentations' page has the website's look, each talk's first slide on its card, and its own typefaces. The slides
  of "IA, Ética, y la Ausencia de Esta" weigh a sixth, so it opens sooner

## 1.3.1

### Patch Changes

- 5ca72f1: The pictures of shared links have the slides' own typefaces wherever the image is built.

## 1.3.0

### Minor Changes

- 918d83a: A link to the presentations, or to one of them, shows a picture when it's shared: the latest talks' first slides, or the
  talk's title and date, drawn anew in each release.

## 1.2.3

### Patch Changes

- 8744575: Dependencies bump

## 1.2.2

### Patch Changes

- 0f262ee: Dependencies bump
- 1cdd1fd: Dependencies bump

## 1.2.1

### Patch Changes

- 98e33c8: Dependencies bump

## 1.2.0

### Minor Changes

- 021af91: «AI 2027, año y medio después» in English, Catalan, Galician and Basque.
- 419647b: The Hugging Face case, for MEPs, in English, Catalan, Galician and Basque.
- 4eb570f: «Verano 2026: de la especulación a los hechos» in Catalan, Galician and Basque.
- 662b35e: The Euronova talk on AI outside the sandbox in Catalan, Galician and Basque.
- 4f7a839: «Mythos y Glasswing» in Catalan, Galician and Basque.
- 58b1209: The Aula de Mayores +55 talk (Universidad de Málaga) in Catalan, Galician and Basque.
- eabb8db: «IA, ¿Nuestra última invención?» in English, Catalan, Galician and Basque.

## 1.1.0

### Minor Changes

- 92f2d04: «Mythos, Fable y GPT-5.6» in Catalan, Galician and Basque.
- 486209e: "IA; Ética, y la Ausencia de Esta" in English, Catalan, Galician and Basque: titles, speaker notes and the landing's
  card (its slides are images with the Spanish text in them).
- d1f516b: «IA y Cultura» (IES Felo Monzón) in English, Catalan, Galician and Basque.
- de8f1da: The Fundación Albor pharmacy talk in English, Catalan, Galician and Basque.
- 18f3d80: The Fundación Albor radiology talk in English, Catalan, Galician and Basque.
- 134a481: The landing in five languages, one page each: Spanish at /presentaciones/, English, Catalan, Galician and Basque at
  /presentaciones/<lang>/, with a language switcher; each card shows the talk in the page's language, or in Spanish,
  saying so. A presentation in a language without its own recording shows the Spanish one, saying it's in Spanish.
- 773be54: The Café dEspacio talk in English, Catalan, Galician and Basque.
- 153e102: The AIPSRC reading club talk in Catalan, Galician and Basque.

### Patch Changes

- b3fa439: Every presentation links the shared Slidev addon instead of a copy of it, so the image builds them with the addon's
  components and `build-deck`, and a change to the addon reaches the presentations without reinstalling.
- 76846b8: The presentations move into pauseai-es (docs/PLAN.md, phase 5): the first image built there, from the same
  presentations in their new place, the repository's root as its build context; `pnpm build` builds a presentation in
  every language it has.
- 409b4d6: Five presentations' slides move into slides/es/, as the others', so each language has its own folder; nothing they
  show changes.
- 815f396: Six presentations declare they're in Spanish (`lang: es`), so their pages say so to browsers and screen readers.

## 1.0.21

### Patch Changes

- a8428d7: Dependencies bump

## 1.0.20

### Patch Changes

- e05a1ab: Dependencies bump

## 1.0.19

### Patch Changes

- acd60f1: Dependencies bump

## 1.0.18

### Patch Changes

- f4b6db3: Mythos, Fable y GPT-5.6 (iaS): link to the YouTube recording on the landing card and the title slide.

## 1.0.17

### Patch Changes

- cf45c33: Updates
- e52caf0: Dependencies bump

## 1.0.16

### Patch Changes

- 820adc2: Verano 2026 (Charlas PauseAI): English version of the slides at `/en/`, with English QR codes and the English edition of the book. Fixes in both versions: the OpenAI reports in Sources run to October 20, the AISI note gives both dates (incident and report), the Gemini Argon figure is credited to Google's safety report, «Sabían que no debían» says "during that period" as METR does, and the notes of «Es una carrera» mention its click.

## 1.0.15

### Patch Changes

- 28560a1: Recording links on the landing cards and the decks' title slides are icons (YouTube, Spotify, iVoox) instead of text.

## 1.0.14

### Patch Changes

- f293d12: Talks can link to their recording (YouTube, Spotify, iVoox) from `grabacion` in `presentation.json`: the landing shows the links on the talk's card and the shared `<Grabacion />` component shows them on a deck's title slide. Verano 2026 (Charlas PauseAI) carries the component; nothing shows until its links are added.
- 8dd3334: Verano 2026 (Charlas PauseAI): link to the YouTube recording on the landing card and the title slide.
- 3082990: Tooling for the Charlas PauseAI videos: `pnpm video` (cuts editor, frame, title and end cards, subtitles, chapters and podcast audio), YouTube thumbnails in `pnpm card`, and a background per talk (`fondo` in `presentation.json`). Nothing changes on the site.

## 1.0.13

### Patch Changes

- 9f0e37d: Node.js 26.12.1 (images on node:26.12.1-alpine), the October 21 security release.

## 1.0.12

### Patch Changes

- 968ba10: Verano 2026 (Charlas PauseAI): the opening no longer reveals that Amodei said the swarm quote; the answer comes in block 4.

## 1.0.11

### Patch Changes

- 0f0920b: Verano 2026 (Charlas PauseAI): the opening quote now reads «un enjambre [de agentes de IA]», «Lo que se predijo» asks the audience to count silently, «Se organizaron» shows 1,200 agents, then the 700 attackers, then the messages, and «El caso Hugging Face» and «Tareas imposibles, sin querer» lose their last click, «Por el grupo» and «El ataque» go down to two clicks, and «Sabían que no debían» says 3 agents considered alerting a human, the Tencent fleet slide is hidden, and «Cuatro casos más, todos de junio» drops its click and says the models were internal, «Lo que tardaron en contarlo» no longer overflows, and the maths slide is retitled «Capacidades matemáticas para verlo en perspectiva» without the Vals click, «OpenAI ha pausado dos veces» is hidden, the Sutskever quote is shortened, and «Firmad» names the superintelligence and Pro-Human statements instead of pointing to pauseai.es, and «Uníos» becomes «Uníos y hablad de lo que os preocupa».

## 1.0.10

### Patch Changes

- 3d05035: Verano 2026 (Charlas PauseAI): speaker notes on how the agents forged ExploitGym flags (a setup mistake, not cracking) and a corrected METR quote in «Sabían que no debían».

## 1.0.9

### Patch Changes

- 6f9c8b6: Verano 2026 (Charlas PauseAI): the rest of the Hugging Face block v4 (forged flag on «El tablón», nine-point timeline with OpenAI's 19 July internal takeover, «Y no avisaron a nadie»), the 21 October morning checks (OpenAI's pause «cannot be checked from outside», 20 reports, the 20 October report) and the AI In Context video in the sources.

## 1.0.8

### Patch Changes

- f0f2740: Verano 2026 (Charlas PauseAI): the Hugging Face block is retold as one story, with two new slides («Por el grupo», «El ataque») and corrected timeline facts (OpenAI saw signs three times; it linked its agents to the attack on July 20).

## 1.0.7

### Patch Changes

- add387f: Verano 2026 (Charlas PauseAI) is now listed on the landing, with the day-before fact checks applied, Anthropic's merged-changes chart, a «Para seguir» slide and a reworked call to action and questions slide.

## 1.0.6

### Patch Changes

- b631b72: Dependencies bump: Node 26.12.0 (image on node:26.12.0-alpine) and pnpm 12.14.0.
- 2d628d7: Verano 2026: de la especulación a los hechos (Charlas PauseAI, unlisted): frontier AI agents leaving their sandboxes this summer, what the people building them admit, and why an international agreement is needed.

## 1.0.5

### Patch Changes

- f42e50f: AI 2027 (iaS): a warm-up slide after the cover with two questions for people to answer while everyone joins.

## 1.0.4

### Patch Changes

- bdd0fd3: AI 2027 (iaS): the two endings side by side, step by step; contact details, iaS and the IAquiles course in the closing slide; speaker notes with the number of breakout rooms by attendance and icebreaker questions.

## 1.0.3

### Patch Changes

- 7bb5c6d: AI 2027 (iaS): QR to share the session on X, a closing slide with a book and a documentary, the whole scenario month by month with both endings, and reasoning for each grade in the answer cards.

## 1.0.2

### Patch Changes

- 85cf872: AI 2027 (iaS): listed on the landing; closing slide with Europe 2031 and the next PauseAI talk (cards and QR codes); speaker notes for up to six breakout rooms.

## 1.0.1

### Patch Changes

- 9f3bddf: The site is built and deployed by CI: every release is a versioned image (`<version>.<short sha>`) instead of `latest`.

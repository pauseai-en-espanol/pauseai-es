# The current site's pages: what survives

- **Status:** Decided (Dani, 2026-12-07: PLAN D10), from Claude's draft of 2026-12-05 ([PLAN](../PLAN.md), phase 4,
  step 1)
- **Source:** `pauseai-website-es` at `03ae485a` and Global's `pauseai-website` at `fdbf13b1`, both on 2026-12-05

The new site keeps what PauseAI España wrote, the proposal and six explainers, and rewrites the legal pages for
PauseAI España: 17 of the current site's 91 pages. **Everything else is dropped, and gone content is gone:** a dropped
page's address answers 404, and nothing forwards to Global's pages. A page can come back later, written anew or
imported from the current site's repository.

**Links in** counts the pages, components and routes of the current site that link to the page.

## Kept (17)

Their addresses are in Spanish on the new site, and the old ones redirect to them (PLAN D12, 2026-12-28).

| Page                  | New address                | Title                                                                       | Origin | Links in | Fate        | Note                                                   |
| --------------------- | -------------------------- | --------------------------------------------------------------------------- | ------ | -------- | ----------- | ------------------------------------------------------ |
| `/pausa`              | The same                   | ¿Por qué pausar la IA avanzada?                                             | ES     | 3        | **Keep**    |                                                        |
| `/nosotros`           | The same                   | ¿Qué es PauseAI?                                                            | ES     | 0        | **Keep**    |                                                        |
| `/inscripcion`        | The same                   | ¡Dale al botón de 'pause'!                                                  | ES     | 16       | **Keep**    | Its form stays Global's embed until PLAN Q2 is decided |
| `/debate`             | The same                   | Los países hispanos ante el debate de la IA                                 | ES     | 1        | **Keep**    |                                                        |
| `/riesgos/la-carrera` | The same                   | Secretismo y ambición en la carrera armamentística de la IA                 | ES     | 0        | **Keep**    |                                                        |
| `/riesgos/empleo`     | The same                   | El gran reemplazo laboral de la IA                                          | ES     | 0        | **Keep**    |                                                        |
| `/riesgos/fake-news`  | `/riesgos/noticias-falsas` | Fake news: la realidad sintética                                            | ES     | 0        | **Keep**    |                                                        |
| `/proposal`           | `/propuesta`               | Propuesta de PauseAI                                                        | Global | 29       | **Keep**    |                                                        |
| `/xrisk`              | `/riesgo-existencial`      | El riesgo de extinción de la inteligencia artificial superinteligente       | Global | 20       | **Keep**    |                                                        |
| `/urgency`            | `/urgencia`                | Por qué podríamos tener superinteligencia antes de lo que la mayoría piensa | Global | 13       | **Keep**    |                                                        |
| `/learn`              | `/aprender`                | Entiende por qué la seguridad de la IA es importante                        | Global | 5        | **Keep**    |                                                        |
| `/feasibility`        | `/viabilidad`              | La viabilidad de una pausa                                                  | Global | 3        | **Keep**    |                                                        |
| `/counterarguments`   | `/contraargumentos`        | Contraargumentos                                                            | Global | 2        | **Keep**    |                                                        |
| `/polls-and-surveys`  | `/encuestas`               | Encuestas y sondeos                                                         | Global | 8        | **Keep**    |                                                        |
| `/legal`              | The same                   | Información legal                                                           | Global | 5        | **Rewrite** | PauseAI España's aviso legal                           |
| `/privacy`            | `/privacidad`              | Política de privacidad de PauseAI                                           | Global | 1        | **Rewrite** | Who keeps what, depending on PLAN Q2                   |
| `/terms`              | `/terminos`                | Términos de servicio                                                        | ES     | 0        | **Rewrite** | With PauseAI España as who runs the site               |

## Dropped (74)

They answer 404. Their links from the kept pages become plain text when the pages are imported (below).

| Page                                | Title                                                                                                                        | Origin |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------ |
| `/2023-august-nl`                   | Protesta de PauseAI en La Haya, Países Bajos - 11 de agosto                                                                  | Global |
| `/2023-july-london-13th`            | Protesta de PauseAI en el FCDO, Londres, 13 de julio                                                                         | Global |
| `/2023-july-london-18th`            | Protesta de PauseAI en el FCDO, Londres, 18 de julio                                                                         | Global |
| `/2023-july-nyc`                    | (Cancelada) Protesta de PauseAI en la ONU, Nueva York, 18 de julio                                                           | Global |
| `/2023-june-london`                 | Protesta de PauseAI en la Plaza del Parlamento - 8 de junio                                                                  | Global |
| `/2023-june-london-office-for-ai`   | Protesta de PauseAI en la Oficina de IA - 29 de junio                                                                        | Global |
| `/2023-june-melbourne`              | Protesta de PauseAI en Melbourne - 16 de junio                                                                               | Global |
| `/2023-may-deepmind-london`         | Protesta de PauseAI en Google DeepMind - 19-22 de mayo                                                                       | Global |
| `/2023-november-uk`                 | Protesta de PauseAI en Bletchley Park - 1 de noviembre                                                                       | Global |
| `/2023-oct`                         | Protesta internacional de PauseAI el 21 de octubre de 2023                                                                   | Global |
| `/2024-february`                    | PauseAI / No AGI Protesta en OpenAI San Francisco - 12 de febrero de 2024                                                    | Global |
| `/2024-may`                         | Protesta internacional de PauseAI el 13 de mayo de 2024                                                                      | Global |
| `/2024-november`                    | Protesta internacional de PauseAI noviembre 2024                                                                             | Global |
| `/2024-vacancy-comms-director`      | Vacante de Director de Comunicaciones en PauseAI Global (Vacante cerrada)                                                    | Global |
| `/2024-vacancy-organizing-director` | Vacante de Director de Organización en PauseAI Global (Puesto cubierto)                                                      | Global |
| `/2025-february`                    | Próxima Protesta Internacional: Cumbre de IA de París — 7-11 de febrero                                                      | Global |
| `/4-levels-of-ai-regulation`        | 4 Niveles de regulación de la seguridad de la IA                                                                             | Global |
| `/action`                           | Actúa                                                                                                                        | Global |
| `/ai-takeover`                      | Por qué una toma del control por IA podría ser muy probable                                                                  | Global |
| `/ai-x-risk-skepticism`             | Refutando argumentos escépticos sobre los riesgos existenciales de la IA                                                     | Global |
| `/australia`                        | PauseAI en Australia                                                                                                         | Global |
| `/brussels-microsoft-protest`       | Protesta de PauseAI en Microsoft Bruselas - 23 de mayo de 2023                                                               | Global |
| `/building-the-pause-button`        | Crear el Botón de Pausa                                                                                                      | Global |
| `/communication-strategy`           | Estrategia de Comunicación                                                                                                   | Global |
| `/cybersecurity-risks`              | Riesgos de ciberseguridad de los modelos de IA de vanguardia                                                                 | Global |
| `/dangerous-capabilities`           | Regulación de capacidades peligrosas en la IA                                                                                | Global |
| `/debug.l10n-links`                 | Prueba de localización de enlaces                                                                                            | Global |
| `/deepmind-protest-2025`            | PauseAI presenta: La protesta contra Google DeepMind                                                                         | Global |
| `/digital-brains`                   | Los modelos de IA son cerebros digitales impredecibles                                                                       | Global |
| `/discord`                          | Servidor de Discord de PauseAI                                                                                               | Global |
| `/donate`                           | Donar a PauseAI                                                                                                              | Global |
| `/environmental`                    | Impacto ambiental de la IA                                                                                                   | Global |
| `/evaluations`                      | Cómo las evaluaciones y referencias de seguridad de IA pueden ayudar en la gobernanza de la IA                               | Global |
| `/events`                           | Eventos de PauseAI                                                                                                           | Global |
| `/faq`                              | Preguntas frecuentes                                                                                                         | Global |
| `/flyering`                         | Guía para repartir volantes                                                                                                  | Global |
| `/funding`                          | Financiación de PauseAI y donantes                                                                                           | Global |
| `/google-deepmind-broken-promises`  | Las promesas incumplidas de Google DeepMind                                                                                  | Global |
| `/incidents`                        | Incidentes de comportamiento peligroso de la IA                                                                              | Global |
| `/join`                             | Únete a PauseAI                                                                                                              | Global |
| `/lobby-tips`                       | Consejos para un lobby efectivo                                                                                              | Global |
| `/local-organizing`                 | Crear una comunidad local de PauseAI: Una guía para la organización local                                                    | Global |
| `/microgrants`                      | Microsubvenciones de PauseAI                                                                                                 | Global |
| `/mitigating-pause-failures`        | Pausar el desarrollo de la IA podría salir mal. ¿Cómo mitigar los riesgos?                                                   | Global |
| `/national-groups`                  | Grupos Nacionales de PauseAI                                                                                                 | Global |
| `/nyc-action`                       | Acciones de PauseAI en Nueva York                                                                                            | Global |
| `/nyc-un-vigil`                     | Vigilia con velas de PauseAI en la sede de la ONU en Nueva York, 3 de junio                                                  | Global |
| `/offense-defense`                  | Equilibrio entre ataque y defensa en la seguridad de la IA                                                                   | Global |
| `/openai-protest`                   | Piquete de 3 días en San Francisco: Exigiendo una pausa en el desarrollo de inteligencia artificial avanzada cerca de OpenAI | Global |
| `/organization`                     | Organización PauseAI                                                                                                         | Global |
| `/organizing-a-protest`             | Organizar una protesta de PauseAI                                                                                            | Global |
| `/partnerships`                     | Oportunidades de colaboración con PauseAI                                                                                    | Global |
| `/pghflyer`                         | Folleto de PauseAI Pittsburgh                                                                                                | Global |
| `/press`                            | Materiales de prensa y cobertura mediática de PauseAI                                                                        | Global |
| `/protesters-code-of-conduct`       | Código de Conducta para Manifestantes de PauseAI                                                                             | Global |
| `/protests`                         | Protestas de PauseAI                                                                                                         | Global |
| `/psychology-of-x-risk`             | La difícil psicología del riesgo existencial                                                                                 | Global |
| `/risks`                            | Riesgos de la inteligencia artificial                                                                                        | Global |
| `/roadmap`                          | Hoja de ruta de PauseAI y escenarios de financiación                                                                         | Global |
| `/scenarios`                        | Escenarios concretos de riesgos catastróficos de IA                                                                          | Global |
| `/sota`                             | Capacidades de IA de última generación frente a humanos                                                                      | Global |
| `/summit`                           | Por qué necesitamos cumbres de seguridad de IA                                                                               | Global |
| `/tabling`                          | Mesas informativas para PauseAI                                                                                              | Global |
| `/theory-of-change`                 | Teoría del Cambio                                                                                                            | Global |
| `/timelines`                        | Plazos para la IAG                                                                                                           | Global |
| `/unprotest`                        | Manifestación de PauseAI en la ONU                                                                                           | Global |
| `/us-lobby-guide`                   | Guía de cabildeo en EE. UU.                                                                                                  | Global |
| `/vacancies`                        | Vacantes abiertas (voluntarias) en PauseAI                                                                                   | Global |
| `/values`                           | Valores de PauseAI                                                                                                           | Global |
| `/volunteer-agreement`              | Acuerdo de Voluntariado de PauseAI                                                                                           | Global |
| `/volunteer-stipends`               | Estipendios para voluntarios de PauseAI                                                                                      | Global |
| `/welcome`                          | ¡Bienvenido a la comunidad de PauseAI!                                                                                       | Global |
| `/writing-a-letter`                 | Cómo escribir una carta o correo electrónico a alguien con influencia                                                        | Global |
| `/writing-press-releases`           | Redactar comunicados de prensa para protestas                                                                                | Global |

## Interactive pages and other routes

| Route                                                                                    | What it is                                                                                     | Fate        | Note                                                                                        |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------- |
| `/`                                                                                      | Home: latest news (Substack), upcoming events (Luma), quotes, press logos, figures, newsletter | **Rewrite** | The new design's first mock-up                                                              |
| `/riesgos`, `/riesgos/<slug>`                                                            | The Spanish risk articles and their index                                                      | **Keep**    |                                                                                             |
| `/posts`                                                                                 | Every page, listed                                                                             | **Rewrite** | As the articles' index                                                                      |
| `/search`                                                                                | Search over every page                                                                         | **Rewrite** | Postgres full-text search in the backoffice                                                 |
| `/contact-us`                                                                            | Contact form                                                                                   | **Rewrite** | Email only                                                                                  |
| `/rss.xml`, `/sitemap.xml`, `/sitemap.txt`                                               | Feeds and sitemaps                                                                             | **Rewrite** | Generated by the new site                                                                   |
| `/donate` (a page, above)                                                                | Donations                                                                                      | **Drop**    | The menu links to Global's donation page until PauseAI España takes its own (PLAN, phase 4) |
| `/quotes`, `/pdoom`                                                                      | Quotes about AI risk; experts' p(doom) values                                                  | **Drop**    |                                                                                             |
| `/outcomes`, `/statement`, `/email-builder`, `/write`, `/chat`, `/communities`, `/teams` | Global's tools                                                                                 | **Drop**    |                                                                                             |
| `/verify`, `/submitted`, `/embed`, `/sayno/share`                                        | Steps of Global's forms and campaigns                                                          | **Drop**    |                                                                                             |
| `/api/*`                                                                                 | The endpoints behind the pages above                                                           | **Drop**    | The new site reads the backoffice's API, Luma and Substack                                  |

## Links from kept pages to dropped ones

The import turns each into plain text and lists it in its report, for the team to rewrite or leave
([content spec §7](../../apps/backoffice/docs/spec/content.md#7-moving-the-current-pages-in)).

| Kept page            | Links to dropped pages                                                                                |
| -------------------- | ----------------------------------------------------------------------------------------------------- |
| `/nosotros`          | `/communication-strategy`, `/values`                                                                  |
| `/inscripcion`       | `/protesters-code-of-conduct`, `/volunteer-agreement`                                                 |
| `/proposal`          | `/action`, `/building-the-pause-button`, `/evaluations`, `/mitigating-pause-failures`, `/summit`      |
| `/xrisk`             | `/cybersecurity-risks`, `/psychology-of-x-risk`                                                       |
| `/urgency`           | `/action`, `/cybersecurity-risks`, `/dangerous-capabilities`, `/sota`                                 |
| `/learn`             | `/action`, `/press`, `/psychology-of-x-risk`                                                          |
| `/feasibility`       | `/action`, `/lobby-tips`, `/psychology-of-x-risk`, `/summit`                                          |
| `/counterarguments`  | `/action`, `/cybersecurity-risks`, `/digital-brains`, `/mitigating-pause-failures`, `/risks`, `/sota` |
| `/polls-and-surveys` | `/timelines`                                                                                          |
| `/legal`             | `/donate`, `/microgrants`, `/organization`, `/press`, `/protests`                                     |

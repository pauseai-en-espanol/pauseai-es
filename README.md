# PauseAI España

PauseAI España's apps in one repository: the website, the backoffice, the presentations and the merchandise, each in
its own folder under `apps/`, with what two or more of them use under `packages/`.

**Status:** being assembled. Nothing deploys from here yet: each app moves in from its own repository in turn, and the
website is being rebuilt, as [docs/PLAN.md](docs/PLAN.md) says.

| App                   | What                                                                   | Comes from                          |
| --------------------- | ---------------------------------------------------------------------- | ----------------------------------- |
| `apps/backoffice`     | The team's onboarding, outreach and accounting, and the site's content | `pauseai-en-espanol/backoffice`     |
| `apps/site`           | pauseai.es, rebuilt in Next.js, in Spanish only                        | New; replaces `pauseai-website-es`  |
| `apps/presentaciones` | The talks, built with Slidev and served under `/presentaciones`        | `pauseai-en-espanol/presentaciones` |
| `apps/merchandise`    | Merchandise designs and the generator of their print files             | `pauseai-en-espanol/merchandise`    |

Repo-wide decisions are in [docs/adr/](docs/adr/). Each app keeps its own docs and decision records in its folder.

The code is under the MIT licence (`LICENSE`); designs and content that aren't code carry their own, next to them
([ADR-0001 §5](docs/adr/0001-monorepo-layout.md#5-licences)).

---
'@backoffice/api': minor
'@backoffice/forms': minor
---

The census can be closed while the forms app serves emails to members their links (PLAN R102): with CENSUS_OPEN=false
(the forms chart's `censusOpen`, the API chart's `census.open`), the census's pages are not found and its routes answer
404 in the forms app, and the API makes no personal link and answers 503 on the census's routes; `/baja` and
`/privacidad` work as ever. Open by default.

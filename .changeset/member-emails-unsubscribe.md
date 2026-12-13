---
'@backoffice/forms': minor
'@backoffice/api': minor
'@backoffice/i18n': minor
---

Saying no to the emails to members (member emails spec, step E4): the link at the end of each opens the forms app's
`/baja`, which asks, and its button records a "no" to email for the person it went to; a mail provider's one-click post
(RFC 8058) to `/baja/confirmar` does the same. The answer is the same whatever the token, and neither page says who
the person is; if the API can't be reached, the page says so. The API serves it on the forms port, as the public
role. The privacy notice the emails link to sends visitors to the association's own once PRIVACY_NOTICE_URL is set.

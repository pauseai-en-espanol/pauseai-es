---
'@backoffice/migrations': patch
'@backoffice/api': minor
---

Emails to members go out (member emails spec, step E3): right after an admin presses send, and then from an hourly
CronJob, within the day's budget (`mailings.dailyLimit`, `perRun`, `pauseMs`), each to its person with a link that
says no for them alone, from a sender of their own when one is set (`mailings.smtpUrlSecret`, `mailings.from`) and
signed with Ajustes' name and Reply-To. A refusal for good is kept with its code; one for now is tried again, three
times at most; nothing is sent twice. Each person's history says so.

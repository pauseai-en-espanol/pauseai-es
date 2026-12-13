---
'@backoffice/api': minor
'@backoffice/web': minor
'@backoffice/domain': minor
'@backoffice/i18n': minor
---

Emails to members, the staff side (member emails spec, step E2): Correos, for admins, reached from Personas and
Mensajes. An admin picks people with Personas' filters ("Escribir un correo a estas personas"), writes the email (what
the database would refuse said as it's typed, and how two people will read it), sees who it would reach and who not
and why, sends a test to their own address, and presses "Enviar a N personas" with a recent second factor; "Detener"
stops it. Personas filters by "Fecha de alta" from and to and by "Correo"; a person's page says whether they get the
association's emails and records a change at their request; Ajustes sets the sender's name and Reply-To; the team
group hears that an email went out. Delivery comes next: an email sent now stays queued.

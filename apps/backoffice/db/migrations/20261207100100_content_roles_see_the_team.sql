-- migrate:up

-- Redacción and Publicación are on the team (content spec §2): like every staff member they see who is on it and with
-- which roles, which is how the staff app knows who is signed in (/api/session) and who saved or published a page.
-- Nothing else outside the content opens to them: not people, outreach, the census's lists, the books or the settings.
ALTER POLICY staff_read ON app.staff
  USING ((SELECT private.staff_can('admin', 'onboarding', 'outreach', 'tesoreria', 'redaccion', 'publicacion')));
ALTER POLICY staff_read ON app.staff_roles
  USING ((SELECT private.staff_can('admin', 'onboarding', 'outreach', 'tesoreria', 'redaccion', 'publicacion')));

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

-- migrate:up

-- The site's content is Redacción's and Publicación's, by those roles alone (PLAN R105; Dani, 2026-12-26: "otherwise
-- it makes no sense to offer the checkboxes"). Admins held every power of both, so a permission that Equipo offers
-- changed nothing for them, and their menu hid a page they could open. An admin who works on the site holds one of the
-- two, as one who keeps the books holds tesoreria. Only who may do it changes: what each may do stays.

-- Reading and writing drafts: Redacción and Publicación.
ALTER POLICY content_read ON app.content_items USING ((SELECT private.staff_can('redaccion', 'publicacion')));
ALTER POLICY content_read ON app.content_revisions USING ((SELECT private.staff_can('redaccion', 'publicacion')));
ALTER POLICY content_read ON app.content_publications USING ((SELECT private.staff_can('redaccion', 'publicacion')));
ALTER POLICY content_read ON app.redirects USING ((SELECT private.staff_can('redaccion', 'publicacion')));
ALTER POLICY content_insert ON app.content_items WITH CHECK ((SELECT private.staff_can('redaccion', 'publicacion')));
ALTER POLICY content_insert ON app.content_revisions
  WITH CHECK ((SELECT private.staff_can('redaccion', 'publicacion')));

-- What the site shows, where, and what redirects: Publicación.
ALTER POLICY publicacion_insert ON app.content_publications WITH CHECK ((SELECT private.staff_can('publicacion')));
ALTER POLICY publicacion_update ON app.content_publications
  USING ((SELECT private.staff_can('publicacion'))) WITH CHECK ((SELECT private.staff_can('publicacion')));
ALTER POLICY publicacion_update ON app.content_items
  USING ((SELECT private.staff_can('publicacion'))) WITH CHECK ((SELECT private.staff_can('publicacion')));
ALTER POLICY publicacion_insert ON app.redirects WITH CHECK ((SELECT private.staff_can('publicacion')));
ALTER POLICY publicacion_update ON app.redirects
  USING ((SELECT private.staff_can('publicacion'))) WITH CHECK ((SELECT private.staff_can('publicacion')));
ALTER POLICY publicacion_delete ON app.redirects USING ((SELECT private.staff_can('publicacion')));

-- migrate:down
-- Forward-only: migrations are never rolled back. Recover by restoring a backup (ADR-0001).

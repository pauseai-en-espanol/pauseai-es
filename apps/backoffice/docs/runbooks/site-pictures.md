# The site's pictures

The pictures of the site's pages are uploaded in Imágenes, in the staff app ([content spec](../spec/content.md) §3). The
API keeps their files on a persistent volume and their rows in Postgres. This runbook is for whoever runs the cluster
(Dani): turning them on, backing them up, and what to do when a file and its row don't match.

## What there is

| Where                                  | What                                                                            |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| `IMAGES_ROOT/images/<id>/<width>.webp` | A picture in one of its widths. Not encrypted: it's there to be published       |
| `IMAGES_ROOT/tmp/`                     | Writes in progress. What a crash left there can be deleted with the API stopped |
| `app.content_images`                   | Each picture's row: what is seen in it, its size, who added it and when         |

## Turning them on (M7)

1. **The values**, under `backoffice-api:` in the backoffice's values file:

   ```yaml
   images:
     enabled: true
     size: 5Gi # some 1 MB a picture, in all its widths
     storageClass: <the cluster's class>
     annotations: {} # what that class's provisioner reads on a claim, if anything
   ```

   With it the API deploys with the `Recreate` strategy, as with receipts ([receipts](receipts.md)). If the values set the
   API's own memory limit, it must be 768Mi at least: a big picture takes some 500 MiB while it's drawn.

2. **The gateway** must let bodies of 20 MB through to `/api/images` on the staff host, which it sends to the API.
3. **The backup plan** must copy the volume, after the database's dump, as the receipts'.
4. **Push gitops.** Check: Imágenes no longer says that pictures can't be uploaded yet; one uploaded is seen there, and
   on the site once a page that has it is published.

Until it's on, Imágenes says so, pages are written without pictures, and nothing else changes.

## When a file and its row don't match

- **A row without its files,** after restoring a volume older than the database: the site and the staff app show the
  place of the picture with what is seen in it. Restore a later copy of the volume, or take it out of its pages, delete
  it in Imágenes, and upload it again.
- **Files without a row,** after restoring a database older than the volume, or after a crash between one and the other:
  nobody can ask for them, and they only take space.
- **"A deleted picture's files are still there",** in the API's logs and in error tracking, with its id: someone deleted
  it and the volume refused. If it was deleted because it shouldn't be there (someone's face, say), delete its folder by
  hand. The backups keep it until they expire.

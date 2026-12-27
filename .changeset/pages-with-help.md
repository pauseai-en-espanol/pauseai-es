---
'@backoffice/migrations': minor
'@backoffice/api': minor
'@backoffice/web': minor
'@backoffice/forms': patch
---

Whoever writes the site's pages can connect an AI assistant of their own: with a key made in Ajustes, it lists the
pages, reads one and saves drafts in their name, through an MCP server at `/api/mcp`. It never publishes, and it
reaches nothing about anyone (ADR-0008, PLAN R109). A page's versions say which ones an assistant wrote.

# Translating with AI

«Traducir con IA», in a translation's editor and in Idiomas de la web, asks Claude for the words
([ADR-0009](../adr/0009-translating-with-claude.md)). It needs a key of Anthropic's and costs money each time: cents for
a page, a few dollars for the whole site in three languages. This runbook is for whoever runs the cluster (Dani).

## Turning it on

In the [Claude Console](https://platform.claude.com), with an account that has credits (it isn't a claude.ai plan):

1. **A workspace of its own:** Settings › Workspaces › Create workspace.
2. **Its limit:** Spending › Spend limits › Workspace limits: choose it and set a monthly limit. $20 is plenty; when it's
   reached, the button says so and nothing else is spent until the next month.
3. **The key:** API keys › Create key, with that workspace as its scope. A service account's key doesn't stop working
   when a person leaves the organisation; a personal one does. Expiration: Never, or a date you'll remember.

Then, on your computer:

1. `scripts/seal-anthropic-key.sh <path-to-gitops>`, which asks for the key without showing it, checks it with Anthropic
   for free, and seals it. The key goes nowhere else: not into a chat, a note or a commit.
2. The values it prints, under `backoffice-api:` in the backoffice's values file. Review, commit and push gitops.

**Check:** a page's translation has «Traducir con IA», and pressing it fills the fields.

## Turning it off, or changing the key

- **Off:** take `translating` out of the values. The buttons go, and everything else stays.
- **At once:** disable the key in the Console. Whoever presses the button reads that it couldn't be done.
- **A new key:** make it, delete the sealed file, run the script again and push. The API takes it when it restarts. Then
  delete the old one in the Console.

## When it fails

| What the button says                        | Why                                                     | What to do                                      |
| ------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------- |
| «Se ha llegado al límite de gasto de la IA» | The workspace's monthly limit, or no credits left       | Raise it or add credits in the Console, or wait |
| «No se ha podido traducir con IA»           | A bad or disabled key, or a fault: it's in the tracking | Read the error there; if it's a 401, a new key  |
| «La IA no responde ahora mismo»             | Anthropic is busy or can't be reached                   | Wait; if it lasts, look at status.claude.com    |
| «La IA no ha querido traducir este texto»   | Its safety filters refused, and the fallback's too      | Translate it by hand                            |

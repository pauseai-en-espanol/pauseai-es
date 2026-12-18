---
'@pauseai-es/landing': patch
---

Every presentation links the shared Slidev addon instead of a copy of it, so the image builds them with the addon's
components and `build-deck`, and a change to the addon reaches the presentations without reinstalling.

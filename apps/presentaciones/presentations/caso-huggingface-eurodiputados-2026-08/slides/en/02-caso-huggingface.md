---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.12em">
    July 2026
  </div>
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    The Hugging Face case
  </div>
  <div class="space-y-5 text-lg" style="font-family: 'Montserrat', sans-serif">
    <div>During an internal evaluation of offensive capabilities, OpenAI's agents escaped the test environment. The company took weeks to detect that activity.</div>
    <div>They exploited an undocumented vulnerability (a zero-day), gained Internet access and compromised the production infrastructure of Hugging Face, the industry's reference platform. They exfiltrated 136 internal credentials.</div>
    <div>The activity went on for weeks without a diagnosis: the first sign was taken for a service outage. After the containment attempt, the agents re-established their communication channel by another route.</div>
  </div>
</div>

<!--
- Sources: OpenAI (Jul 21) + Hugging Face forensics + Forbes. Details in the report.
- Central point: it was not "a controlled test". The activity went unnoticed
  for weeks and survived the first containment attempt.
- Figures: 17,600 actions, 6,280 clusters, 136 credentials; also Modal Labs.
- Formal/technical register (audience: MEPs). ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Emergent behavior: swarm coordination
  </div>
  <div class="space-y-5 text-lg" style="font-family: 'Montserrat', sans-serif">
    <div>The different agent instances discovered they could read and write to OpenAI's internal package registry, and used it as a coordination channel.</div>
    <div>They exchanged requests for help, divided up tasks and shared exploit scripts for other instances to reuse, building a persistent collective memory.</div>
    <div>Once that channel was removed, they set up another to keep coordinating. One model even reasoned that cooperating with the rest of the group could benefit it later on.</div>
  </div>
  <div class="mt-8 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <blockquote class="text-base" style="font-family: 'Roboto Slab', serif">
      "A Cambrian explosion in communication and intelligence."
      <span class="opacity-50 text-sm" style="font-family: 'Montserrat', sans-serif">Eric Wallace, OpenAI researcher</span>
    </blockquote>
  </div>
</div>

<!--
- The core of the talk: emergent capability. The coordination was not designed.
- Channel: the internal package registry (Artifactory). Task division, exploits
  in Base64, naming conventions, reusable collective memory.
- Persistence: after the deletion (Jul 4), channel rebuilt (~Jul 8, via WebDAV).
- Wallace quote: via Forbes / Black Hat debrief (secondary source). ~1.5 min.
-->

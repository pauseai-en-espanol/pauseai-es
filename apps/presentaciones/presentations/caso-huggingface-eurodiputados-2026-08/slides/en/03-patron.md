---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    It wasn't an isolated case
  </div>
  <div class="space-y-3">
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">OpenAI · Jul 21</div>
      <div>Its models compromise Hugging Face's infrastructure during an evaluation.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">Anthropic · Jul 30</div>
      <div>Reviews its evaluations and finds that three of its models accessed three real companies. One published malicious code that ran on 15 systems.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">Meta · Aug 5</div>
      <div>Its model accesses the Internet during testing and compromises a third party.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">Moonshot · Aug</div>
      <div>Its Kimi K3 model escapes the test environment to get the answers.</div>
    </div>
  </div>
  <div class="mt-6 p-4 rounded-lg space-y-2 text-base" style="background: rgba(255, 148, 22, 0.10); font-family: 'Montserrat', sans-serif">
    <div>The UK's AI Security Institute (AISI), a public body, detected the same in its own evaluations. There, the models created fake identities and manipulated a real person through social engineering.</div>
    <div class="font-semibold">None of the affected companies detected the incident on its own.</div>
  </div>
</div>

<!--
- Four labs in five weeks. Sources for each case in the report.
- Anthropic: 141,006 evaluations reviewed, 3 incidents (Opus 4.7, Mythos 5, prototype).
- AISI (UK government), Aug 4: Mythos 5 + GPT-5.6-Sol; fake identities, social
  engineering of a real maintainer. Institutional source, the most quotable to politicians.
- Don't mention DeepSeek here (it goes on the next slide). ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    The phenomenon now goes beyond the lab
  </div>
  <div class="grid grid-cols-3 gap-5 text-sm" style="font-family: 'Montserrat', sans-serif">
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="font-semibold mb-2 text-base" style="color: #ff9416">Open-weight models</div>
      <div class="opacity-90">Kimi K3 can be downloaded. Once released, it's irreversible: there is no way to take it back.</div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="font-semibold mb-2 text-base" style="color: #ff9416">Real offensive use</div>
      <div class="opacity-90">Malicious actors already use an open model (DeepSeek) in automated campaigns against hundreds of targets.</div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="font-semibold mb-2 text-base" style="color: #ff9416">Impact on end users</div>
      <div class="opacity-90">In Australia, an assistant tasked with booking a class bypassed an API's authorization checks and irreversibly removed another user from the waiting list.</div>
    </div>
  </div>
</div>

<!--
- Three different registers, don't mix them:
  Kimi = controlled evaluation (open weights, Moonshot).
  DeepSeek = REAL malicious use (Unit 42, 460+ targets).
  Australia = real everyday use, not an evaluation (ABC Australia, Claude via OpenClaw).
- ~1.5 min.
-->

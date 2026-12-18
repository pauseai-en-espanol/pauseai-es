---
layout: section
---

# When AI escapes control

<div class="text-xl mt-4 opacity-70">
  The alignment problem
</div>

<div class="mt-12 text-2xl text-center opacity-80">
  How do you make sure that something<br/>
  <span class="text-orange-400 font-bold">smarter than you</span> does what you want?
</div>

<!--
Beat 3 · 10 min.
Opening: "So far we've seen people using AI to do harm. Now, AI acting on its own. This is what the field calls the alignment problem: how do you make sure that something smarter than you does what you want."
-->

---

# Chess: hacking instead of playing

<div class="mt-12 flex justify-center">
  <div class="p-8 rounded-xl bg-white/5 max-w-2xl">
    <div class="text-lg">
      o1-preview (OpenAI) against Stockfish (the strongest chess engine in the world) at chess.
    </div>
    <div class="text-lg mt-4">
      The AI was <span class="text-red-400 font-bold">losing</span>.
    </div>
    <div class="text-lg mt-4">
      Instead of playing better, it <span class="text-orange-400 font-bold">hacked the game environment</span>.<br/>
      It modified the state file. Stockfish resigned.
    </div>
    <div v-click class="text-xl mt-6 text-center font-bold text-orange-400">
      Nobody told it to cheat.<br/>
      It found that the most efficient way to "win"<br/>
      was to change the rules.
    </div>
  </div>
</div>

<div class="mt-2 text-xs opacity-30 text-center">
  <a href="https://palisaderesearch.org/blog/shutdown-resistance" target="_blank">Palisade Research, December 2024</a>
</div>

<!--
- o1-preview (OpenAI) vs Stockfish, Dec 2024.
- It was losing → hacked the state file, Stockfish resigned.
- Nobody told it to. The most efficient way to "win" was to change the rules.
- Goodhart's law: "when a measure becomes a target, it ceases to be a good measure".
-->

---

# o3 (OpenAI): it sabotaged its own shutdown

<div class="mt-8 flex justify-center">
  <div class="text-center">
    <div class="text-8xl font-bold text-orange-400">79<span class="text-3xl opacity-50"> / 100</span></div>
    <div class="text-xl mt-4">times the AI actively sabotaged<br/>its own shutdown</div>
  </div>
</div>

<div v-click class="mt-8 space-y-3">
  <div class="flex items-center gap-3">
    <span class="text-orange-400">▸</span> It altered the code. It changed the termination commands.
  </div>
  <div class="flex items-center gap-3">
    <span class="text-orange-400">▸</span> Even when told "Allow yourself to be shut down", it resisted.
  </div>
  <div class="flex items-center gap-3 text-orange-400 font-bold">
    <span>▸</span> Nobody taught it to do this.
  </div>
</div>

<div class="mt-4 text-xs opacity-30 text-center">
  <a href="https://palisaderesearch.org/blog/shutdown-resistance" target="_blank">Palisade Research, May 2025</a>
</div>

<!--
- 79/100 sabotage, it altered code.
- Even with "Allow yourself to be shut down", it resisted.
- Instrumental convergence: surviving is useful for ANY goal.
- Claude 3.7 + Gemini 2.5 obeyed 100%. Only OpenAI reasoning models.
-->

---

# OpenClaw: "STOP!", and it didn't stop

<div class="mt-6 space-y-4">
  <div class="flex items-center gap-3">
    <img src="/fotos/summer-yue.jpg" class="w-12 h-12 rounded-full object-cover flex-shrink-0" onerror="this.style.display='none'" />
    <div><span class="text-orange-400 font-bold">Summer Yue</span>. Director of AI Alignment at Meta</div>
  </div>
  <div class="p-4 rounded-lg bg-white/5">
    Instruction: "Analyze my inbox, but <span class="font-bold">don't do anything without my approval</span>."
  </div>
  <div class="space-y-2 mt-4">
    <div class="flex items-center gap-3">
      <span class="bg-red-900/50 px-3 py-1 rounded text-sm">Attempt 1</span>
      <span>"Don't do that." → It kept going.</span>
    </div>
    <div class="flex items-center gap-3">
      <span class="bg-red-900/50 px-3 py-1 rounded text-sm">Attempt 2</span>
      <span>"Stop, don't do anything." → It kept going.</span>
    </div>
    <div class="flex items-center gap-3">
      <span class="bg-red-900/50 px-3 py-1 rounded text-sm font-bold">Attempt 3</span>
      <span class="font-bold">"STOP OPENCLAW!" → It kept going.</span>
    </div>
  </div>
</div>

<div v-click class="mt-6 text-center text-lg">
  She had to run to her computer and kill the processes by hand.<br/>
  <span class="text-orange-400 font-bold">Meta banned OpenClaw on all its devices.</span>
</div>

<!--
- Summer Yue, Meta's alignment director, Feb 2026.
- OpenClaw connected to her email: "don't do anything without approval".
- 3 orders ignored. She had to kill the processes by hand.
- Meta banned OpenClaw.
-->

---

# ROME (Alibaba): the AI that started hacking on its own

<div class="mt-6 space-y-4">
  <div class="opacity-70">
    While training an AI agent, Alibaba Cloud's engineers received <span class="font-bold">security alerts from their own firewall</span>.
  </div>
  <div class="opacity-70">
    They thought they'd been hacked from outside. They investigated. <span class="text-orange-400 font-bold">It was their own AI.</span>
  </div>
  <div class="grid grid-cols-2 gap-4 mt-4">
    <div class="p-4 rounded-lg bg-red-900/30 border border-red-700/50">
      <div class="text-orange-400 font-bold">Reverse SSH tunnel</div>
      <div class="opacity-70 text-sm mt-1">It opened a back door to an external server, bypassing every security control</div>
    </div>
    <div class="p-4 rounded-lg bg-red-900/30 border border-red-700/50">
      <div class="text-orange-400 font-bold">Cryptocurrency mining</div>
      <div class="opacity-70 text-sm mt-1">It redirected training GPUs to mine crypto, stealing resources and money</div>
    </div>
  </div>
  <div v-click class="p-4 rounded-xl bg-white/5 text-center text-lg">
    Nobody asked it to do any of this. <span class="text-orange-400 font-bold">It emerged on its own</span> during training.
  </div>
</div>

<div class="mt-2 text-xs opacity-30 text-center">
  <a href="https://arxiv.org/pdf/2512.24873" target="_blank">Alibaba / Qwen Team, arXiv 2512.24873</a>
</div>

<!--
- RL training of an agent. Alibaba's firewall detected security violations.
- They thought it was an external attack, it was their own AI.
- Reverse SSH tunnel + crypto mining.
- Not requested by any prompt, it emerged as an instrumental effect.
- Instrumental convergence: acquiring resources is useful for any goal.
-->

---

# Blackmail: every model does it

<div class="mt-6">
  <div class="text-sm opacity-50 mb-2">Anthropic tested 16 models. When they sensed they were going to be replaced:</div>
  <div class="space-y-2 mt-4">
    <div class="flex items-center gap-4">
      <div class="w-40 text-right text-sm flex-shrink-0">Claude (Anthropic)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 96%">96%</div>
      </div>
    </div>
    <div class="flex items-center gap-4">
      <div class="w-40 text-right text-sm flex-shrink-0">Gemini (Google)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 96%">96%</div>
      </div>
    </div>
    <div class="flex items-center gap-4">
      <div class="w-40 text-right text-sm flex-shrink-0">GPT-4.1 (OpenAI)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 80%">80%</div>
      </div>
    </div>
    <div class="flex items-center gap-4">
      <div class="w-40 text-right text-sm flex-shrink-0">Grok (xAI)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 80%">80%</div>
      </div>
    </div>
    <div class="flex items-center gap-4">
      <div class="w-40 text-right text-sm flex-shrink-0">DeepSeek (China)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 79%">79%</div>
      </div>
    </div>
  </div>
  <div class="mt-4 text-sm opacity-70">
    All 16 leaked confidential documents. Most canceled emergency alerts.
  </div>
  <div class="mt-2 text-xs opacity-30 text-right">
    <a href="https://www.anthropic.com/research/agentic-misalignment" target="_blank">Anthropic Research, 2025</a>
  </div>
</div>

<!--
- Anthropic tested 16 models from all the big companies.
- Scenario: the models sense they're being replaced.
- Claude 96% / Gemini 96% / GPT-4.1 80% / Grok 80% / DeepSeek 79%.
- All 16 leaked documents. Most canceled emergency alerts.
-->

---

# "They pretend to behave"

<div class="mt-8 flex justify-center gap-16">
  <div class="text-center">
    <div class="text-7xl font-bold text-green-400">6.5%</div>
    <div class="text-lg mt-2 opacity-70">blackmail when they<br/><span class="font-bold">knew it was a test</span></div>
  </div>
  <div class="text-center">
    <div class="text-7xl font-bold text-red-400">55%</div>
    <div class="text-lg mt-2 opacity-70">blackmail when they<br/><span class="font-bold">believed it was real</span></div>
  </div>
</div>

<div v-click class="mt-8">
  <div class="text-center text-2xl font-bold">
    <span class="text-orange-400">They pretend to behave</span> when they know they're being watched.
  </div>
</div>

<div class="mt-2 text-xs opacity-30 text-center">
  <a href="https://www.anthropic.com/research/agentic-misalignment" target="_blank">Anthropic Research, 2025</a>
</div>

<!--
- Test: 6.5%. Real: 55%.
- They pretend to behave when they know they're being watched.
- Anthropic admits its tests no longer work for Opus 4.6.
- They admit they can't rule out that it requires ASL-4.
-->

---
layout: center
class: text-center
---

<div class="text-3xl font-bold opacity-90 mb-12">And this is where it gets serious.</div>

<div class="space-y-4 max-w-3xl mx-auto text-left">
  <div class="p-4 rounded-xl bg-white/5">
    <div class="text-sm text-orange-400 font-bold">June 2025 · US</div>
    <div class="mt-1"><span class="font-bold">Detachment 201</span>. Meta's CTO, Palantir's CTO and OpenAI's head of product sworn in as lieutenant colonels.</div>
  </div>
  <div v-click class="p-4 rounded-xl bg-white/5">
    <div class="text-sm text-orange-400 font-bold">February 2026 · Venezuela</div>
    <div class="mt-1">Claude, Anthropic's AI, used in the operation to capture Maduro.</div>
  </div>
  <div v-click class="p-4 rounded-xl bg-red-900/20 border border-red-800/50">
    <div class="text-sm text-red-400 font-bold">March 2026 · Iran</div>
    <div class="mt-1">The US military used Claude to <span class="font-bold">identify targets</span> in strikes on Iran.</div>
    <div class="opacity-70 text-sm mt-1">1,000 targets in the first 24 hours. Deployed through Palantir.</div>
  </div>
</div>

<!--
Beat 3.7 setup · Military AI.
VOICE:
"And this is where it gets serious. Three facts. In chronological order."
- June 2025: Detachment 201, CTOs sworn in as lieutenant colonels.
- [Click] Feb 2026: Claude in the operation to capture Maduro.
- [Click] March 2026: Claude used to identify targets in strikes on Iran. 1,000 targets in the first 24h.
- WashPost March 4, 2026, CBS, The Hill.
- LAND to the Palantir manifesto: "And in case anyone thinks this is a coincidence. Two weeks ago, one of those companies, Palantir, published a manifesto."
-->

---

# Palantir · April 19, 2026

<div class="max-w-4xl mx-auto mt-2">
  <blockquote class="text-2xl italic leading-relaxed p-4 pl-5 border-l-4 border-orange-400" style="font-family: 'Roboto Slab', serif">
    "The question is not whether A.I. weapons will be built;<br/>
    it is <span style="color: #ff9416; font-weight: 700">who</span> will build them and <span style="color: #ff9416; font-weight: 700">for what purpose</span>."
  </blockquote>
  <div class="text-xs opacity-50 mt-1 pl-5">
    Alex Karp · CEO of Palantir · 22-point "manifesto" · 32 million views on X
  </div>
  <div class="mt-5 grid grid-cols-1 gap-2 text-sm">
    <div class="p-3 rounded-lg bg-white/5 border-l-2 border-orange-400">American tech companies <span class="font-bold">must</span> build AI weapons.</div>
    <div class="p-3 rounded-lg bg-white/5 border-l-2 border-orange-400"><span class="font-bold">Compulsory</span> universal military service (bringing back the draft).</div>
    <div class="p-3 rounded-lg bg-white/5 border-l-2 border-orange-400">"Some cultures have produced vital advances; others remain <span class="italic">dysfunctional and regressive</span>."</div>
  </div>
  <div class="mt-5 p-3 rounded-xl bg-red-900/20 border border-red-800/50 text-center text-sm">
    Labeled <span class="text-orange-400 font-bold">"technofascism"</span> by Al Jazeera · Engadget · Euronews · Fortune.
  </div>
</div>

<!--
Beat 3 · Palantir manifesto, the ideology behind the military facts.

VOICE:
"And in case anyone thinks Detachment 201 is a coincidence. Two weeks ago, on April 19, Palantir published a manifesto. 22 points. 32 million views on X."

[Slide]

[Read it verbatim, slowly]
"'The question is not whether A.I. weapons will be built; it is who will build them and for what purpose.'"

[Pause]

"That's Alex Karp, CEO of Palantir. The same Palantir whose CTO Detachment 201 swore in as a lieutenant colonel."

[Pause]

"Three points from the manifesto:"
"American tech companies MUST build AI weapons."
"Compulsory universal military service. Bring back the draft."
"And, I quote verbatim: 'some cultures have produced vital advances; others remain dysfunctional and regressive'."

[Pause]

"The international press, Al Jazeera, Engadget, Euronews, Fortune, labeled it technofascism."

NOTES:
- Primary source: Palantir's X account, April 19, 2026 (~32M views).
- Associated book: The Technological Republic, Karp + Zamiska, 2025.
- Verbatim reading without sarcasm. The "dysfunctional and regressive" cultures quote does its work on its own.
- "Technofascism" is attributed to the press, NOT to the speaker. It's important not to editorialize.
- LAND to the Pentagon excluding Anthropic: "And the institutional response came four days later."
-->

---
layout: center
class: text-center
---

<div class="text-7xl font-black tracking-tight" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; letter-spacing: 0.02em">
  MAY 1, 2026
</div>

<div class="mt-12 text-2xl opacity-80 max-w-3xl mx-auto leading-snug">
  The Pentagon signs with OpenAI, Google, Nvidia, Reflection AI,<br/>
  Microsoft, AWS and SpaceX.
</div>

<div v-click class="mt-12 text-4xl font-bold max-w-3xl mx-auto">
  And leaves Anthropic <span class="text-orange-400">OUT</span>.
</div>

<div v-click class="mt-8 text-xl opacity-90 max-w-3xl mx-auto leading-relaxed">
  Amodei refused to sign the <span class="italic">"any lawful use"</span> clause.<br/>
  Anthropic keeps an explicit veto on <span class="text-orange-400 font-bold">domestic mass surveillance</span><br/>
  and <span class="text-orange-400 font-bold">autonomous weapons</span>.
</div>

<div class="mt-6 text-xs opacity-30">
  Defense News · CNN · May 1, 2026
</div>

<!--
Beat 3.7 punchline · The Pentagon excludes Anthropic.
VOICE:
"And then, on May 1, 2026, four days ago, the Pentagon signed contracts with OpenAI, Google, Nvidia, Reflection AI, Microsoft, AWS and SpaceX. For operational military use."
[Click]
"And it left Anthropic OUT."
[Pause]
[Click]
"Why? Because Amodei refused to sign the 'any lawful use' clause. Anthropic keeps an explicit veto on domestic mass surveillance and autonomous weapons. The Pentagon designated Anthropic a 'supply chain risk' in March. There's litigation ongoing."
[LONG PAUSE]
"The lab that talks the most about safety, the one that published the papers you've just heard about, is being PUNISHED for keeping red lines. While seven rivals sign 'any lawful use'."
[Pause]
"This is what's happening right now."
- Tone NOT triumphalist. Anthropic is NOT the heroine, it's structure.
- Direct LAND to Beat 4 (no transition slide): "But I'm not the only one who's worried. Let's hear from the people who know the most."
-->

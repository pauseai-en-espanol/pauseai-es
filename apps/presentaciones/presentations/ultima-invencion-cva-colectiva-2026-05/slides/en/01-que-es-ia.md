---
layout: section
---

# What is AI today?

<!--
Beat 1 · 12 min.
Emotional state: orientation → growing amazement.
Opening: "To understand what the people building AI are up to, let's start with the most concrete thing."

ORDER (revised 2026-05-05):
  1. SAT/High-school essay 2058
  2. METR exponential
  3. Tool vs agent
  4. Jaggedness (Stanford + ARC-AGI-3)
  5. Black box (introspection 20%)
  6. Muzzle and wolf (RLHF)
  7. Mythos as anchor case, everything above in action (end of the beat)
-->

---
layout: center
---

<div class="text-center">
  <div class="text-6xl font-bold">
    <span class="line-through opacity-40">2058</span>
    <span class="mx-4 text-orange-400">→</span>
    <span class="text-orange-400">2023</span>
  </div>
  <div class="text-2xl mt-8 opacity-80">
    35 years ahead of schedule
  </div>
  <div class="text-lg mt-4 opacity-50 max-w-2xl mx-auto">
    In 2016, AI experts predicted that a model<br/>
    could write a high-school essay by <span class="font-bold">2058</span>.
  </div>
  <div class="text-xs mt-6 opacity-30 max-w-3xl mx-auto">
    Source: Grace et al. 2017, survey of 352 machine learning researchers · arXiv 1705.08807 · GPT-4 has written high-school AP essays since 2023 (OpenAI Technical Report)
  </div>
</div>

<!--
- "High School Essay" milestone from the Grace et al. 2017 paper.
- Median of the 2016 survey of 352 ML researchers: 42 years until the capability → 2058.
- GPT-4 has done it since 2023. 35 years ahead of schedule.
- VOICE: "In 2016, a survey of more than three hundred AI researchers asked when they thought a model could write a high-school essay. The median answer: 2058. GPT-4 has done it since 2023. Thirty-five years ahead of schedule."
- "Predictions about AI always fall short. And they don't fall short by two years, they fall short by decades."
-->

---

# AI is improving exponentially

<div class="flex gap-6 mt-4 items-start">
  <a href="https://metr.org/time-horizons/" target="_blank" class="flex-1">
    <img src="/screenshots/metr-time-horizons.png" class="w-full rounded-lg shadow-lg border border-white/10" />
    <div class="text-xs opacity-40 mt-1 text-center">Source: METR.org · Time Horizon 1.1 (50% success)</div>
  </a>
  <div class="w-72 space-y-4">
    <div class="p-4 rounded-lg bg-white/5">
      <div class="text-orange-400 font-bold text-sm">2023 · GPT-4</div>
      <div class="opacity-70 text-sm mt-1">Tasks taking <span class="font-bold">minutes</span></div>
    </div>
    <div class="p-4 rounded-lg bg-white/5">
      <div class="text-orange-400 font-bold text-sm">2026 · Claude Opus 4.6</div>
      <div class="opacity-70 text-sm mt-1">Up to <span class="font-bold">12 hours</span> of expert work</div>
    </div>
    <div class="p-4 rounded-lg bg-orange-900/30 border border-orange-700/50">
      <div class="text-orange-400 font-bold text-sm">Pace</div>
      <div class="opacity-70 text-sm mt-1">Doubles every <span class="font-bold">4-6 months</span></div>
    </div>
  </div>
</div>

<!--
- METR is independent. Y axis: human expert time for the longest task the model completes with 50% success.
- 2023 GPT-4 minutes → 2026 Opus 4.6 up to 12 hours. Doubling every 4-6 months.
- VOICE: "METR measures how long it would take a human expert to do the longest task a model can do. In 2023, GPT-4: minutes. In 2026, Claude Opus 4.6: up to TWELVE HOURS of expert work. And it doubles every four to six months."
-->

---

# From tool to agent

<div class="grid grid-cols-2 gap-12 mt-12">
  <div class="p-8 rounded-xl bg-green-900/30 border border-green-700/50">
    <div class="text-3xl mb-4">🧮</div>
    <div class="text-xl font-bold mb-2">Tool</div>
    <div class="opacity-70">You ask, it answers</div>
    <div class="opacity-50 mt-2 text-sm">Like a very powerful calculator</div>
  </div>
  <div class="p-8 rounded-xl bg-red-900/30 border border-red-700/50">
    <div class="text-3xl mb-4">🤖</div>
    <div class="text-xl font-bold mb-2">Agent</div>
    <div class="opacity-70">Decides and acts on its own</div>
    <div class="opacity-50 mt-2 text-sm">Browses, sends emails, buys, analyzes</div>
  </div>
</div>

<div v-click class="mt-8 text-center text-xl opacity-80">
  An employee that works 24/7, never sleeps, doesn't get paid<br/>
  <span class="text-orange-400 font-bold">and can make mistakes nobody supervises</span>
</div>

<!--
- Tool: you ask, it answers (calculator).
- Agent: decides and acts alone. Loop of goal → action → observe.
- LAND transition: "And before we go on, I want to introduce a word we're going to hear a lot from now on: AGI. So that it makes sense when it shows up, a framework."
-->

---

<div class="text-center mb-2">
  <div class="text-2xl font-bold" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; text-transform: uppercase; letter-spacing: 0.02em">
    The danger isn't AI in general.
  </div>
  <div class="text-base mt-1 opacity-90">
    It's <span class="font-bold">this specific combination</span>.
  </div>
</div>
<div class="relative mx-auto" style="width: 460px; height: 360px">
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 30px; left: 50px; background: #3b82f6; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 30px; left: 190px; background: #ef4444; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 130px; left: 120px; background: #10b981; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute" style="top: 0; left: 0; color: #93c5fd">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">A</div>
    <div class="text-[11px] font-semibold mt-0.5">High autonomy</div>
    <div class="text-[10px] italic opacity-70 leading-tight">independence of action</div>
  </div>
  <div class="absolute text-right" style="top: 0; right: 0; color: #fca5a5">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">G</div>
    <div class="text-[11px] font-semibold mt-0.5">High generality</div>
    <div class="text-[10px] italic opacity-70 leading-tight">breadth of tasks</div>
  </div>
  <div class="absolute text-center" style="bottom: 0; left: 50%; transform: translateX(-50%); color: #6ee7b7">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">I</div>
    <div class="text-[11px] font-semibold mt-0.5">High intelligence</div>
    <div class="text-[10px] italic opacity-70 leading-tight">competence at tasks</div>
  </div>
  <div class="absolute text-center" style="top: 50%; left: 50%; transform: translate(-50%, -50%); color: #ff9416">
    <div class="text-3xl font-black leading-none" style="font-family: 'Saira Condensed', sans-serif">AGI</div>
    <div class="text-[11px] font-bold mt-1 whitespace-nowrap">danger zone</div>
  </div>
</div>
<div class="text-center text-xs opacity-50 italic mt-2">
  Framework proposed by the Future of Life Institute · Anthony Aguirre, <em>Keep the Future Human</em> (2025)
</div>

<!--
Beat 1 · AGI Venn slide, working definition before jaggedness.

VOICE:
"Picture three axes."
"High autonomy: the AI decides and acts on its own."
"High generality: the AI does lots of different things."
"High intelligence: the AI is very good at what it does."

[Pause]

"On their own, none of them is dangerous. A spreadsheet is very autonomous, and we use it without fear. A calculator is very general, and we use it without fear. A chess engine is very intelligent in its niche, no risk."

[Pause]

"What's dangerous is this COMBINATION. When a system is very autonomous, very general and very intelligent, that's what we call AGI. And that's the danger zone."

[Short pause]

"This isn't PauseAI saying it. It's the Future of Life Institute, an academic institute, in a document by Anthony Aguirre, 'Keep the Future Human', published in 2025."

NOTES:
- Tone: pedagogical framing. The word AGI is taught before it shows up in jaggedness.
- "Spreadsheet / calculator / chess engine" are examples chosen so the room sees that each axis on its own is NOT the dangerous part. If the room laughs at "very autonomous spreadsheet", use it.
- The Aguirre / FLI frame is load-bearing because it defuses "PauseAI = Luddism" before it shows up as a suspicion.
- LAND to the jagged frontier: "And where are we today in this Venn? That's the next question. And the answer has an English word: jagged."
- Inspired by a figure in "Keep the Future Human" (Aguirre, FLI, 2025). Simplified version, risk tiers + liability harbors left out for a non-technical room.
-->

---
layout: center
---

<div class="text-center mb-6">
  <div class="text-4xl font-bold" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; text-transform: uppercase; letter-spacing: 0.02em">
    The frontier is <span style="text-decoration: underline; text-decoration-color: #ff9416; text-decoration-thickness: 3px; text-underline-offset: 6px">jagged</span>.
  </div>
  <div class="text-xs opacity-50 mt-3 italic" style="font-family: 'Roboto Slab', serif">
    "The frontier is jagged." <span class="opacity-70 not-italic ml-2"> Stanford AI Index 2026</span>
  </div>
</div>
<div class="flex items-end justify-center gap-2 mt-4">
  <div v-click="1" class="text-center" style="width: 140px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"AI is a fun toy."</div>
    <svg viewBox="0 0 120 120" class="w-24 h-24 mx-auto">
      <circle cx="60" cy="60" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="53,58 56,52 58,56 60,49 62,55 65,52 66,60 63,64 60,61 57,66 53,60" fill="#dc2626" opacity="0.85"/>
    </svg>
    <div class="text-[10px] opacity-50 mt-2 leading-tight">Tasks in a<br/>human job</div>
  </div>
  <div v-click="1" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="2" class="text-center" style="width: 140px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"AI helps me with some tasks."</div>
    <svg viewBox="0 0 120 120" class="w-24 h-24 mx-auto">
      <circle cx="60" cy="60" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="40,55 44,42 48,50 52,40 56,48 60,38 64,46 70,42 68,55 66,64 60,58 56,72 50,60 44,70 40,62" fill="#dc2626" opacity="0.85"/>
    </svg>
  </div>
  <div v-click="2" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="3" class="text-center relative" style="width: 160px">
    <div class="text-xs italic opacity-90 mb-2 h-10 leading-tight" style="color: #ff9416">"AI has a jagged frontier: sometimes amazing, sometimes dumb."</div>
    <svg viewBox="-20 -20 170 170" class="w-32 h-32 mx-auto">
      <circle cx="65" cy="65" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="22,58 30,30 44,52 52,12 62,40 72,-15 88,30 100,52 118,40 145,58 115,72 132,95 102,80 92,128 72,88 60,145 48,95 30,118 -10,80 -15,68 22,62" fill="#dc2626" opacity="0.85"/>
    </svg>
    <div class="text-orange-400 text-2xl absolute" style="bottom: 22px; left: 50%; transform: translateX(-50%)">★</div>
    <div class="text-[11px] text-orange-400 font-bold mt-1">We are here</div>
  </div>
  <div v-click="4" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="4" class="text-center" style="width: 160px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"AI is incredibly smart, but for some reason it fails at X."</div>
    <svg viewBox="-10 -10 150 150" class="w-32 h-32 mx-auto">
      <circle cx="65" cy="65" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="5,40 18,5 35,28 50,4 70,15 88,2 105,32 128,28 120,52 138,72 108,72 122,108 90,82 82,128 60,108 38,128 18,98 -2,72 6,52" fill="#dc2626" opacity="0.85"/>
    </svg>
  </div>
  <div v-click="5" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="5" class="text-center" style="width: 160px">
    <div class="text-xs italic opacity-70 mb-2 h-10"></div>
    <svg viewBox="-30 -30 180 180" class="w-32 h-32 mx-auto">
      <polygon points="-22,55 -8,15 18,32 32,-12 50,18 68,-25 90,12 115,-8 142,22 152,55 138,72 150,98 132,128 142,152 110,135 92,158 68,138 48,158 22,140 -2,148 -25,118 -10,92 -28,72" fill="#dc2626" opacity="0.85"/>
      <circle cx="60" cy="60" r="38" fill="#94a3b8" opacity="0.2" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.3"/>
    </svg>
    <div class="text-lg font-bold text-red-400 mt-2">AGI</div>
  </div>
</div>
<div v-click="5" class="mt-10 text-center text-lg">
  A PhD in mathematics. Blind to a clock face.<br/>
  <span class="text-orange-400 font-bold text-xl">An intelligence with a different profile from ours.</span>
</div>
<div class="text-[10px] opacity-30 text-center mt-4 italic">
  Visualization inspired by Colin Fraser / Ethan Mollick · oneusefulthing.org
</div>

<!--
Weird thing #1 · Jaggedness, visualization by Colin Fraser / Ethan Mollick (oneusefulthing.org).
ANIMATION: 5 v-clicks (4 stages + AGI with the summary line appearing together on the last click).
The grey circle = tasks in a human job. The red blob = tasks AI can do.

VOICE:
"Weird thing number one: the frontier is JAGGED. Stanford says so in the AI Index 2026."
[Slide, only the title at the top]

[Click 1, stage 1, "toy"]
"Those of us who've been using AI for a while have gone through five phases. The first: 'AI is a fun toy', a small blob, inside the circle of tasks a human does in their job."

[Click 2, stage 2, "helps with tasks"]
"Second phase: 'it helps me with some tasks'. The blob grows, still inside the human circle."

[Click 3, stage 3, "jagged · we are here"]
"And this is where we are today. The blob doesn't fit anymore. AI does things no human can do: it finds 271 security vulnerabilities in code that's 17 years old, it wins a gold medal at the International Mathematical Olympiad. And at the same time, it CAN'T do things a child does on their own: read an analog clock, count the R's in 'strawberry'."

[Click 4, stage 4, near-AGI with gaps]
"The next phase, and this is what Anthropic, OpenAI and Google are building right now: AI is incredibly smart, it almost covers the whole human circle. But for some reason it fails at strange things. There are still gaps."

[Click 5. AGI + summary line appear together]
"And the final phase: when the blob covers EVERYTHING. That's what they call AGI, artificial general intelligence."

[Short pause, letting the room see both elements]

"A PhD in mathematics. Blind to a clock face. An intelligence with a different profile from ours."

NOTES:
- "Strawberry R's", viral case from 2024, GPT-4 got it wrong. If the room doesn't know it, mention it in passing on click 3.
- "A PhD in mathematics, blind to a clock face" is the memorable line, rehearse the cadence.
- LAND to black box: "And weird thing number two, the one that explains why this happens, comes from how this is built."
-->



---

# The black box

<div class="max-w-4xl mx-auto">
  <blockquote class="text-lg italic leading-relaxed p-4 pl-5 border-l-4 border-orange-400" style="font-family: 'Roboto Slab', serif">
    "Starting with GPT-5.1, our models began developing a strange habit: they increasingly mentioned <span style="color: #ff9416; font-weight: 700">goblins, gremlins, and other creatures</span> in their metaphors."
  </blockquote>
  <div class="text-xs opacity-50 mt-1 text-right pr-2">
    OpenAI · <a href="https://openai.com/index/where-the-goblins-came-from/" target="_blank" class="underline"><em>Where the Goblins Came From</em></a> · April 30, 2026
  </div>
  <div class="mt-5 text-base opacity-90 text-center">
    OpenAI investigated what caused it.
    <span class="text-orange-400 font-bold">They couldn't find how it emerged.</span>
  </div>
  <div class="mt-4 p-4 rounded-xl bg-white/5">
    <div class="text-sm opacity-70 mb-2">The fix: add this instruction to the system </div>
    <div class="text-sm italic opacity-90 leading-snug" style="font-family: 'Roboto Slab', serif">
      "Never talk about goblins, gremlins, raccoons, trolls, ogres, pigeons or other animals or creatures unless it is absolutely and unambiguously relevant to the user's query."
    </div>
  </div>
  <div v-click class="mt-6 text-center">
    <div class="text-sm opacity-80">They don't know how it emerged.</div>
    <div class="text-sm opacity-80">They don't know what else is emerging.</div>
    <div class="text-xl font-bold text-orange-400 mt-3">The "fix" isn't understanding, it's saying please.</div>
  </div>
</div>

<!--
Weird thing #2 · Black box · Goblins example (OpenAI, April 30, 2026).

VOICE:
"Weird thing number two. How do you make an AI? You don't program it. You train it. You give it a ton of data and a goal, and it finds the way by itself. When it's done, there's a model that works, and nobody, not even the company that trained it, knows exactly how."

[Pause]

"Let me give you the most recent example. Five days ago, OpenAI published a blog post called 'Where the Goblins Came From'. I'll read it to you verbatim:"

[Slide appears, OpenAI verbatim]

"'Starting with GPT-5.1, our models began developing a strange habit: they increasingly mentioned goblins, gremlins, and other creatures in their metaphors.'"

[Pause for the room to process, some people laugh]

"This is OpenAI talking about its own model. It started putting goblins into answers to users, without anyone asking it to, without anyone knowing why."

[Everything appears at once except the final land]

"OpenAI investigated. And they couldn't find exactly how it emerged. They have a hypothesis about training, but the specific mechanism escapes them."

"And the fix? They added an instruction to the system. I'll read it to you verbatim, it's in the blog post:"

"'Never talk about goblins, gremlins, raccoons, trolls, ogres, pigeons or other animals or creatures unless it is absolutely and unambiguously relevant to the user's query.'"

[Pause]

[Click — the land appears]
"They don't know how it emerged. They don't know what else is emerging. The 'fix' isn't understanding, it's saying please."

NOTES:
- The goblins get a laugh but the room has to process the LAND. Wait for the laugh, then land hard.
- The "fix" via system prompt is the strongest teaching point: it shows the model is NOT controlled, it's begged.
- Memorable line: "The fix isn't understanding, it's saying please."
- Original verbatim always in English (system prompts are NOT translated, the exact text is load-bearing).
- LAND to muzzle/wolf: "And so you can see how flimsy that 'saying please' is, weird thing number three."
-->


---

# The muzzle and the wolf

<div class="grid grid-cols-2 gap-8 mt-8">
  <div class="p-6 rounded-xl bg-white/5">
    <div class="text-xl font-bold mb-3">RLHF: the "muzzle"</div>
    <div class="opacity-70">The AI doesn't understand that doing harm is wrong. It learns that saying "I can't help you with that" gets a reward.</div>
    <div class="mt-3 text-orange-400">The wolf is still a wolf.</div>
  </div>
  <div class="p-6 rounded-xl bg-white/5">
    <div class="text-xl font-bold mb-3">Open-weight: no muzzle</div>
    <div class="opacity-70">Meta releases its models with open weights. Anyone can download them and strip out the safety in minutes.</div>
    <div class="mt-3 text-orange-400">"Uncensored" versions free on the internet.</div>
  </div>
</div>

<div v-click class="mt-8 text-center text-lg opacity-80">
  We know what it does.<br/>
  <span class="text-orange-400 font-bold">We don't know how. We don't know what will stop working.</span>
</div>

<!--
Weird thing #3 · RLHF.
VOICE: "Weird thing number three. The companies train the AI to give polite answers. RLHF. They reward 'I can't help you with that', they punish dangerous answers. But the model doesn't understand that doing harm is wrong, it learns that certain phrases get a reward. It's like putting a muzzle on a wolf. The wolf is still a wolf."
[Pause]
"And with Meta's open-weight models, the muzzle comes off in minutes. There are 'uncensored' versions free on the internet."
[Pause]
[Click]
"We know what it does. We don't know how. We don't know what will stop working."
- LAND transition to Beat 2: "We know what it does. We don't know how. We don't know what will stop working. And even so, this technology is already harming real people. Let's look at it."
- NOTE 2026-05-05: the Mythos slides (April 7, 271 vulnerabilities, day 1) were moved to Beat 2, right before "Concentration of power · the asymmetry". The live case grounds the idea of asymmetry, with the Glasswing list as the concrete piece.
-->

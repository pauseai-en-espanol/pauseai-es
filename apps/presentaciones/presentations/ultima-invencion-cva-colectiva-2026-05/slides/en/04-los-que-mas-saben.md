---
layout: section
---

# What the people who know most are saying

<!--
Beat 4 · 10 min.
Opening: "What you're about to hear aren't my opinions. They're the words of the most respected names in the field. In their own sentences."
-->

---

# This is how the builders think

<div class="mt-4 space-y-3">
  <div class="p-3 rounded-xl bg-white/5 border-l-4 border-orange-400 flex items-start gap-3">
    <img src="/fotos/altman.jpg" class="w-16 h-16 rounded-full object-cover flex-shrink-0 mt-1" onerror="this.style.display='none'" />
    <div>
      <div class="font-bold">Sam Altman</div>
      <div class="opacity-50 text-sm">CEO of OpenAI · 2015</div>
      <div class="mt-1 italic">"AI will probably, most likely, sort of lead to the end of the world. But in the meantime, there will be great companies."</div>
    </div>
  </div>
  <div v-click class="p-3 rounded-xl bg-white/5 border-l-4 border-orange-400 flex items-start gap-3">
    <div class="flex flex-col -space-y-2 flex-shrink-0 mt-1">
      <img src="/fotos/page.jpg" class="w-16 h-16 rounded-full object-cover border-2 border-[#0f172a]" onerror="this.style.display='none'" />
      <img src="/fotos/musk.jpg" class="w-16 h-16 rounded-full object-cover border-2 border-[#0f172a]" onerror="this.style.display='none'" />
    </div>
    <div>
      <div class="font-bold">Larry Page vs. Elon Musk</div>
      <div class="opacity-50 text-sm">Co-founder of Google · in private</div>
      <div class="mt-1 italic">Page wanted to build "a digital god". Musk: "That will destroy humanity." Page called him a <span class="font-bold not-italic text-orange-400">"speciesist"</span> for preferring humans.</div>
    </div>
  </div>
  <div v-click class="p-3 rounded-xl bg-white/5 border-l-4 border-orange-400 flex items-start gap-3">
    <img src="/fotos/sutskever.jpg" class="w-16 h-16 rounded-full object-cover flex-shrink-0 mt-1" onerror="this.style.display='none'" />
    <div>
      <div class="font-bold">Ilya Sutskever</div>
      <div class="opacity-50 text-sm">Co-founder and chief scientist of OpenAI · left the company in 2024</div>
      <div class="mt-1 italic">"The entire surface of the Earth will be covered with solar panels and data centers."</div>
    </div>
  </div>
</div>

<!--
- Altman 2015: "end of the world, great companies".
- Page → Musk: "speciesist". Musk: "I like humanity". Weeks later Musk founded OpenAI.
- Sutskever: "surface covered".
- These are the people building AI. And this is how they think.
- Transition to the full-bleed Sutskever slide: "And the image Sutskever came up with when he said it is this one."
-->

---
class: text-center
---

<style scoped>
.slidev-layout { background-image: url('/surface-earth.png') !important; background-size: cover !important; background-position: center !important; background-color: transparent !important; }
.slidev-layout::before, .slidev-layout::after { display: none !important; }
</style>

<div class="absolute inset-0 flex items-center justify-center px-4">
  <div class="text-center max-w-4xl">
    <blockquote class="text-3xl italic font-bold text-white leading-relaxed" style="font-family: 'Roboto Slab', serif; text-shadow: 0 2px 12px rgba(0,0,0,0.95), 0 0 24px rgba(0,0,0,0.8)">
      "The entire surface of the Earth<br/>will be covered with <span style="color: #ff9416">solar panels and data centers</span>."
    </blockquote>
    <div class="text-sm mt-3 text-white opacity-90" style="text-shadow: 0 1px 6px rgba(0,0,0,0.95)">
      Ilya Sutskever · co-founder of OpenAI
    </div>
  </div>
</div>

<!--
Full-bleed Sutskever slide · Earth image + quote on top.

VOICE:
"The image Sutskever came up with when he said it is this one."
[Slide]
"The entire surface of the Earth. Covered with solar panels and data centers."
[Long pause, 2-3 seconds]
"This is said by the man who was OpenAI's chief scientist for years. And he left the company in 2024."

NOTES:
- Image inherited from UMA: /surface-earth.png (3.2 MB).
- Tone: the silence after the quote does the work. The image is brutal on its own.
- LAND to Russell: "And now, the people who say this shouldn't happen."
-->

---

# Stuart Russell

<div class="mt-4 flex gap-6 items-start">
  <img src="/fotos/russell.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
  <div class="flex-1">
    <div class="opacity-70 text-sm">
      Author of <em>Artificial Intelligence: A Modern Approach</em>, the AI textbook used in practically every university in the world. US Senate, House of Lords, European Parliament.
    </div>
    <div class="opacity-70 text-sm mt-2">
      February 2026: <span class="text-orange-400 font-bold">PauseCon Brussels</span>, PauseAI's conference with MEPs.
    </div>
    <div v-click class="mt-4 p-4 rounded-xl bg-orange-900/20 border-l-4 border-orange-400">
      <div class="italic">"If AI companies succeed in building a superintelligence, most experts think the chance of human extinction is somewhere between 10 and 50 percent: <span class="not-italic text-orange-400 font-bold">that's the equivalent of playing Russian roulette with everyone on the planet</span>."</div>
      <div class="text-xs opacity-50 mt-3">PauseCon Brussels · February 2026</div>
      <div class="mt-3 text-center"><span class="text-orange-400 font-bold">p(doom): ~20%</span></div>
    </div>
  </div>
</div>

<!--
- Russell: author of the reference textbook. US Senate, House of Lords, European Parliament.
- Feb 2026: PauseCon Brussels with MEPs.
- Verbatim: "If AI companies succeed in building a superintelligence, most experts think the chance of human extinction is somewhere between 10 and 50 percent: that's the equivalent of playing Russian roulette with everyone on the planet."
- p(doom) ~20%.
-->

---

# Dario Amodei

<div class="mt-4 flex gap-6 items-start">
<img src="/fotos/amodei.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">CEO of Anthropic · The "safest" AI company</div>

<div class="mt-4 p-5 rounded-xl bg-white/5 border-l-4 border-orange-400">
  <div class="italic text-xl">
    "Humanity is about to be handed almost unimaginable power, and it is deeply unclear whether our social, political, and technological systems possess the maturity to wield it."
  </div>
</div>

<div v-click>
  <div class="mt-6 space-y-3">
    <div class="flex items-start gap-3">
      <span class="text-orange-400">▸</span>
      <span>"A country of geniuses in a datacenter": millions of Nobel-level intelligences, 100x faster</span>
    </div>
    <div class="flex items-start gap-3">
      <span class="text-orange-400">▸</span>
      <span>His models may already be doubling the odds of making biological weapons</span>
    </div>
  </div>
  <div class="mt-4 text-center">
    <span class="text-orange-400 font-bold">p(doom): 25%</span>
  </div>
</div>
</div>
</div>

<!--
- CEO of Anthropic, the "safest" company. They build Claude.
- "Almost unimaginable, deeply unclear whether we have the maturity."
- "Country of geniuses in a datacenter."
- Bioweapons doubled.
- p(doom) 25%.
-->

---

# Yoshua Bengio

<div class="mt-4 flex gap-6 items-start">
<img src="/fotos/bengio.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">Turing Award · First living scientist to reach 1 million academic citations (Nov 2025)</div>

<div class="mt-4 p-4 rounded-xl bg-white/5 border-l-4 border-orange-400">
  <div class="font-bold">International AI Safety Report 2026</div>
  <div class="opacity-70 text-sm mt-1">February 2026 · 100 experts · 30 countries · led by Bengio.</div>
</div>

<div v-click>
  <div class="mt-4 p-5 rounded-xl bg-white/5 border-l-4 border-orange-400">
    <div class="italic text-xl">
      "The ball is <span class="text-orange-400 font-bold not-italic">in policymakers' hands</span>."
    </div>
    <div class="text-xs opacity-50 mt-2">Yoshua Bengio · presenting the report</div>
  </div>
  <div class="mt-4 text-center">
    <span class="text-orange-400 font-bold">p(doom): 50%</span>
    <span class="opacity-50 text-sm ml-2">A coin toss</span>
  </div>
</div>
</div>
</div>

<!--
- Turing Award. First living scientist with 1M citations (Nov 2025).
- Feb 2026: leads the International AI Safety Report 2026. 100 experts, 30 countries.
- "The ball is in policymakers' hands."
- p(doom) 50%.
-->

---

# Geoffrey Hinton

<div class="mt-2 flex gap-6 items-start">
<img src="/fotos/hinton.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">Nobel Prize in Physics 2024 · "The godfather of AI" · Left Google in 2023 to speak freely</div>

<div class="mt-4 space-y-3">
  <div class="p-4 rounded-xl bg-white/5 border-l-4 border-orange-400">
    <div class="italic">"There is an existential threat. We have no idea whether we'll be able to keep control."</div>
    <div class="opacity-50 text-sm mt-1">Nobel speech · December 2024</div>
  </div>
  <div v-click class="p-4 rounded-xl bg-white/5 border-l-4 border-red-400">
    <div class="italic">"I think anybody who said that there's no way it'll lead to the extinction of humans just <span class="not-italic text-orange-400 font-bold">isn't facing reality</span>."</div>
    <div class="opacity-50 text-sm mt-1">CBC Ideas · February 2026</div>
  </div>
</div>

<div v-click class="mt-3 text-center">
  <div class="text-3xl font-bold text-orange-400">&lt;1%</div>
  <div class="text-sm opacity-70">of AI researchers work on the control problem</div>
  <div class="mt-3"><span class="text-orange-400 font-bold">p(doom): 50%+</span></div>
</div>
</div>
</div>

<!--
- Nobel Prize in Physics 2024. Godfather of AI. Left Google in 2023.
- Nobel speech: "existential threat, no idea whether we'll be able to keep control".
- CBC Feb 2026: "anybody who said... just isn't facing reality".
- <1% of researchers working on control.
- p(doom) 50%+.
- "Ask a chicken" available for Q&A.
-->

---

# Yann LeCun: the dissenting voice

<div class="mt-4 flex gap-6 items-start">
<img src="/fotos/lecun.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">Former head of AI at Meta · Turing Award · Founder of AMI Labs ($3.5B) · p(doom): &lt;0.01%</div>

<div class="mt-4 p-4 rounded-xl bg-white/5 border-l-4 border-blue-400">
  <div class="italic">"Existential concerns are complete B.S."</div>
  <div class="mt-2 opacity-70 text-sm">He says AI isn't a natural phenomenon, that we design it, and that we can make it safe like we did with planes.</div>
</div>

<div v-click class="mt-6 space-y-3">
  <div class="flex items-start gap-3">
    <span class="text-orange-400">1.</span>
    <span>LeCun worked at Meta for 12 years. He left to found his own AI startup, valued at $3.5 billion.</span>
  </div>
  <div class="flex items-start gap-3">
    <span class="text-orange-400">2.</span>
    <span>A plane can't decide to change its destination. It can't hack its own navigation. <span class="font-bold">o3 does exactly that.</span></span>
  </div>
  <div class="flex items-start gap-3">
    <span class="text-orange-400">3.</span>
    <span>When 58% of your colleagues say at least 5%, and you say 0.01%, <span class="text-orange-400 font-bold">the burden of proof is on you.</span></span>
  </div>
</div>
</div>
</div>

<!--
- In the spirit of honesty: not everyone agrees.
- LeCun: "B.S.", p(doom) <0.01%.
- 1) AMI Labs $3.5B, an enormous stake. 2) A plane doesn't hack its navigation, o3 does. 3) 58% of colleagues vs 0.01%, the burden of proof is on you.
-->

---

# p(doom): the probability of catastrophe

<div class="mt-4 text-sm opacity-50">What's the probability that AI causes extinction?</div>

<div class="mt-4 space-y-1 text-sm">
  <div class="flex items-center gap-2">
    <div class="w-44 text-right">Geoffrey Hinton</div>
    <div class="flex-1 bg-white/10 rounded-full h-5 overflow-hidden"><div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs" style="width:50%">50%+</div></div>
  </div>
  <div class="flex items-center gap-2">
    <div class="w-44 text-right">Yoshua Bengio</div>
    <div class="flex-1 bg-white/10 rounded-full h-5 overflow-hidden"><div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs" style="width:50%">50%</div></div>
  </div>
  <div class="flex items-center gap-2">
    <div class="w-44 text-right">Dario Amodei</div>
    <div class="flex-1 bg-white/10 rounded-full h-5 overflow-hidden"><div class="bg-yellow-500 h-full rounded-full flex items-center justify-end pr-2 text-xs" style="width:25%">25%</div></div>
  </div>
  <div class="flex items-center gap-2">
    <div class="w-44 text-right">Stuart Russell</div>
    <div class="flex-1 bg-white/10 rounded-full h-5 overflow-hidden"><div class="bg-yellow-500 h-full rounded-full flex items-center justify-end pr-2 text-xs" style="width:20%">~20%</div></div>
  </div>
  <div class="flex items-center gap-2">
    <div class="w-44 text-right opacity-70">2,778 researchers (mean)</div>
    <div class="flex-1 bg-white/10 rounded-full h-5 overflow-hidden"><div class="bg-yellow-500 h-full rounded-full flex items-center justify-end pr-2 text-xs" style="width:14%">14%</div></div>
  </div>
</div>

<div class="mt-3 flex gap-4 items-center">
  <div class="flex-1 bg-white rounded-lg p-2">
    <img src="/screenshots/ai-survey-extinction-mean.png" class="w-full" />
  </div>
  <div class="flex-1 text-center">
    <div class="text-sm opacity-50">58% of researchers: at least a 5% probability</div>
    <div class="mt-2 text-xs opacity-30">Source: Grace et al. (2024), survey of 2,778 AI researchers. <a href="https://arxiv.org/abs/2401.02843" target="_blank" class="underline">arxiv.org/abs/2401.02843</a></div>
  </div>
</div>

<!--
- Hinton 50%+, Bengio 50%, Amodei 25%, Russell ~20%.
- Survey of 2,778 researchers: mean 14%. 58% at least 5%.
- LeCun <0.01%, practically alone.
-->

---
layout: center
class: text-center
---

<div class="space-y-6">
  <div class="text-xl opacity-50 mb-4">Catastrophic risk we consider acceptable:</div>

  <div class="flex items-center justify-center gap-6">
    <div class="text-lg whitespace-nowrap text-right">Commercial flight</div>
    <div class="text-3xl font-bold text-green-400">1 in 5,000,000</div>
    <div class="text-xs opacity-40">per flight <span class="ml-2">(0.00002%)</span></div>
  </div>
  <div v-click class="flex items-center justify-center gap-6">
    <div class="text-lg whitespace-nowrap text-right">Catastrophic nuclear accident</div>
    <div class="text-3xl font-bold text-green-400">1 in 100,000</div>
    <div class="text-xs opacity-40">per year <span class="ml-2">(0.001%)</span></div>
  </div>
  <div v-click>
    <div class="flex items-center justify-center gap-6">
      <div class="text-lg whitespace-nowrap text-right">Extinction by AI</div>
      <div class="text-5xl font-bold text-red-400">1 in 7</div>
      <div class="text-xs opacity-40">(14%) according to 2,778 researchers · Grace et al., 2024</div>
    </div>
    <div class="text-xl mt-8 opacity-70 text-center">
      <span class="text-orange-400 font-bold">As a civilization, we are accepting this risk for our species.</span>
    </div>
  </div>
</div>

<!--
- Aviation: 1 in 5M per flight. Nuclear: 1 in 100K per year.
- AI: 14%. 1 in 7.
- We have precaution standards. We don't apply them here.
- Direct LAND to Beat 5: "We have the most respected names in the field, the companies themselves, the safety institutes, the United Nations. All saying there's a non-negligible risk. The question is: what do we do?"
-->

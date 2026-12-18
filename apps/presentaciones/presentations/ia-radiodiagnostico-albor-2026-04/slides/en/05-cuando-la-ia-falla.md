---
layout: section
---

# When AI gets imaging wrong

<div class="text-xl opacity-70 mt-2">And it does so with the same confidence as when it gets it right</div>

<!--
- Pivot: so far we've talked about AI in general. Now we're entering your territory.
- "AI in medical imaging is one of the most advanced areas. And also one of the ones that fails most silently."
-->

---
layout: default
---

# The hospital logo

<div class="mt-4 grid grid-cols-2 gap-8">
  <div>
    <div class="text-lg mb-3">Zech et al., 2018</div>
    <div class="space-y-3 text-base">
      <div>An AI learned to detect <span class="font-bold">pneumonia</span> on chest X-rays with high accuracy.</div>
      <div>When they analyzed what the network was looking at, they found something uncomfortable.</div>
      <div v-click="1" class="p-3 bg-red-50 rounded border border-red-200">
        <div class="font-bold text-red-700">It wasn't looking at the lungs.</div>
        <div class="text-sm opacity-80 mt-1">It was looking at the <span class="font-bold">children's hospital logo</span> in the corner of the image.</div>
      </div>
    </div>
  </div>

  <div v-click="1" class="flex items-center justify-center">
    <div class="p-5 bg-gray-50 rounded-lg border border-gray-200 max-w-sm">
      <div class="text-sm opacity-80 leading-relaxed">
        The children's hospital's X-rays had more pneumonia.<br/><br/>
        The AI learned the shortcut:<br/>
        <span class="font-mono">"Pediatric logo? → Pneumonia"</span>.<br/><br/>
        <span class="opacity-70">Within that hospital, high accuracy.</span><br/>
        <span class="font-bold">At another hospital without the logo: it collapsed.</span>
      </div>
    </div>
  </div>
</div>

<div v-click="2" class="mt-6 text-center text-lg font-bold text-orange-500">
  This is called <span class="italic">shortcut learning</span>.<br/>
  <span class="font-normal opacity-70 text-base">Learning the shortcut, not the task.</span>
</div>

<!--
- A classic case of shortcut learning: Zech et al., PLOS Medicine 2018
- The AI didn't learn to see pneumonia. It learned to recognize which hospital the image came from.
- Click 1: the reveal — the AI wasn't looking at what we thought + the explanation of the shortcut (both at once)
- Key point: with the children's hospital's own data, the metrics looked good. The shortcut was only discovered when it was validated externally.
- Click 2: the technical name — shortcut learning.
- "When you validate an AI only with data from the same place you trained it, you could be measuring anything except what you think."
- TODO source: Zech JR et al., PLOS Medicine 2018, "Variable generalization performance of a deep learning model..."
-->

---
layout: default
---

# Invisible bias: not all patients are equal to AI

<div class="mt-4">
  <div class="text-lg mb-2">Seyyed-Kalantari et al., <span class="font-mono text-sm opacity-70">Nature Medicine 2021</span></div>

  <div class="p-4 bg-gray-50 rounded-lg">
    <div class="text-base">They audited the most widely used chest X-ray AIs in the US. All approved. All "working well" according to their metrics.</div>
  </div>

  <div v-click class="mt-5 grid grid-cols-3 gap-3 text-center">
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ error</div>
      <div class="text-xs opacity-80 mt-1">in<br/><span class="font-bold">Black</span> patients</div>
    </div>
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ error</div>
      <div class="text-xs opacity-80 mt-1">in<br/><span class="font-bold">women</span></div>
    </div>
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ error</div>
      <div class="text-xs opacity-80 mt-1">in<br/><span class="font-bold">low-income</span> patients</div>
    </div>
  </div>

  <div v-click class="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
    <div class="text-base">
      The AIs systematically <span class="font-bold">underdiagnosed</span> these groups.
    </div>
    <div class="text-sm opacity-80 mt-2">Not out of malice. Because they were trained on data where those patients were underrepresented or more poorly labeled.</div>
  </div>
</div>

<!--
- Seyyed-Kalantari et al., Nature Medicine 2021: "Underdiagnosis bias of artificial intelligence algorithms applied to chest radiographs"
- AI is a mirror of its data. Biased data → biased AI.
- In imaging this is especially serious, because the bias is invisible to whoever reads the report.
- "If the AI says 'normal' for a Black woman and the hospital trusts it, the disease goes unseen."
- Teaching point: overall accuracy can be high and the demographic bias huge. The metric is misleading.
- TODO source: Seyyed-Kalantari L et al., Nature Medicine 2021
-->

---
layout: center
class: text-center
---

<div class="max-w-2xl mx-auto">
  <div class="text-3xl font-bold leading-tight">
    A confident AI<br/>never says "I don't know".
  </div>

  <div v-click class="mt-8 text-xl opacity-80">
    Its errors arrive<br/>in the same confident voice as its correct answers.
  </div>

  <div v-click class="mt-10 text-2xl font-bold text-orange-500">
    You can say "I don't know".<br/>
    <span class="font-normal text-lg opacity-80">And today, that's a superpower.</span>
  </div>
</div>

<!--
- Closing the block: the central idea.
- Today's AI doesn't quantify its uncertainty well. It gives confident answers when it doesn't know.
- A trained human can doubt, ask for a second opinion, repeat the X-ray. An AI can't.
- "That ability of yours to say 'this doesn't add up' is what the machine STILL doesn't have."
- Natural transition to block 4: "when AI does harm (not just in imaging, in general)"
-->

---
layout: section
---

# AI in imaging: where you come in

<div class="text-xl opacity-70 mt-2">What it does well, what it does badly, what's left for you</div>

<!--
- "We've seen how AI fails in imaging. Now: where does it work? And where does it still fall short?"
- This block connects directly with their day-to-day work
- Back to Hinton: his prediction was simplistic. The reality is more interesting.
-->

---
layout: default
---

# Back to Hinton: what was he right about?

<div class="mt-4 grid grid-cols-2 gap-6">
  <div>
    <div class="text-lg mb-3 font-bold text-green-700">AI does work in...</div>
    <div class="space-y-2 text-sm">
      <div class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Mammography screening</div>
        <div class="opacity-80">Detecting breast cancer lesions. In some studies it matches or beats the average radiologist.</div>
      </div>
      <div v-click class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Stroke triage on CT</div>
        <div class="opacity-80">Viz.ai, RapidAI: detect large vessel occlusion in seconds and alert the neurologist.</div>
      </div>
      <div v-click class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Lung nodules</div>
        <div class="opacity-80">Chest CT. Automatic measurement and follow-up.</div>
      </div>
      <div v-click class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Diabetic retinopathy</div>
        <div class="opacity-80">IDx-DR: the first autonomous AI approved by the FDA, in 2018.</div>
      </div>
    </div>
  </div>

  <div v-click="4" class="flex items-center justify-center">
    <div class="p-5 bg-orange-50 rounded-lg border border-orange-200 max-w-sm">
      <div class="text-3xl font-bold text-orange-600">+800</div>
      <div class="text-sm mt-2 opacity-80">AI products approved by the FDA for clinical use.</div>
      <div class="text-sm mt-2 opacity-80"><span class="font-bold">Most of them are in radiology.</span></div>
      <div class="text-xs opacity-60 mt-3 italic">2025 data</div>
    </div>
  </div>
</div>

<!--
- Hinton wasn't entirely wrong: AI DID make it into medical imaging.
- Go through the areas one by one
- Mammography: DeepMind 2020, several studies with mixed but promising results
- Viz.ai / RapidAI: stroke triage, used in hundreds of hospitals
- Nodules: very well-established CAD tools
- IDx-DR: the first autonomous AI device approved by the FDA (2018), diabetic retinopathy
- Final click: 800+ FDA-approved tools. Most in radiology. It's the specialty most "invaded" by AI.
- "It's not that AI is useless. It's that it doesn't do what Hinton thought it would."
- TODO source: FDA list of AI/ML-enabled medical devices (update the date and figure)
-->

---
layout: default
---

# What AI doesn't see... and you do

<div class="mt-4">
  <div class="p-5 bg-gray-50 rounded-lg border-l-4 border-orange-500">
    <div class="text-base italic opacity-90">
      The imaging technologist is the one who <span class="font-bold">sees the patient come in</span>,
      <span class="font-bold">positions</span> the body so the machine can see,
      <span class="font-bold">detects</span> when something is going wrong in the acquisition,
      and <span class="font-bold">speaks up</span> when they notice something outside the protocol.
    </div>
  </div>

  <div v-click class="mt-6 grid grid-cols-2 gap-4">
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">Before the image</div>
      <div class="text-xs opacity-80 mt-1">
        Patient preparation, contrast media, radiation safety, correct positioning, a protocol suited to the clinical case
      </div>
    </div>
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">During</div>
      <div class="text-xs opacity-80 mt-1">
        Patient monitoring, artifact detection, image quality, safety, communication
      </div>
    </div>
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">After</div>
      <div class="text-xs opacity-80 mt-1">
        Post-processing, reconstructions, sending to PACS, spotting incidents, communication with the radiologist
      </div>
    </div>
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">Always</div>
      <div class="text-xs opacity-80 mt-1">
        Human care. Looking people in the eye. Noticing that something isn't right. Asking for help. Doubting.
      </div>
    </div>
  </div>
</div>

<!--
- Your job is much more than "pushing buttons"
- A chronological walk through the process: before / during / after / always
- AI can't do any of these things (or does them badly)
- "When someone tells you 'AI is going to replace you', ask them: will it replace me positioning the patient? Noticing an artifact? Calming down someone who's claustrophobic? Talking to the radiologist?"
-->

---
layout: center
---

# The last filter is you

<div class="mt-6 space-y-4 text-left max-w-2xl mx-auto">

- 🏥 AI **is already** in PACS, in mammography units, in emergency CT. You'll be working alongside it every day.

- ⚠️ But AI **doesn't doubt**. It doesn't know what it doesn't know. It doesn't know your patient.

- 🧑‍⚕️ **You do.** A technologist who knows what you've seen today is the difference between a machine used well and a silent error.

</div>

<!--
- Closing the block: an empowering message, without false reassurance
- AI already works alongside them. Period.
- What matters is knowing WHAT it does well and WHAT it does badly. Today they know.
- Transition to Block 7: "What can you do?"
-->

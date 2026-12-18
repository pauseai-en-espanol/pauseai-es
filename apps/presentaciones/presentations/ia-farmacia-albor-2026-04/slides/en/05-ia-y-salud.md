---
layout: section
---

# AI and health: what it means for you

<div class="text-xl opacity-70 mt-2">You're going to work with these tools. You need to know this.</div>

<!--
- "Everything so far affects everyone. But what comes next affects you in particular."
- "You're going to work in pharmacies and drugstores. AI is already there."
- This block connects directly with their future profession
-->

---
layout: default
---

# AI is trained on data. What data?

<div class="mt-4 grid grid-cols-2 gap-6">
  <div>
    <div class="space-y-3">
      <div class="p-3 bg-red-50 rounded-lg border border-red-200">
        <div class="text-3xl font-bold text-red-600">78%</div>
        <div class="text-sm">of genomic studies (GWAS)<br/>were done with <span class="font-bold">European populations</span></div>
      </div>
      <div v-click class="p-3 bg-red-50 rounded-lg border border-red-200">
        <div class="text-3xl font-bold text-red-600">80%</div>
        <div class="text-sm">of dermatology images<br/>are of <span class="font-bold">light skin</span> (Fitzpatrick I-III)</div>
      </div>
      <div v-click class="p-3 bg-red-50 rounded-lg border border-red-200">
        <div class="text-3xl font-bold text-red-600">40%</div>
        <div class="text-sm">female participation<br/>in <span class="font-bold">cardiology trials</span></div>
      </div>
    </div>
  </div>

  <div v-click class="flex items-center">
    <div class="p-4 bg-orange-50 rounded-lg border border-orange-300">
      <div class="font-bold text-orange-600 mb-2">What does this mean?</div>
      <div class="text-sm">If a diagnostic AI is trained on data from white European men, <span class="font-bold">it works worse for everyone else</span>. It isn't neutral. It reflects the biases in its data.</div>
      <div class="text-sm mt-2">In pharmacy: dosing, side effects and interactions can vary by sex, ethnicity and genetics. <span class="font-bold">AI doesn't take into account what isn't in its data.</span></div>
    </div>
  </div>
</div>

<!--
- 78% of GWAS on Europeans: genetic models are worse for 85% of the world's population
- 80% of dermatology on light skin: a melanoma-detection AI fails more often on dark skin
- 40% women in cardiology: heart attacks have different symptoms in women, but AI doesn't learn this well
- "At the pharmacy you're going to serve ALL kinds of people. AI wasn't trained for all of them."
- Key fact for them: pharmacogenomics varies by ethnicity. An AI trained on biased data gives biased recommendations.
-->

---
layout: default
---

# A real case: UnitedHealth / nH Predict (2023)

<div class="p-5 bg-gray-50 rounded-lg border-l-4 border-red-500 mt-4">

UnitedHealth, the largest health insurer in the US, used an algorithm called **nH Predict** to decide how many days of rehab or nursing-home care elderly patients received.

Of the patients who appealed the algorithm's decisions, **90% won their appeal**. The algorithm was constantly wrong.

<div v-click>

But UnitedHealth ordered its employees to **follow the algorithm anyway**. Elderly patients were kicked out of rehab before they could walk.

</div>
</div>

<div v-click class="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-300 text-sm">

**Class action lawsuit** (November 2023), US Congress investigation (2024). The same company had already been caught in 2019 with another algorithm that discriminated against Black patients.

</div>

<!--
- UnitedHealth / NaviHealth: the nH Predict algorithm
- It decided how many days of post-acute care (rehab, nursing home) you got
- 90% of appeals won by patients - only ~0.2% appealed (Stat News, court case Nov. 2023)
- But the company instructed employees to follow the algorithm regardless
- Elderly patients thrown out of rehab centers prematurely
- Class action lawsuit November 2023, Congressional investigation 2024
- Pattern: same company, 2019 racial discrimination, 2023 denial of care
- "Imagine a system like that deciding whether your patient gets their treatment. And you at the pharmacy, carrying out that decision."
- VERIFY: find the exact source (Stat News investigation, court case)
-->

---
layout: default
---

# MegaSyn: from curing to killing in 6 hours

<div class="grid grid-cols-2 gap-6 mt-4">
  <div class="p-5 bg-green-50 rounded-lg border border-green-300">

**💊 Designed to**

Discover new, safe drugs. An AI model that predicts molecular toxicity to **avoid dangerous compounds**.

<span class="text-xs opacity-60">Collaborations Pharmaceuticals, 2022</span>

  </div>
  <div v-click class="p-5 bg-red-50 rounded-lg border border-red-300">

**☠️ Flipped to**

Instead of "find safe molecules", they told it "find molecules that are **as toxic as possible**".

**6 hours → 40,000 potentially lethal molecules**

<span class="text-xs opacity-60">Including variants of nerve agents such as VX</span>

  </div>
</div>

<div v-click class="mt-4 p-3 bg-orange-50 rounded-lg border border-orange-300 text-center text-sm">

The same tool that can discover the next antibiotic **can design the next biochemical weapon**. This is called "dual use".

</div>

<!--
- MegaSyn: a real case, published in Nature Machine Intelligence
- The company did drug discovery - it looked for safe drugs
- The researchers asked themselves: "what if we flip the objective function?"
- 6 hours. 40,000 especially toxic molecules. Some similar to VX (a banned nerve agent).
- "The AI that can discover your next medicine can design the next poison."
- Dual use: the same tool, two opposite directions
- Direct relevance for pharmacy: pharmaceutical AI isn't inherently good or bad
-->

---
layout: default
---

# Jobs: let's be clear

<div class="mt-4 space-y-4">
  <div class="p-4 bg-gray-50 rounded-lg border border-gray-200">
    <div class="text-sm opacity-50">Dario Amodei, CEO of Anthropic (the makers of Claude):</div>
    <blockquote class="mt-2 text-lg">
      "AI will eliminate 50% of entry-level office jobs within 1 to 5 years."
    </blockquote>
  </div>

  <div v-click class="grid grid-cols-2 gap-4">
    <div class="p-3 bg-red-50 rounded-lg text-center">
      <div class="text-2xl font-bold text-red-600">92 million</div>
      <div class="text-xs opacity-70">jobs displaced<br/>by 2030 (World Economic Forum)</div>
    </div>
    <div class="p-3 bg-red-50 rounded-lg text-center">
      <div class="text-2xl font-bold text-red-600">-14%</div>
      <div class="text-xs opacity-70">hiring of 22-25-year-olds<br/>in AI-exposed sectors (Anthropic)</div>
    </div>
  </div>

  <div v-click class="p-4 bg-green-50 rounded-lg border border-green-300 text-sm">

**But pharmacy has an advantage.** Human contact, physical presence, clinical judgment and legal responsibility aren't easy to automate. **Your profession is one of the most resilient, if you train well.**

  </div>
</div>

<!--
- Amodei is the CEO of the company that makes Claude. He's not a pessimist - he's the one building the AI.
- 92 million jobs (WEF): a brutal number
- -14% hiring of young people: Anthropic's data on "labor exposure" - it affects them directly
- BUT: pharmacy is special. Human contact, physical presence, legal responsibility.
- "An AI can suggest a dose. It can't look the patient in the eye and decide whether they're OK."
- Message: it's not "there will be no work", it's "the work will be different"
-->

---
layout: center
---

# The last filter is you

<div class="mt-6 space-y-4 text-left max-w-2xl mx-auto">

- 🏥 There are already **automated dispensers**, AI interaction-checking systems, and health chatbots in pharmacies.

- ⚠️ AI doesn't know what it doesn't know. **It has no doubts. It doesn't ask for a second opinion.** It doesn't know the patient in front of you.

- 🧑‍⚕️ **You do.** A pharmacy technician who knows what you've seen today is the difference between a system that works and one that does harm.

</div>


<!--
- "You're going to be pharmacy technicians. Between an algorithm and a patient, it's going to be YOU."
- AI in pharmacy already exists: automated dispensers, interaction alerts, chatbots
- But AI doesn't doubt, doesn't ask, doesn't know the patient
- YOU can do that
- Empowering message: you're not being replaced. You're becoming MORE necessary.
- "You won't be replaced by an AI. But you could be by someone who knows how to use it AND question it."
-->

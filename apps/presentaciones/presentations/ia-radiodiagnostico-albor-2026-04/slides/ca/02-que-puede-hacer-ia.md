---
layout: center
class: text-center
---

# Què pot fer la IA avui?

<div class="text-lg opacity-60 mt-2">Primer: el que els experts no van encertar</div>

<!--
- "Per entendre què pot fer la IA, primer mireu què va predir la gent que més en sap, d'IA. I es va equivocar."
- Dues prediccions fallides. En direccions oposades.
- No repassarem què sap la IA — mirarem quant s'equivoca la gent en predir-ho.
-->

---
layout: center
class: text-center
---

# Predicció 1

<div class="max-w-3xl mx-auto">
  <div class="text-xs opacity-60 mt-4 font-mono">Toronto, 2016</div>

  <blockquote class="text-xl leading-relaxed italic border-l-4 border-orange-500 pl-6 text-left mt-4">
    "Hauríem de deixar de formar radiòlegs ja. D'aquí a cinc anys el deep learning ho farà millor que ells."
  </blockquote>

  <div class="opacity-80 mt-3 text-sm text-center">
    <span class="font-bold">Geoffrey Hinton</span> · "Padrí" del deep learning · Premi Turing · Nobel de Física 2024
  </div>

  <div v-click class="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200 text-left">
    <span class="opacity-60">10 anys després:</span>
    <span class="font-bold">els radiòlegs continuen aquí. I vosaltres, els tècnics d'imatge, també.</span>
  </div>

  <div v-click class="mt-4 text-base font-bold text-orange-500">
    Es va quedar curt. La IA no va arribar en 5 anys com prometia.
  </div>
</div>

<!--
- Hinton no és qualsevol: va posar les bases del deep learning modern. Nobel de Física 2024.
- El 2016, en una conferència a Toronto, va dir això literalment. No era broma.
- Clic 1: reality check. Deu anys després, els radiòlegs continuen. Els tècnics d'imatge també.
- Clic 2: "es va quedar curt". La predicció era agressiva, massa. Punt clau: fins i tot els que més en saben, d'IA, s'equivoquen a l'alça.
- TODO font: vídeo/àudio del Machine Learning and the Market for Intelligence, 2016
-->

---
layout: default
---

# Predicció 2

<div class="text-xs opacity-60 mb-4 font-mono text-center">Grace et al. — enquesta a 2.778 investigadors d'IA, 2022</div>

<div class="grid grid-cols-2 gap-8 mt-6">
  <div class="text-center">
    <div class="text-6xl font-black text-orange-500">2047</div>
    <div class="text-base mt-2">Any en què van predir<br/>la IA de nivell humà</div>
  </div>
  <div v-click class="text-center">
    <div class="text-6xl font-black text-red-500">2023</div>
    <div class="text-base mt-2">Any en què la IA<br/>va aprovar l'SAT, l'examen de Dret,<br/>l'USMLE i 30+ exàmens professionals</div>
  </div>
</div>

<div v-click class="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
  Es van passar de llarg. La IA va arribar <span class="font-bold">24 anys abans</span> del previst.
</div>

<!--
- Grace et al. 2022: enquesta a ~2.800 investigadors d'IA. Mediana: HLMI el 2047.
- GPT-4 (març de 2023): va aprovar l'SAT (percentil 89-93), el bar exam, l'USMLE, més de 30 exàmens professionals.
- Clic 1: 2023, no 2047.
- Clic 2: es van passar de llarg. 24 anys d'error.
- Punt clau: la gent que construeix això no sap quan arribarà. S'equivoca a l'alça I a la baixa.
-->

---
layout: center
class: text-center
---

<div class="max-w-2xl mx-auto">
  <div class="text-3xl font-bold leading-tight">
    Dues prediccions, dos errors oposats.
  </div>

  <div v-click class="mt-8 text-xl opacity-80 leading-relaxed">
    Els experts no saben quan arribarà una cosa.<br/>
    Només que arriba <span class="text-orange-500 font-bold">abans o després</span> del que creuen.
  </div>

  <div v-click class="mt-10 text-base opacity-60 italic">
    La IA no pregunta si estem preparats.
  </div>
</div>

<!--
- Marc del bloc: no som capaços de predir la IA.
- Hinton es va quedar curt (va predir 5 anys, no va passar). Grace es va passar de llarg (va predir 24 anys, va arribar en un).
- Clic 1: els experts no saben quan arribarà. Només que arriba mal calculat.
- Clic 2: implicació — no podem esperar a estar "preparats". Hem d'aprendre a conviure amb la incertesa.
- Transició a la diapositiva següent: "i mentrestant, què fa avui?"
-->

---
layout: default
---

# D'eina a agent

<div class="mt-6 space-y-4">
  <div class="flex items-start gap-4">
    <div class="text-3xl">🔧</div>
    <div>
      <div class="font-bold text-lg">Abans: eina</div>
      <div class="opacity-70">Li preguntes, et respon. Tu decideixes què fer.</div>
    </div>
  </div>

  <div v-click class="flex items-start gap-4">
    <div class="text-3xl">🤖</div>
    <div>
      <div class="font-bold text-lg text-orange-500">Ara: agent</div>
      <div class="opacity-70">Li dones un objectiu i actua sola. Navega per internet, escriu codi, envia correus, pren decisions.</div>
    </div>
  </div>
</div>

<!--
- Eina: ChatGPT quan li preguntes alguna cosa i tu decideixes
- Agent: li dius "organitza'm el viatge" i reserva vols, hotels, envia correus
- "I què passa quan una cosa que pren decisions tota sola... s'equivoca?"
-->

---
layout: center
---

# La velocitat a què millora

<div class="mt-4">
  <img src="/screenshots/metr-time-horizons.png" class="max-h-80 mx-auto rounded-lg shadow-lg border border-gray-200" />
  <div class="text-xs opacity-50 mt-2 text-center">Font: METR, Time horizon of software tasks</div>
</div>

<div v-click class="mt-6 text-center text-lg opacity-80">
  El 2023 resolia tasques de <span class="font-bold">minuts</span>. El 2026, tasques de <span class="font-bold">setmanes</span>.<br/>
  Es duplica cada 4-6 mesos.
</div>

<!--
- Assenyalar la corba: "Fixeu-vos en la forma. Això no és un creixement normal. És exponencial."
- Dada de METR: el 2023 resolia tasques de minuts, el 2026 tasques de setmanes
- Es duplica cada 4-6 mesos
- "I què passa quan una cosa que pren decisions tota sola... s'equivoca?"
- Transició al bloc següent
-->

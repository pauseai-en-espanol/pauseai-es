---
layout: section
---

# IA i salut: el que us toca

<div class="text-xl opacity-70 mt-2">Treballareu amb aquestes eines. Necessiteu saber això.</div>

<!--
- "Tot l'anterior afecta tothom. Però el que ve ara us afecta especialment a vosaltres."
- "Treballareu en farmàcies i parafarmàcies. La IA ja hi és."
- Aquest bloc connecta directament amb la seva futura professió
-->

---
layout: default
---

# La IA s'entrena amb dades. Quines dades?

<div class="mt-4 grid grid-cols-2 gap-6">
  <div>
    <div class="space-y-3">
      <div class="p-3 bg-red-50 rounded-lg border border-red-200">
        <div class="text-3xl font-bold text-red-600">78%</div>
        <div class="text-sm">dels estudis genòmics (GWAS)<br/>es van fer amb <span class="font-bold">població europea</span></div>
      </div>
      <div v-click class="p-3 bg-red-50 rounded-lg border border-red-200">
        <div class="text-3xl font-bold text-red-600">80%</div>
        <div class="text-sm">de les imatges en dermatologia<br/>són de <span class="font-bold">pell clara</span> (Fitzpatrick I-III)</div>
      </div>
      <div v-click class="p-3 bg-red-50 rounded-lg border border-red-200">
        <div class="text-3xl font-bold text-red-600">40%</div>
        <div class="text-sm">de participació femenina<br/>en <span class="font-bold">assajos de cardiologia</span></div>
      </div>
    </div>
  </div>

  <div v-click class="flex items-center">
    <div class="p-4 bg-orange-50 rounded-lg border border-orange-300">
      <div class="font-bold text-orange-600 mb-2">Què vol dir això?</div>
      <div class="text-sm">Si una IA de diagnòstic s'entrena amb dades d'homes blancs europeus, <span class="font-bold">funciona pitjor amb qualsevol altra persona</span>. No és neutral. Reflecteix els biaixos de les seves dades.</div>
      <div class="text-sm mt-2">En farmàcia: la dosificació, els efectes secundaris i les interaccions poden variar segons el sexe, l'ètnia i la genètica. <span class="font-bold">La IA no té en compte el que no té a les dades.</span></div>
    </div>
  </div>
</div>

<!--
- 78% de GWAS amb europeus: els models genètics són pitjors per al 85% de la població mundial
- 80% de dermatologia amb pell clara: una IA de detecció de melanoma falla més en pell fosca
- 40% de dones en cardiologia: l'infart té símptomes diferents en les dones, però la IA no ho aprèn bé
- "A la farmàcia atendreu TOTA mena de persones. La IA no va ser entrenada per a totes."
- Dada clau per a ells: la farmacogenòmica varia segons l'ètnia. Una IA entrenada amb dades esbiaixades dona recomanacions esbiaixades.
-->

---
layout: default
---

# Cas real: UnitedHealth / nH Predict (2023)

<div class="p-5 bg-gray-50 rounded-lg border-l-4 border-red-500 mt-4">

UnitedHealth, la companyia asseguradora més gran dels EUA, va fer servir un algorisme anomenat **nH Predict** per decidir quants dies de rehabilitació o residència rebien els pacients grans.

Dels pacients que van recórrer les decisions de l'algorisme, el **90% va guanyar el recurs**. L'algorisme s'equivocava constantment.

<div v-click>

Però UnitedHealth va ordenar als seus empleats que **seguissin l'algorisme igualment**. Pacients ancians expulsats de rehabilitació abans de poder caminar.

</div>
</div>

<div v-click class="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-300 text-sm">

**Demanda col·lectiva** (novembre de 2023), investigació del Congrés dels EUA (2024). La mateixa empresa ja havia estat enxampada el 2019 amb un altre algorisme que discriminava pacients negres.

</div>

<!--
- UnitedHealth / NaviHealth: algorisme nH Predict
- Decidia quants dies de post-acute care (rehabilitació, residència) rebies
- 90% d'apel·lacions guanyades pels pacients - només en apel·lava un ~0,2% (Stat News, cas judicial nov. 2023)
- Però l'empresa va donar instruccions als empleats perquè seguissin l'algorisme igualment
- Pacients ancians expulsats de centres de rehabilitació prematurament
- Demanda col·lectiva novembre de 2023, investigació del Congrés 2024
- Patró: mateixa empresa, 2019 discriminació racial, 2023 denegació de cures
- "Imagineu que un sistema així decideix si el vostre pacient rep el seu tractament. I vosaltres a la farmàcia, executant aquesta decisió."
- VERIFICAR: buscar la font exacta (investigació de Stat News, cas judicial)
-->

---
layout: default
---

# MegaSyn: de curar a matar en 6 hores

<div class="grid grid-cols-2 gap-6 mt-4">
  <div class="p-5 bg-green-50 rounded-lg border border-green-300">

**💊 Dissenyat per**

Descobrir nous fàrmacs segurs. Un model d'IA que prediu la toxicitat molecular per **evitar compostos perillosos**.

<span class="text-xs opacity-60">Collaborations Pharmaceuticals, 2022</span>

  </div>
  <div v-click class="p-5 bg-red-50 rounded-lg border border-red-300">

**☠️ Invertit per**

En lloc de "busca molècules segures", li van dir "busca molècules **tan tòxiques com sigui possible**".

**6 hores → 40.000 molècules potencialment letals**

<span class="text-xs opacity-60">Incloent-hi variants d'agents nerviosos com el VX</span>

  </div>
</div>

<div v-click class="mt-4 p-3 bg-orange-50 rounded-lg border border-orange-300 text-center text-sm">

La mateixa eina que pot descobrir el proper antibiòtic **pot dissenyar la propera arma bioquímica**. Això s'anomena "ús dual".

</div>

<!--
- MegaSyn: cas real, publicat a Nature Machine Intelligence
- L'empresa feia drug discovery - buscava fàrmacs segurs
- Els investigadors es van preguntar: "i si invertim la funció objectiu?"
- 6 hores. 40.000 molècules especialment tòxiques. Algunes de similars al VX (agent nerviós prohibit).
- "La IA que pot descobrir el vostre proper medicament pot dissenyar el proper verí."
- Ús dual: la mateixa eina, dues direccions oposades
- Rellevància directa per a la farmàcia: la IA farmacèutica no és inherentment bona ni dolenta
-->

---
layout: default
---

# L'ocupació: parlem clar

<div class="mt-4 space-y-4">
  <div class="p-4 bg-gray-50 rounded-lg border border-gray-200">
    <div class="text-sm opacity-50">Dario Amodei, CEO d'Anthropic (creadors de Claude):</div>
    <blockquote class="mt-2 text-lg">
      "La IA eliminarà el 50% dels llocs de treball júnior d'oficina d'aquí a 1-5 anys."
    </blockquote>
  </div>

  <div v-click class="grid grid-cols-2 gap-4">
    <div class="p-3 bg-red-50 rounded-lg text-center">
      <div class="text-2xl font-bold text-red-600">92 milions</div>
      <div class="text-xs opacity-70">de llocs de treball desplaçats<br/>d'aquí al 2030 (Fòrum Econòmic Mundial)</div>
    </div>
    <div class="p-3 bg-red-50 rounded-lg text-center">
      <div class="text-2xl font-bold text-red-600">-14%</div>
      <div class="text-xs opacity-70">contractació de joves de 22-25 anys<br/>en sectors exposats a la IA (Anthropic)</div>
    </div>
  </div>

  <div v-click class="p-4 bg-green-50 rounded-lg border border-green-300 text-sm">

**Però la farmàcia té un avantatge.** El tracte humà, la presència física, el judici clínic i la responsabilitat legal no s'automatitzen fàcilment. **La vostra professió és de les més resistents, si us formeu bé.**

  </div>
</div>

<!--
- Amodei és el CEO de l'empresa que fa Claude. No és un pessimista - és qui construeix la IA.
- 92 milions de llocs de treball (WEF): xifra brutal
- -14% de contractació de joves: la dada d'Anthropic sobre "labor exposure" - els afecta directament
- PERÒ: la farmàcia és especial. Tracte humà, presència física, responsabilitat legal.
- "Una IA pot suggerir una dosi. No pot mirar el pacient als ulls i decidir si està bé."
- Missatge: no és "no hi haurà feina", és "la feina serà diferent"
-->

---
layout: center
---

# L'últim filtre ets tu

<div class="mt-6 space-y-4 text-left max-w-2xl mx-auto">

- 🏥 Ja hi ha **dispensadors automàtics**, sistemes de verificació d'interaccions per IA i xatbots de salut a les farmàcies.

- ⚠️ La IA no sap que no sap. **No té dubtes. No demana una segona opinió.** No coneix el pacient que teniu davant.

- 🧑‍⚕️ **Vosaltres sí.** Un tècnic de farmàcia que sap el que heu vist avui és la diferència entre un sistema que funciona i un que fa mal.

</div>


<!--
- "Sereu tècnics de farmàcia. Entre un algorisme i un pacient, hi sereu VOSALTRES."
- La IA a la farmàcia ja existeix: dispensadors automàtics, alertes d'interaccions, xatbots
- Però la IA no dubta, no pregunta, no coneix el pacient
- VOSALTRES sí que podeu fer-ho
- Missatge d'apoderament: no us estan substituint. Sou MÉS necessaris.
- "No us substituiran per una IA. Però sí per algú que la sàpiga fer servir I qüestionar."
-->

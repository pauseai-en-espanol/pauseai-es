---
layout: section
---

# Quan la IA s'equivoca en imatge

<div class="text-xl opacity-70 mt-2">I ho fa amb la mateixa confiança amb què l'encerta</div>

<!--
- Gir: fins ara hem parlat de la IA en general. Ara entrem al vostre terreny.
- "La IA en imatge mèdica és de les àrees més avançades. I també de les que més fallen en silenci."
-->

---
layout: default
---

# El logo de l'hospital

<div class="mt-4 grid grid-cols-2 gap-8">
  <div>
    <div class="text-lg mb-3">Zech et al., 2018</div>
    <div class="space-y-3 text-base">
      <div>Una IA va aprendre a detectar <span class="font-bold">pneumònia</span> en radiografies de tòrax amb alta precisió.</div>
      <div>En analitzar què mirava la xarxa, van descobrir una cosa incòmoda.</div>
      <div v-click="1" class="p-3 bg-red-50 rounded border border-red-200">
        <div class="font-bold text-red-700">No mirava els pulmons.</div>
        <div class="text-sm opacity-80 mt-1">Mirava el <span class="font-bold">logo de l'hospital pediàtric</span> a la cantonada de la placa.</div>
      </div>
    </div>
  </div>

  <div v-click="1" class="flex items-center justify-center">
    <div class="p-5 bg-gray-50 rounded-lg border border-gray-200 max-w-sm">
      <div class="text-sm opacity-80 leading-relaxed">
        Les plaques de l'hospital pediàtric tenien més pneumònies.<br/><br/>
        La IA va aprendre la drecera:<br/>
        <span class="font-mono">"Logo pediàtric? → Pneumònia"</span>.<br/><br/>
        <span class="opacity-70">Dins d'aquell hospital, precisió alta.</span><br/>
        <span class="font-bold">En un altre hospital sense el logo: es va enfonsar.</span>
      </div>
    </div>
  </div>
</div>

<div v-click="2" class="mt-6 text-center text-lg font-bold text-orange-500">
  A això se'n diu <span class="italic">shortcut learning</span>.<br/>
  <span class="font-normal opacity-70 text-base">Aprendre la drecera, no la tasca.</span>
</div>

<!--
- Cas clàssic de shortcut learning: Zech et al., PLOS Medicine 2018
- La IA no va aprendre a veure pneumònia. Va aprendre a reconèixer de quin hospital venia la imatge.
- Clic 1: la revelació — la IA no mirava el que crèiem + explicació de la drecera (totes dues alhora)
- Punt clau: amb les dades del mateix hospital pediàtric, les mètriques semblaven bones. Només en validar-la externament es va descobrir la drecera.
- Clic 2: el nom tècnic — shortcut learning.
- "Quan valideu una IA només amb dades del mateix lloc on la vau entrenar, podeu estar mesurant qualsevol cosa menys el que creieu."
- TODO font: Zech JR et al., PLOS Medicine 2018, "Variable generalization performance of a deep learning model..."
-->

---
layout: default
---

# Biaix invisible: no tots els pacients són iguals per a la IA

<div class="mt-4">
  <div class="text-lg mb-2">Seyyed-Kalantari et al., <span class="font-mono text-sm opacity-70">Nature Medicine 2021</span></div>

  <div class="p-4 bg-gray-50 rounded-lg">
    <div class="text-base">Van auditar les IA de Rx de tòrax més utilitzades als EUA. Totes aprovades. Totes "funcionant bé" segons les seves mètriques.</div>
  </div>

  <div v-click class="mt-5 grid grid-cols-3 gap-3 text-center">
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ error</div>
      <div class="text-xs opacity-80 mt-1">en pacients<br/><span class="font-bold">negres</span></div>
    </div>
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ error</div>
      <div class="text-xs opacity-80 mt-1">en<br/><span class="font-bold">dones</span></div>
    </div>
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ error</div>
      <div class="text-xs opacity-80 mt-1">en pacients de<br/><span class="font-bold">renda baixa</span></div>
    </div>
  </div>

  <div v-click class="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
    <div class="text-base">
      Les IA <span class="font-bold">infradiagnosticaven</span> sistemàticament aquests grups.
    </div>
    <div class="text-sm opacity-80 mt-2">No per mala fe. Perquè estaven entrenades amb dades on aquests pacients estaven infrarepresentats o pitjor anotats.</div>
  </div>
</div>

<!--
- Seyyed-Kalantari et al., Nature Medicine 2021: "Underdiagnosis bias of artificial intelligence algorithms applied to chest radiographs"
- La IA és un mirall de les dades. Dades esbiaixades → IA esbiaixada.
- En imatge, això és especialment greu perquè el biaix és invisible per a qui llegeix l'informe.
- "Si la IA diu 'normal' en una dona negra i l'hospital se'n fia, la malaltia queda sense veure's."
- Punt pedagògic: la precisió global (accuracy) pot ser alta i el biaix demogràfic, enorme. La mètrica enganya.
- TODO font: Seyyed-Kalantari L et al., Nature Medicine 2021
-->

---
layout: center
class: text-center
---

<div class="max-w-2xl mx-auto">
  <div class="text-3xl font-bold leading-tight">
    Una IA convençuda<br/>mai no diu "no ho sé".
  </div>

  <div v-click class="mt-8 text-xl opacity-80">
    Els seus errors arriben<br/>amb la mateixa veu segura que els seus encerts.
  </div>

  <div v-click class="mt-10 text-2xl font-bold text-orange-500">
    Vosaltres sí que podeu dir "no ho sé".<br/>
    <span class="font-normal text-lg opacity-80">I això, avui, és un superpoder.</span>
  </div>
</div>

<!--
- Tancament del bloc: la idea central.
- La IA actual no quantifica bé la seva incertesa. Dona respostes segures quan no sap.
- Un humà entrenat pot dubtar, demanar una segona opinió, repetir la placa. Una IA no.
- "Aquesta capacitat vostra de dir 'això no em quadra' és el que la màquina ENCARA no té."
- Transició natural al bloc 4: "quan la IA fa mal (no només en imatge, en general)"
-->

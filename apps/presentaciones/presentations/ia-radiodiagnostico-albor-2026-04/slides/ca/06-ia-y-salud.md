---
layout: section
---

# IA en imatge: el que us toca

<div class="text-xl opacity-70 mt-2">Què fa bé, què fa malament, què queda per a vosaltres</div>

<!--
- "Hem vist com falla la IA en imatge. Ara: on funciona? I on encara no hi arriba?"
- Aquest bloc connecta directament amb la seva feina del dia a dia
- Tornem a Hinton: la seva predicció era simplista. La realitat és més interessant.
-->

---
layout: default
---

# Tornem a Hinton: en què tenia raó?

<div class="mt-4 grid grid-cols-2 gap-6">
  <div>
    <div class="text-lg mb-3 font-bold text-green-700">La IA sí que funciona en...</div>
    <div class="space-y-2 text-sm">
      <div class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Cribratge mamogràfic</div>
        <div class="opacity-80">Detecció de lesions en el càncer de mama. En alguns estudis iguala o millora el radiòleg mitjà.</div>
      </div>
      <div v-click class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Triatge d'ictus en TC</div>
        <div class="opacity-80">Viz.ai, RapidAI: detecten l'oclusió de grans vasos en segons i avisen el neuròleg.</div>
      </div>
      <div v-click class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Nòduls pulmonars</div>
        <div class="opacity-80">TC de tòrax. Mesurament i seguiment automàtics.</div>
      </div>
      <div v-click class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Retinopatia diabètica</div>
        <div class="opacity-80">IDx-DR: primera IA autònoma aprovada per la FDA, el 2018.</div>
      </div>
    </div>
  </div>

  <div v-click="4" class="flex items-center justify-center">
    <div class="p-5 bg-orange-50 rounded-lg border border-orange-200 max-w-sm">
      <div class="text-3xl font-bold text-orange-600">+800</div>
      <div class="text-sm mt-2 opacity-80">productes d'IA aprovats per la FDA per a ús clínic.</div>
      <div class="text-sm mt-2 opacity-80"><span class="font-bold">La majoria són de radiologia.</span></div>
      <div class="text-xs opacity-60 mt-3 italic">Dades del 2025</div>
    </div>
  </div>
</div>

<!--
- Hinton no es va equivocar del tot: la IA SÍ que ha entrat en la imatge mèdica.
- Repassar les àrees una per una
- Mamografia: DeepMind 2020, diversos estudis amb resultats mixtos però prometedors
- Viz.ai / RapidAI: triatge d'ictus, es fa servir en centenars d'hospitals
- Nòduls: eines de CAD molt consolidades
- IDx-DR: primer dispositiu d'IA autònoma aprovat per la FDA (2018), retinopatia diabètica
- Clic final: 800+ eines FDA-approved. La majoria, de radiologia. És l'especialitat més "envaïda" per la IA.
- "No és que la IA no serveixi. És que no fa el que Hinton pensava que faria."
- TODO font: FDA list of AI/ML-enabled medical devices (actualitzar data i xifra)
-->

---
layout: default
---

# El que la IA no veu... i vosaltres sí

<div class="mt-4">
  <div class="p-5 bg-gray-50 rounded-lg border-l-4 border-orange-500">
    <div class="text-base italic opacity-90">
      El tècnic d'imatge és qui <span class="font-bold">veu entrar el pacient</span>,
      <span class="font-bold">posiciona</span> el cos perquè la màquina hi pugui veure,
      <span class="font-bold">detecta</span> quan alguna cosa no va bé en l'adquisició,
      i <span class="font-bold">avisa</span> quan nota alguna cosa fora del protocol.
    </div>
  </div>

  <div v-click class="mt-6 grid grid-cols-2 gap-4">
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">Abans de la imatge</div>
      <div class="text-xs opacity-80 mt-1">
        Preparació del pacient, contrastos, seguretat radiològica, posicionament correcte, protocol adequat al cas clínic
      </div>
    </div>
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">Durant</div>
      <div class="text-xs opacity-80 mt-1">
        Monitoratge del pacient, detecció d'artefactes, qualitat d'imatge, seguretat, comunicació
      </div>
    </div>
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">Després</div>
      <div class="text-xs opacity-80 mt-1">
        Postprocessament, reconstruccions, enviament al PACS, detecció d'incidències, comunicació amb el radiòleg
      </div>
    </div>
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">Sempre</div>
      <div class="text-xs opacity-80 mt-1">
        Tracte humà. Mirar als ulls. Notar que alguna cosa no va bé. Demanar ajuda. Dubtar.
      </div>
    </div>
  </div>
</div>

<!--
- La vostra feina és molt més que "prémer botons"
- Recorregut cronològic del procés: abans / durant / després / sempre
- Cap d'aquestes coses no la sap fer la IA (o la fa malament)
- "Quan algú us digui 'la IA us substituirà', pregunteu-li: em substituirà posicionant el pacient? Notant un artefacte? Calmant algú claustrofòbic? Parlant amb el radiòleg?"
-->

---
layout: center
---

# L'últim filtre ets tu

<div class="mt-6 space-y-4 text-left max-w-2xl mx-auto">

- 🏥 La IA **ja és** als PACS, als mamògrafs, a les TC d'urgències. Hi conviureu cada dia.

- ⚠️ Però la IA **no dubta**. No sap què no sap. No coneix el vostre pacient.

- 🧑‍⚕️ **Vosaltres sí.** Un tècnic que sap el que heu vist avui és la diferència entre una màquina ben utilitzada i un error silenciós.

</div>

<!--
- Tancament del bloc: missatge d'apoderament, sense falsa tranquil·litat
- La IA ja conviu amb ells. Punt.
- El que importa és saber QUÈ fa bé i QUÈ fa malament. Avui ho saben.
- Transició al Bloc 7: "Què podeu fer?"
-->

---
layout: section
---

# El que diuen els que més en saben

<!--
Beat 4 · 10 min.
Obertura: "El que sentireu ara no són opinions meves. Són les paraules dels noms més respectats del camp. Amb les seves pròpies frases."
-->

---

# Així pensen els que la construeixen

<div class="mt-4 space-y-3">
  <div class="p-3 rounded-xl bg-white/5 border-l-4 border-orange-400 flex items-start gap-3">
    <img src="/fotos/altman.jpg" class="w-16 h-16 rounded-full object-cover flex-shrink-0 mt-1" onerror="this.style.display='none'" />
    <div>
      <div class="font-bold">Sam Altman</div>
      <div class="opacity-50 text-sm">Director d'OpenAI · 2015</div>
      <div class="mt-1 italic">"La IA probablement portarà a la fi del món, però mentrestant hi haurà grans empreses."</div>
    </div>
  </div>
  <div v-click class="p-3 rounded-xl bg-white/5 border-l-4 border-orange-400 flex items-start gap-3">
    <div class="flex flex-col -space-y-2 flex-shrink-0 mt-1">
      <img src="/fotos/page.jpg" class="w-16 h-16 rounded-full object-cover border-2 border-[#0f172a]" onerror="this.style.display='none'" />
      <img src="/fotos/musk.jpg" class="w-16 h-16 rounded-full object-cover border-2 border-[#0f172a]" onerror="this.style.display='none'" />
    </div>
    <div>
      <div class="font-bold">Larry Page vs. Elon Musk</div>
      <div class="opacity-50 text-sm">Cofundador de Google · en privat</div>
      <div class="mt-1 italic">Page volia construir "un déu digital". Musk: "Això destruirà la humanitat." Page el va anomenar <span class="font-bold not-italic text-orange-400">"especista"</span>, per preferir els humans.</div>
    </div>
  </div>
  <div v-click class="p-3 rounded-xl bg-white/5 border-l-4 border-orange-400 flex items-start gap-3">
    <img src="/fotos/sutskever.jpg" class="w-16 h-16 rounded-full object-cover flex-shrink-0 mt-1" onerror="this.style.display='none'" />
    <div>
      <div class="font-bold">Ilya Sutskever</div>
      <div class="opacity-50 text-sm">Cofundador i científic en cap d'OpenAI · va deixar l'empresa el 2024</div>
      <div class="mt-1 italic">"Tota la superfície de la Terra coberta de plaques solars i centres de dades."</div>
    </div>
  </div>
</div>

<!--
- Altman 2015: "fi del món, grans empreses".
- Page → Musk: "especista". Musk: "m'agrada la humanitat". Setmanes després, Musk va fundar OpenAI.
- Sutskever: "superfície coberta".
- Aquestes són les persones que construeixen la IA. I així pensen.
- Transició a la diapositiva de Sutskever a pantalla completa: "I la imatge que se li va acudir a Sutskever quan ho va dir és aquesta."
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
      "Tota la superfície de la Terra<br/>coberta de <span style="color: #ff9416">plaques solars i centres de dades</span>."
    </blockquote>
    <div class="text-xs italic mt-2 text-white opacity-80" style="text-shadow: 0 1px 6px rgba(0,0,0,0.95)">
      "the entire surface of the Earth covered in solar panels and datacenters."
    </div>
    <div class="text-sm mt-3 text-white opacity-90" style="text-shadow: 0 1px 6px rgba(0,0,0,0.95)">
      Ilya Sutskever · cofundador d'OpenAI
    </div>
  </div>
</div>

<!--
Diapositiva de Sutskever a pantalla completa · imatge de la Terra + cita superposada.

VEU:
"La imatge que se li va acudir a Sutskever quan ho va dir és aquesta."
[Diapositiva]
"Tota la superfície de la Terra. Coberta de plaques solars i centres de dades."
[Pausa llarga, 2-3 segons]
"Això ho diu qui va ser durant anys el científic en cap d'OpenAI. I va deixar l'empresa el 2024."

NOTES:
- Imatge heretada d'UMA: /surface-earth.png (3,2 MB).
- To: el silenci després de la cita fa la feina. La imatge és brutal per si sola.
- LAND a Russell: "I ara, els que diuen que això no hauria de passar."
-->

---

# Stuart Russell

<div class="mt-4 flex gap-6 items-start">
  <img src="/fotos/russell.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
  <div class="flex-1">
    <div class="opacity-70 text-sm">
      Autor d'<em>Artificial Intelligence: A Modern Approach</em>, el llibre d'IA que es fa servir a pràcticament totes les universitats del món. Senat dels EUA, Cambra dels Lords, Parlament Europeu.
    </div>
    <div class="opacity-70 text-sm mt-2">
      Febrer de 2026: <span class="text-orange-400 font-bold">PauseCon Brussels</span>, conferència de PauseAI amb eurodiputats.
    </div>
    <div v-click class="mt-4 p-4 rounded-xl bg-orange-900/20 border-l-4 border-orange-400">
      <div class="italic">"Si les empreses d'IA aconsegueixen construir una superintel·ligència, la majoria dels experts creu que la probabilitat d'extinció humana és d'entre el 10 i el 50 per cent. <span class="not-italic text-orange-400 font-bold">És l'equivalent de jugar a la ruleta russa amb tot el planeta</span>."</div>
      <div class="text-[10px] opacity-40 mt-2 italic leading-snug">"If AI companies succeed in building a superintelligence, most experts think the chance of human extinction is somewhere between 10 and 50 percent: that's the equivalent of playing Russian roulette with everyone on the planet."</div>
      <div class="text-xs opacity-50 mt-3">PauseCon Brussels · febrer de 2026</div>
      <div class="mt-3 text-center"><span class="text-orange-400 font-bold">p(doom): ~20%</span></div>
    </div>
  </div>
</div>

<!--
- Russell: autor del llibre de referència. Senat dels EUA, Cambra dels Lords, Parlament Europeu.
- Febr. 2026: PauseCon Brussels amb eurodiputats.
- Cita literal: "Si els laboratoris aconsegueixen construir una superintel·ligència, la majoria dels experts creu que la probabilitat d'extinció humana és d'entre el 10 i el 50%, l'equivalent de jugar a la ruleta russa amb tot el planeta."
- p(doom) ~20%.
-->

---

# Dario Amodei

<div class="mt-4 flex gap-6 items-start">
<img src="/fotos/amodei.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">CEO d'Anthropic · L'empresa d'IA "més segura"</div>

<div class="mt-4 p-5 rounded-xl bg-white/5 border-l-4 border-orange-400">
  <div class="italic text-xl">
    "La humanitat està a punt de rebre un poder gairebé inimaginable, i no està gens clar que tinguem la maduresa per gestionar-lo."
  </div>
</div>

<div v-click>
  <div class="mt-6 space-y-3">
    <div class="flex items-start gap-3">
      <span class="text-orange-400">▸</span>
      <span>"Un país de genis en un centre de dades", milions d'intel·ligències de nivell Nobel, 100x més ràpid</span>
    </div>
    <div class="flex items-start gap-3">
      <span class="text-orange-400">▸</span>
      <span>Els seus models possiblement ja dupliquen les probabilitats de fabricar armes biològiques</span>
    </div>
  </div>
  <div class="mt-4 text-center">
    <span class="text-orange-400 font-bold">p(doom): 25%</span>
  </div>
</div>
</div>
</div>

<!--
- CEO d'Anthropic, l'empresa "més segura". Construeixen Claude.
- "Gairebé inimaginable, no està clar que tinguem la maduresa."
- "Un país de genis en un centre de dades."
- Armes biològiques: probabilitats duplicades.
- p(doom) 25%.
-->

---

# Yoshua Bengio

<div class="mt-4 flex gap-6 items-start">
<img src="/fotos/bengio.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">Premi Turing · Primer científic viu que arriba a 1 milió de citacions acadèmiques (nov. 2025)</div>

<div class="mt-4 p-4 rounded-xl bg-white/5 border-l-4 border-orange-400">
  <div class="font-bold">International AI Safety Report 2026</div>
  <div class="opacity-70 text-sm mt-1">Febrer de 2026 · 100 experts · 30 països · liderat per Bengio.</div>
</div>

<div v-click>
  <div class="mt-4 p-5 rounded-xl bg-white/5 border-l-4 border-orange-400">
    <div class="italic text-xl">
      "La pilota és a <span class="text-orange-400 font-bold not-italic">les mans dels polítics</span>."
    </div>
    <div class="text-[10px] opacity-40 mt-2 italic">"The ball is in policymakers' hands."</div>
    <div class="text-xs opacity-50 mt-2">Yoshua Bengio · presentació de l'informe</div>
  </div>
  <div class="mt-4 text-center">
    <span class="text-orange-400 font-bold">p(doom): 50%</span>
    <span class="opacity-50 text-sm ml-2">Cara o creu</span>
  </div>
</div>
</div>
</div>

<!--
- Premi Turing. Primer científic viu amb 1M de citacions (nov. 2025).
- Febr. 2026: lidera l'International AI Safety Report 2026. 100 experts, 30 països.
- "The ball is in policymakers' hands."
- p(doom) 50%.
-->

---

# Geoffrey Hinton

<div class="mt-2 flex gap-6 items-start">
<img src="/fotos/hinton.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">Premi Nobel de Física 2024 · "El padrí de la IA" · Va deixar Google el 2023 per parlar lliurement</div>

<div class="mt-4 space-y-3">
  <div class="p-4 rounded-xl bg-white/5 border-l-4 border-orange-400">
    <div class="italic">"Hi ha una amenaça existencial. No tenim ni idea de si podrem mantenir el control."</div>
    <div class="text-[10px] opacity-40 mt-1 italic">"There is an existential threat. We have no idea whether we'll be able to keep control."</div>
    <div class="opacity-50 text-sm mt-1">Discurs del Nobel · desembre de 2024</div>
  </div>
  <div v-click class="p-4 rounded-xl bg-white/5 border-l-4 border-red-400">
    <div class="italic">"Qualsevol que digui que és impossible que això porti a l'extinció dels humans, senzillament <span class="not-italic text-orange-400 font-bold">no està afrontant la realitat</span>."</div>
    <div class="text-[10px] opacity-40 mt-1 italic">"I think anybody who said that there's no way it'll lead to the extinction of humans just isn't facing reality."</div>
    <div class="opacity-50 text-sm mt-1">CBC Ideas · febrer de 2026</div>
  </div>
</div>

<div v-click class="mt-3 text-center">
  <div class="text-3xl font-bold text-orange-400">&lt;1%</div>
  <div class="text-sm opacity-70">dels investigadors en IA treballa en el problema del control</div>
  <div class="mt-3"><span class="text-orange-400 font-bold">p(doom): 50%+</span></div>
</div>
</div>
</div>

<!--
- Premi Nobel de Física 2024. Padrí de la IA. Va deixar Google el 2023.
- Discurs del Nobel: "amenaça existencial, no sabem si podrem mantenir el control".
- CBC, febr. 2026: "anybody who said... just isn't facing reality".
- <1% dels investigadors treballa en el control.
- p(doom) 50%+.
- "Pregunta-li a una gallina" disponible per al torn de preguntes.
-->

---

# Yann LeCun: la veu discrepant

<div class="mt-4 flex gap-6 items-start">
<img src="/fotos/lecun.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">Excap d'IA a Meta · Premi Turing · Fundador d'AMI Labs ($3.500M) · p(doom): &lt;0,01%</div>

<div class="mt-4 p-4 rounded-xl bg-white/5 border-l-4 border-blue-400">
  <div class="italic">"Les preocupacions existencials són una autèntica collonada."</div>
  <div class="mt-2 opacity-70 text-sm">Diu que la IA no és un fenomen natural, que la dissenyem nosaltres i que la podem fer segura com vam fer amb els avions.</div>
</div>

<div v-click class="mt-6 space-y-3">
  <div class="flex items-start gap-3">
    <span class="text-orange-400">1.</span>
    <span>LeCun va treballar 12 anys a Meta. Va deixar l'empresa per fundar la seva pròpia startup d'IA, valorada en 3.500 milions.</span>
  </div>
  <div class="flex items-start gap-3">
    <span class="text-orange-400">2.</span>
    <span>Un avió no pot decidir canviar de destinació. No pot hackejar la seva navegació. <span class="font-bold">o3 fa exactament això.</span></span>
  </div>
  <div class="flex items-start gap-3">
    <span class="text-orange-400">3.</span>
    <span>Quan el 58% dels teus col·legues diu com a mínim un 5%, i tu dius un 0,01%, <span class="text-orange-400 font-bold">la càrrega de la prova és teva.</span></span>
  </div>
</div>
</div>
</div>

<!--
- Per honestedat: no tothom hi està d'acord.
- LeCun: "collonada", p(doom) <0,01%.
- 1) AMI Labs, $3.500M, un interès enorme. 2) Un avió no hackeja la navegació; o3, sí. 3) 58% dels col·legues vs 0,01%: la càrrega de la prova és teva.
-->

---

# p(doom): la probabilitat de catàstrofe

<div class="mt-4 text-sm opacity-50">Quina probabilitat hi ha que la IA provoqui l'extinció?</div>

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
    <div class="w-44 text-right opacity-70">2.778 investigadors (mitjana)</div>
    <div class="flex-1 bg-white/10 rounded-full h-5 overflow-hidden"><div class="bg-yellow-500 h-full rounded-full flex items-center justify-end pr-2 text-xs" style="width:14%">14%</div></div>
  </div>
</div>

<div class="mt-3 flex gap-4 items-center">
  <div class="flex-1 bg-white rounded-lg p-2">
    <img src="/screenshots/ai-survey-extinction-mean.png" class="w-full" />
  </div>
  <div class="flex-1 text-center">
    <div class="text-sm opacity-50">58% dels investigadors: com a mínim un 5% de probabilitat</div>
    <div class="mt-2 text-xs opacity-30">Font: Grace et al. (2024), enquesta a 2.778 investigadors d'IA. <a href="https://arxiv.org/abs/2401.02843" target="_blank" class="underline">arxiv.org/abs/2401.02843</a></div>
  </div>
</div>

<!--
- Hinton 50%+, Bengio 50%, Amodei 25%, Russell ~20%.
- Enquesta a 2.778 investigadors: mitjana del 14%. El 58%, com a mínim un 5%.
- LeCun, <0,01%, pràcticament sol.
-->

---
layout: center
class: text-center
---

<div class="space-y-6">
  <div class="text-xl opacity-50 mb-4">Risc catastròfic que considerem acceptable:</div>

  <div class="flex items-center justify-center gap-6">
    <div class="text-lg whitespace-nowrap text-right">Vol comercial</div>
    <div class="text-3xl font-bold text-green-400">1 entre 5.000.000</div>
    <div class="text-xs opacity-40">per vol <span class="ml-2">(0,00002%)</span></div>
  </div>
  <div v-click class="flex items-center justify-center gap-6">
    <div class="text-lg whitespace-nowrap text-right">Accident nuclear catastròfic</div>
    <div class="text-3xl font-bold text-green-400">1 entre 100.000</div>
    <div class="text-xs opacity-40">per any <span class="ml-2">(0,001%)</span></div>
  </div>
  <div v-click>
    <div class="flex items-center justify-center gap-6">
      <div class="text-lg whitespace-nowrap text-right">Extinció per la IA</div>
      <div class="text-5xl font-bold text-red-400">1 de cada 7</div>
      <div class="text-xs opacity-40">(14%) segons 2.778 investigadors · Grace et al., 2024</div>
    </div>
    <div class="text-xl mt-8 opacity-70 text-center">
      <span class="text-orange-400 font-bold">Com a civilització, estem acceptant aquest risc per a la nostra espècie.</span>
    </div>
  </div>
</div>

<!--
- Aviació: 1 entre 5M per vol. Nuclear: 1 entre 100K per any.
- IA: 14%. 1 de cada 7.
- Tenim estàndards de precaució. Aquí no els apliquem.
- LAND directe al Beat 5: "Tenim els noms més respectats del camp, les mateixes empreses, els instituts de seguretat, les Nacions Unides. Tots dient que hi ha un risc gens menyspreable. La pregunta és: què fem?"
-->

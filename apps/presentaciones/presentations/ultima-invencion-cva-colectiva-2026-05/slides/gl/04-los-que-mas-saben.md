---
layout: section
---

# O que din os que máis saben

<!--
Beat 4 · 10 min.
Apertura: "O que ides oír agora non son opinións miñas. Son as palabras dos nomes máis respectados do campo. Nas súas propias frases."
-->

---

# Así pensan os que a constrúen

<div class="mt-4 space-y-3">
  <div class="p-3 rounded-xl bg-white/5 border-l-4 border-orange-400 flex items-start gap-3">
    <img src="/fotos/altman.jpg" class="w-16 h-16 rounded-full object-cover flex-shrink-0 mt-1" onerror="this.style.display='none'" />
    <div>
      <div class="font-bold">Sam Altman</div>
      <div class="opacity-50 text-sm">Director de OpenAI · 2015</div>
      <div class="mt-1 italic">"A IA probablemente levará ao fin do mundo, pero mentres tanto, haberá grandes empresas."</div>
    </div>
  </div>
  <div v-click class="p-3 rounded-xl bg-white/5 border-l-4 border-orange-400 flex items-start gap-3">
    <div class="flex flex-col -space-y-2 flex-shrink-0 mt-1">
      <img src="/fotos/page.jpg" class="w-16 h-16 rounded-full object-cover border-2 border-[#0f172a]" onerror="this.style.display='none'" />
      <img src="/fotos/musk.jpg" class="w-16 h-16 rounded-full object-cover border-2 border-[#0f172a]" onerror="this.style.display='none'" />
    </div>
    <div>
      <div class="font-bold">Larry Page vs. Elon Musk</div>
      <div class="opacity-50 text-sm">Cofundador de Google · privado</div>
      <div class="mt-1 italic">Page quería construír "un deus dixital". Musk: "Iso destruirá a humanidade." Page chamouno <span class="font-bold not-italic text-orange-400">"especista"</span>, por preferir os humanos.</div>
    </div>
  </div>
  <div v-click class="p-3 rounded-xl bg-white/5 border-l-4 border-orange-400 flex items-start gap-3">
    <img src="/fotos/sutskever.jpg" class="w-16 h-16 rounded-full object-cover flex-shrink-0 mt-1" onerror="this.style.display='none'" />
    <div>
      <div class="font-bold">Ilya Sutskever</div>
      <div class="opacity-50 text-sm">Cofundador e científico xefe de OpenAI · deixou a empresa en 2024</div>
      <div class="mt-1 italic">"A superficie enteira da Terra cuberta de paneis solares e centros de datos."</div>
    </div>
  </div>
</div>

<!--
- Altman 2015: "fin do mundo, grandes empresas".
- Page → Musk: "especista". Musk: "gústame a humanidade". Semanas despois Musk fundou OpenAI.
- Sutskever: "superficie cuberta".
- Estas son as persoas que constrúen a IA. E así pensan.
- Transición á diapositiva Sutskever full-bleed: "E a imaxe que se lle ocorreu a Sutskever cando o dixo é esta."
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
      "A superficie enteira da Terra<br/>cuberta de <span style="color: #ff9416">paneis solares e centros de datos</span>."
    </blockquote>
    <div class="text-xs italic mt-2 text-white opacity-80" style="text-shadow: 0 1px 6px rgba(0,0,0,0.95)">
      "the entire surface of the Earth covered in solar panels and datacenters."
    </div>
    <div class="text-sm mt-3 text-white opacity-90" style="text-shadow: 0 1px 6px rgba(0,0,0,0.95)">
      Ilya Sutskever · cofundador de OpenAI
    </div>
  </div>
</div>

<!--
Diapositiva Sutskever full-bleed · imaxe da Terra + cita superposta.

VOZ:
"A imaxe que se lle ocorreu a Sutskever cando o dixo é esta."
[Diapositiva]
"A superficie enteira da Terra. Cuberta de paneis solares e centros de datos."
[Pausa longa, 2-3 segundos]
"Isto dio quen foi científico xefe de OpenAI durante anos. E deixou a empresa en 2024."

NOTAS:
- Imaxe herdada de UMA: /surface-earth.png (3,2 MB).
- Ton: o silencio despois da cita fai o traballo. A imaxe é brutal por si soa.
- LAND a Russell: "E agora, os que din que isto non debería pasar."
-->

---

# Stuart Russell

<div class="mt-4 flex gap-6 items-start">
  <img src="/fotos/russell.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
  <div class="flex-1">
    <div class="opacity-70 text-sm">
      Autor de <em>Inteligencia Artificial: Un Enfoque Moderno</em>, o libro de IA usado en practicamente todas as universidades do mundo. Senado dos EUA, Cámara dos Lores, Parlamento Europeo.
    </div>
    <div class="opacity-70 text-sm mt-2">
      Febreiro de 2026: <span class="text-orange-400 font-bold">PauseCon Brussels</span>, conferencia de PauseAI con eurodeputados.
    </div>
    <div v-click class="mt-4 p-4 rounded-xl bg-orange-900/20 border-l-4 border-orange-400">
      <div class="italic">"Se as empresas de IA conseguen construír unha superintelixencia, a maioría dos expertos cre que a probabilidade da extinción humana está entre o 10 e o 50 por cento. <span class="not-italic text-orange-400 font-bold">É o equivalente a xogar á ruleta rusa con todo o planeta</span>."</div>
      <div class="text-[10px] opacity-40 mt-2 italic leading-snug">"If AI companies succeed in building a superintelligence, most experts think the chance of human extinction is somewhere between 10 and 50 percent: that's the equivalent of playing Russian roulette with everyone on the planet."</div>
      <div class="text-xs opacity-50 mt-3">PauseCon Brussels · febreiro de 2026</div>
      <div class="mt-3 text-center"><span class="text-orange-400 font-bold">p(doom): ~20%</span></div>
    </div>
  </div>
</div>

<!--
- Russell: autor do libro de referencia. Senado dos EUA, Cámara dos Lores, Parlamento Europeo.
- Feb 2026: PauseCon Brussels con eurodeputados.
- Verbatim: "Se os laboratorios conseguen construír a superintelixencia, a maioría dos expertos cre que a probabilidade da extinción humana está entre o 10 e o 50%, o equivalente a xogar á ruleta rusa con todo o planeta."
- p(doom) ~20%.
-->

---

# Dario Amodei

<div class="mt-4 flex gap-6 items-start">
<img src="/fotos/amodei.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">CEO de Anthropic · A empresa "máis segura" de IA</div>

<div class="mt-4 p-5 rounded-xl bg-white/5 border-l-4 border-orange-400">
  <div class="italic text-xl">
    "A humanidade está a piques de recibir un poder case inimaxinable, e non está nada claro que teñamos a madurez para manexalo."
  </div>
</div>

<div v-click>
  <div class="mt-6 space-y-3">
    <div class="flex items-start gap-3">
      <span class="text-orange-400">▸</span>
      <span>"Un país de xenios nun centro de datos", millóns de intelixencias de nivel Nobel, 100x máis rápido</span>
    </div>
    <div class="flex items-start gap-3">
      <span class="text-orange-400">▸</span>
      <span>Os seus modelos posiblemente xa duplican as probabilidades de fabricar armas biolóxicas</span>
    </div>
  </div>
  <div class="mt-4 text-center">
    <span class="text-orange-400 font-bold">p(doom): 25%</span>
  </div>
</div>
</div>
</div>

<!--
- CEO de Anthropic, a empresa "máis segura". Constrúen Claude.
- "Case inimaxinable, non está claro que teñamos madurez."
- "País de xenios nun centro de datos."
- Bioarmas duplicadas.
- p(doom) 25%.
-->

---

# Yoshua Bengio

<div class="mt-4 flex gap-6 items-start">
<img src="/fotos/bengio.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">Premio Turing · Primeiro científico vivo en acadar 1 millón de citas académicas (nov 2025)</div>

<div class="mt-4 p-4 rounded-xl bg-white/5 border-l-4 border-orange-400">
  <div class="font-bold">International AI Safety Report 2026</div>
  <div class="opacity-70 text-sm mt-1">Febreiro de 2026 · 100 expertos · 30 países · liderado por Bengio.</div>
</div>

<div v-click>
  <div class="mt-4 p-5 rounded-xl bg-white/5 border-l-4 border-orange-400">
    <div class="italic text-xl">
      "A pelota está en <span class="text-orange-400 font-bold not-italic">mans dos políticos</span>."
    </div>
    <div class="text-[10px] opacity-40 mt-2 italic">"The ball is in policymakers' hands."</div>
    <div class="text-xs opacity-50 mt-2">Yoshua Bengio · presentación do informe</div>
  </div>
  <div class="mt-4 text-center">
    <span class="text-orange-400 font-bold">p(doom): 50%</span>
    <span class="opacity-50 text-sm ml-2">Unha moeda ao aire</span>
  </div>
</div>
</div>
</div>

<!--
- Premio Turing. Primeiro científico vivo con 1M de citas (nov 2025).
- Feb 2026: lidera o International AI Safety Report 2026. 100 expertos, 30 países.
- "The ball is in policymakers' hands."
- p(doom) 50%.
-->

---

# Geoffrey Hinton

<div class="mt-2 flex gap-6 items-start">
<img src="/fotos/hinton.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">Premio Nobel de Física 2024 · "O padriño da IA" · Deixou Google en 2023 para falar libremente</div>

<div class="mt-4 space-y-3">
  <div class="p-4 rounded-xl bg-white/5 border-l-4 border-orange-400">
    <div class="italic">"Existe unha ameaza existencial. Non temos nin idea de se poderemos manter o control."</div>
    <div class="text-[10px] opacity-40 mt-1 italic">"There is an existential threat. We have no idea whether we'll be able to keep control."</div>
    <div class="opacity-50 text-sm mt-1">Discurso do Nobel · decembro de 2024</div>
  </div>
  <div v-click class="p-4 rounded-xl bg-white/5 border-l-4 border-red-400">
    <div class="italic">"Calquera que diga que non hai maneira de que isto leve á extinción dos humanos, sinxelamente <span class="not-italic text-orange-400 font-bold">non se está a enfrontar á realidade</span>."</div>
    <div class="text-[10px] opacity-40 mt-1 italic">"I think anybody who said that there's no way it'll lead to the extinction of humans just isn't facing reality."</div>
    <div class="opacity-50 text-sm mt-1">CBC Ideas · febreiro de 2026</div>
  </div>
</div>

<div v-click class="mt-3 text-center">
  <div class="text-3xl font-bold text-orange-400">&lt;1%</div>
  <div class="text-sm opacity-70">dos researchers en IA traballa no problema do control</div>
  <div class="mt-3"><span class="text-orange-400 font-bold">p(doom): 50%+</span></div>
</div>
</div>
</div>

<!--
- Premio Nobel de Física 2024. Padriño da IA. Deixou Google en 2023.
- Discurso do Nobel: "ameaza existencial, non sabemos se poderemos manter o control".
- CBC feb 2026: "anybody who said... just isn't facing reality".
- <1% dos researchers traballando no control.
- p(doom) 50%+.
- "Pregúntalle a unha galiña" dispoñible para o Q&A.
-->

---

# Yann LeCun: a voz discrepante

<div class="mt-4 flex gap-6 items-start">
<img src="/fotos/lecun.jpg" class="w-36 h-44 rounded-xl object-cover flex-shrink-0 shadow-lg" onerror="this.style.display='none'" />
<div>
<div class="opacity-50 text-sm">Exxefe de IA en Meta · Premio Turing · Fundador de AMI Labs ($3.500M) · p(doom): &lt;0,01%</div>

<div class="mt-4 p-4 rounded-xl bg-white/5 border-l-4 border-blue-400">
  <div class="italic">"As preocupacións existenciais son unha auténtica parvada."</div>
  <div class="mt-2 opacity-70 text-sm">Di que a IA non é un fenómeno natural, que nós a deseñamos, e que podemos facela segura como fixemos cos avións.</div>
</div>

<div v-click class="mt-6 space-y-3">
  <div class="flex items-start gap-3">
    <span class="text-orange-400">1.</span>
    <span>LeCun traballou 12 anos en Meta. Deixou a empresa para fundar a súa propia startup de IA valorada en 3.500 millóns.</span>
  </div>
  <div class="flex items-start gap-3">
    <span class="text-orange-400">2.</span>
    <span>Un avión non pode decidir cambiar de destino. Non pode hackear a súa navegación. <span class="font-bold">o3 fai exactamente iso.</span></span>
  </div>
  <div class="flex items-start gap-3">
    <span class="text-orange-400">3.</span>
    <span>Cando o 58% dos teus colegas di polo menos un 5%, e ti dis 0,01%, <span class="text-orange-400 font-bold">a carga da proba está en ti.</span></span>
  </div>
</div>
</div>
</div>

<!--
- Por honestidade: non todos están de acordo.
- LeCun: "parvada", p(doom) <0,01%.
- 1) AMI Labs $3.500M, un interese enorme. 2) Un avión non hackea a navegación, o3 si. 3) 58% dos colegas vs 0,01%, a carga da proba está en ti.
-->

---

# p(doom): a probabilidade de catástrofe

<div class="mt-4 text-sm opacity-50">¿Que probabilidade hai de que a IA provoque a extinción?</div>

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
    <div class="w-44 text-right opacity-70">2.778 investigadores (media)</div>
    <div class="flex-1 bg-white/10 rounded-full h-5 overflow-hidden"><div class="bg-yellow-500 h-full rounded-full flex items-center justify-end pr-2 text-xs" style="width:14%">14%</div></div>
  </div>
</div>

<div class="mt-3 flex gap-4 items-center">
  <div class="flex-1 bg-white rounded-lg p-2">
    <img src="/screenshots/ai-survey-extinction-mean.png" class="w-full" />
  </div>
  <div class="flex-1 text-center">
    <div class="text-sm opacity-50">58% dos investigadores: polo menos un 5% de probabilidade</div>
    <div class="mt-2 text-xs opacity-30">Fonte: Grace et al. (2024), enquisa a 2.778 investigadores de IA. <a href="https://arxiv.org/abs/2401.02843" target="_blank" class="underline">arxiv.org/abs/2401.02843</a></div>
  </div>
</div>

<!--
- Hinton 50%+, Bengio 50%, Amodei 25%, Russell ~20%.
- Enquisa a 2.778 investigadores: media do 14%. O 58%, polo menos un 5%.
- LeCun <0,01%, practicamente só.
-->

---
layout: center
class: text-center
---

<div class="space-y-6">
  <div class="text-xl opacity-50 mb-4">Risco catastrófico que consideramos aceptable:</div>

  <div class="flex items-center justify-center gap-6">
    <div class="text-lg whitespace-nowrap text-right">Voo comercial</div>
    <div class="text-3xl font-bold text-green-400">1 en 5.000.000</div>
    <div class="text-xs opacity-40">por voo <span class="ml-2">(0,00002%)</span></div>
  </div>
  <div v-click class="flex items-center justify-center gap-6">
    <div class="text-lg whitespace-nowrap text-right">Accidente nuclear catastrófico</div>
    <div class="text-3xl font-bold text-green-400">1 en 100.000</div>
    <div class="text-xs opacity-40">por ano <span class="ml-2">(0,001%)</span></div>
  </div>
  <div v-click>
    <div class="flex items-center justify-center gap-6">
      <div class="text-lg whitespace-nowrap text-right">Extinción por IA</div>
      <div class="text-5xl font-bold text-red-400">1 de cada 7</div>
      <div class="text-xs opacity-40">(14%) segundo 2.778 investigadores · Grace et al., 2024</div>
    </div>
    <div class="text-xl mt-8 opacity-70 text-center">
      <span class="text-orange-400 font-bold">Como civilización, estamos a aceptar este risco para a nosa especie.</span>
    </div>
  </div>
</div>

<!--
- Aviación: 1 en 5M por voo. Nuclear: 1 en 100K por ano.
- IA: 14%. 1 de cada 7.
- Temos estándares de precaución. Non os aplicamos aquí.
- LAND directo ao Beat 5: "Temos os nomes máis respectados do campo, as propias empresas, os institutos de seguridade, as Nacións Unidas. Todos dicindo que hai un risco non desprezable. A pregunta é: ¿que facemos?"
-->

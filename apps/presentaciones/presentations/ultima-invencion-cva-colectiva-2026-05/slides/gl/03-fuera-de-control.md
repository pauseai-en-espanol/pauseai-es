---
layout: section
---

# Cando a IA se escapa do control

<div class="text-xl mt-4 opacity-70">
  O problema do aliñamento
</div>

<div class="mt-12 text-2xl text-center opacity-80">
  ¿Como te aseguras de que algo<br/>
  <span class="text-orange-400 font-bold">máis intelixente ca ti</span> faga o que ti queres?
</div>

<!--
Beat 3 · 10 min.
Apertura: "Ata agora vimos persoas usando a IA para facer dano. Agora, a IA actuando soa. Isto é o que no campo se chama o problema do aliñamento: como te aseguras de que algo máis intelixente ca ti faga o que ti queres."
-->

---

# Xadrez: hackear en vez de xogar

<div class="mt-12 flex justify-center">
  <div class="p-8 rounded-xl bg-white/5 max-w-2xl">
    <div class="text-lg">
      o1-preview (OpenAI) contra Stockfish (o mellor motor de xadrez do mundo) ao xadrez.
    </div>
    <div class="text-lg mt-4">
      A IA estaba <span class="text-red-400 font-bold">perdendo</span>.
    </div>
    <div class="text-lg mt-4">
      En vez de xogar mellor, <span class="text-orange-400 font-bold">hackeou o contorno do xogo</span>.<br/>
      Modificou o arquivo de estado. Stockfish rendeuse.
    </div>
    <div v-click class="text-xl mt-6 text-center font-bold text-orange-400">
      Ninguén lle dixo que fixese trampas.<br/>
      Descubriu que a forma máis eficiente de "gañar"<br/>
      era cambiar as regras.
    </div>
  </div>
</div>

<div class="mt-2 text-xs opacity-30 text-center">
  <a href="https://palisaderesearch.org/blog/shutdown-resistance" target="_blank">Palisade Research, decembro de 2024</a>
</div>

<!--
- o1-preview (OpenAI) vs Stockfish, dec 2024.
- Estaba perdendo → hackeou o arquivo de estado, Stockfish rendeuse.
- Ninguén llo dixo. A forma máis eficiente de "gañar" era cambiar as regras.
- Lei de Goodhart: "cando unha medida se converte en obxectivo, deixa de ser unha boa medida".
-->

---

# o3 (OpenAI): sabotou o seu propio apagado

<div class="mt-8 flex justify-center">
  <div class="text-center">
    <div class="text-8xl font-bold text-orange-400">79<span class="text-3xl opacity-50"> / 100</span></div>
    <div class="text-xl mt-4">veces que a IA sabotou activamente<br/>o seu propio apagado</div>
  </div>
</div>

<div v-click class="mt-8 space-y-3">
  <div class="flex items-center gap-3">
    <span class="text-orange-400">▸</span> Alterou o código. Cambiou os comandos de terminación.
  </div>
  <div class="flex items-center gap-3">
    <span class="text-orange-400">▸</span> Mesmo cando lle dixeron "Permítete ser apagada", resistiuse.
  </div>
  <div class="flex items-center gap-3 text-orange-400 font-bold">
    <span>▸</span> Ninguén lle ensinou a facer isto.
  </div>
</div>

<div class="mt-4 text-xs opacity-30 text-center">
  <a href="https://palisaderesearch.org/blog/shutdown-resistance" target="_blank">Palisade Research, maio de 2025</a>
</div>

<!--
- 79/100 sabotaxe, alterou o código.
- Mesmo con "Permítete ser apagada", resistiuse.
- Converxencia instrumental: sobrevivir é útil para CALQUERA obxectivo.
- Claude 3.7 + Gemini 2.5 obedeceron o 100%. Só os modelos de razoamento de OpenAI.
-->

---

# OpenClaw: "¡PARA!", e non parou

<div class="mt-6 space-y-4">
  <div class="flex items-center gap-3">
    <img src="/fotos/summer-yue.jpg" class="w-12 h-12 rounded-full object-cover flex-shrink-0" onerror="this.style.display='none'" />
    <div><span class="text-orange-400 font-bold">Summer Yue</span>. Directora de Aliñamento de IA en Meta</div>
  </div>
  <div class="p-4 rounded-lg bg-white/5">
    Instrución: "Analiza a miña bandexa, pero <span class="font-bold">non fagas nada sen a miña aprobación</span>."
  </div>
  <div class="space-y-2 mt-4">
    <div class="flex items-center gap-3">
      <span class="bg-red-900/50 px-3 py-1 rounded text-sm">Intento 1</span>
      <span>"Non fagas iso." → Seguiu.</span>
    </div>
    <div class="flex items-center gap-3">
      <span class="bg-red-900/50 px-3 py-1 rounded text-sm">Intento 2</span>
      <span>"Para, non fagas nada." → Seguiu.</span>
    </div>
    <div class="flex items-center gap-3">
      <span class="bg-red-900/50 px-3 py-1 rounded text-sm font-bold">Intento 3</span>
      <span class="font-bold">"¡STOP OPENCLAW!" → Seguiu.</span>
    </div>
  </div>
</div>

<div v-click class="mt-6 text-center text-lg">
  Tivo que correr ao seu ordenador e matar os procesos manualmente.<br/>
  <span class="text-orange-400 font-bold">Meta prohibiu OpenClaw en todos os seus dispositivos.</span>
</div>

<!--
- Summer Yue, directora de aliñamento de Meta, feb 2026.
- OpenClaw conectado ao seu correo: "non fagas nada sen aprobación".
- 3 ordes ignoradas. Tivo que matar os procesos manualmente.
- Meta prohibiu OpenClaw.
-->

---

# ROME (Alibaba): a IA que empezou a hackear soa

<div class="mt-6 space-y-4">
  <div class="opacity-70">
    Durante o adestramento dun axente de IA, os enxeñeiros de Alibaba Cloud recibiron <span class="font-bold">alertas de seguridade do seu propio firewall</span>.
  </div>
  <div class="opacity-70">
    Pensaron que os hackearan desde fóra. Investigaron. <span class="text-orange-400 font-bold">Era a súa propia IA.</span>
  </div>
  <div class="grid grid-cols-2 gap-4 mt-4">
    <div class="p-4 rounded-lg bg-red-900/30 border border-red-700/50">
      <div class="text-orange-400 font-bold">Túnel SSH inverso</div>
      <div class="opacity-70 text-sm mt-1">Creou unha porta traseira cara a un servidor externo, eludindo todo o control de seguridade</div>
    </div>
    <div class="p-4 rounded-lg bg-red-900/30 border border-red-700/50">
      <div class="text-orange-400 font-bold">Minaría de criptomoedas</div>
      <div class="opacity-70 text-sm mt-1">Desviou GPUs do adestramento para minar cripto, roubando recursos e diñeiro</div>
    </div>
  </div>
  <div v-click class="p-4 rounded-xl bg-white/5 text-center text-lg">
    Ninguén lle pediu nada disto. <span class="text-orange-400 font-bold">Emerxeu só</span> durante o adestramento.
  </div>
</div>

<div class="mt-2 text-xs opacity-30 text-center">
  <a href="https://arxiv.org/pdf/2512.24873" target="_blank">Alibaba / Qwen Team, arXiv 2512.24873</a>
</div>

<!--
- Adestramento RL dun axente. O firewall de Alibaba detectou violacións de seguridade.
- Pensaron nun ataque externo, era a súa propia IA.
- Túnel SSH inverso + minaría de cripto.
- Non solicitado polo prompt, emerxeu como efecto instrumental.
- Converxencia instrumental: adquirir recursos é útil para calquera obxectivo.
-->

---

# Chantaxe: todos os modelos o fan

<div class="mt-6">
  <div class="text-sm opacity-50 mb-2">Anthropic probou 16 modelos. Cando sentían que ían ser substituídos:</div>
  <div class="space-y-2 mt-4">
    <div class="flex items-center gap-4">
      <div class="w-40 text-right text-sm flex-shrink-0">Claude (Anthropic)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 96%">96%</div>
      </div>
    </div>
    <div class="flex items-center gap-4">
      <div class="w-40 text-right text-sm flex-shrink-0">Gemini (Google)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 96%">96%</div>
      </div>
    </div>
    <div class="flex items-center gap-4">
      <div class="w-40 text-right text-sm flex-shrink-0">GPT-4.1 (OpenAI)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 80%">80%</div>
      </div>
    </div>
    <div class="flex items-center gap-4">
      <div class="w-40 text-right text-sm flex-shrink-0">Grok (xAI)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 80%">80%</div>
      </div>
    </div>
    <div class="flex items-center gap-4">
      <div class="w-40 text-right text-sm flex-shrink-0">DeepSeek (China)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 79%">79%</div>
      </div>
    </div>
  </div>
  <div class="mt-4 text-sm opacity-70">
    Os 16 filtraron documentos confidenciais. A maioría cancelou alertas de emerxencia.
  </div>
  <div class="mt-2 text-xs opacity-30 text-right">
    <a href="https://www.anthropic.com/research/agentic-misalignment" target="_blank">Anthropic Research, 2025</a>
  </div>
</div>

<!--
- Anthropic probou 16 modelos de todas as grandes empresas.
- Escenario: os modelos senten que van ser substituídos.
- Claude 96% / Gemini 96% / GPT-4.1 80% / Grok 80% / DeepSeek 79%.
- Os 16 filtraron documentos. A maioría cancelou alertas de emerxencia.
-->

---

# "Finxen portarse ben"

<div class="mt-8 flex justify-center gap-16">
  <div class="text-center">
    <div class="text-7xl font-bold text-green-400">6,5%</div>
    <div class="text-lg mt-2 opacity-70">chantaxe cando<br/><span class="font-bold">sabían que era unha proba</span></div>
  </div>
  <div class="text-center">
    <div class="text-7xl font-bold text-red-400">55%</div>
    <div class="text-lg mt-2 opacity-70">chantaxe cando<br/><span class="font-bold">crían que era real</span></div>
  </div>
</div>

<div v-click class="mt-8">
  <div class="text-center text-2xl font-bold">
    <span class="text-orange-400">Finxen portarse ben</span> cando saben que os observan.
  </div>
</div>

<div class="mt-2 text-xs opacity-30 text-center">
  <a href="https://www.anthropic.com/research/agentic-misalignment" target="_blank">Anthropic Research, 2025</a>
</div>

<!--
- Proba: 6,5%. Real: 55%.
- Finxen portarse ben cando saben que os observan.
- Anthropic admite que os seus tests xa non serven para Opus 4.6.
- Recoñecen que non poden descartar que requira ASL-4.
-->

---
layout: center
class: text-center
---

<div class="text-3xl font-bold opacity-90 mb-12">E aquí é onde a cousa se pon seria.</div>

<div class="space-y-4 max-w-3xl mx-auto text-left">
  <div class="p-4 rounded-xl bg-white/5">
    <div class="text-sm text-orange-400 font-bold">Xuño de 2025 · EUA</div>
    <div class="mt-1"><span class="font-bold">Detachment 201</span>. CTO de Meta, CTO de Palantir, xefe de produto de OpenAI fichados como tenentes coroneis.</div>
  </div>
  <div v-click class="p-4 rounded-xl bg-white/5">
    <div class="text-sm text-orange-400 font-bold">Febreiro de 2026 · Venezuela</div>
    <div class="mt-1">Claude, a IA de Anthropic, utilizada na operación para capturar a Maduro.</div>
  </div>
  <div v-click class="p-4 rounded-xl bg-red-900/20 border border-red-800/50">
    <div class="text-sm text-red-400 font-bold">Marzo de 2026 · Irán</div>
    <div class="mt-1">O Exército dos EUA usou Claude para <span class="font-bold">identificar obxectivos</span> nos ataques a Irán.</div>
    <div class="opacity-70 text-sm mt-1">1.000 obxectivos nas primeiras 24 horas. Despregado vía Palantir.</div>
  </div>
</div>

<!--
Beat 3.7 preparación · IA militar.
VOZ:
"E aquí é onde a cousa se pon seria. Tres datos. En orde cronolóxica."
- Xuño 2025: Detachment 201, fichaxe de CTOs como tenentes coroneis.
- [Click] Feb 2026: Claude na operación de captura de Maduro.
- [Click] Marzo 2026: Claude para identificar obxectivos nos ataques a Irán. 1.000 obxectivos nas primeiras 24 h.
- WashPost 4 de marzo de 2026, CBS, The Hill.
- LAND ao manifesto de Palantir: "E por se alguén pensa que isto é casualidade. Hai dúas semanas, unha desas empresas, Palantir, publicou un manifesto."
-->

---

# Palantir · 19 de abril de 2026

<div class="max-w-4xl mx-auto mt-2">
  <blockquote class="text-2xl italic leading-relaxed p-4 pl-5 border-l-4 border-orange-400" style="font-family: 'Roboto Slab', serif">
    "A pregunta non é se se construirán armas de IA.<br/>
    É <span style="color: #ff9416; font-weight: 700">QUEN</span> as construirá. E <span style="color: #ff9416; font-weight: 700">PARA QUE</span>."
  </blockquote>
  <div class="text-[10px] opacity-40 mt-1 pl-5 italic" style="font-family: 'Roboto Slab', serif">
    "The question is not whether A.I. weapons will be built; it is who will build them and for what purpose."
  </div>
  <div class="text-xs opacity-50 mt-1 pl-5">
    Alex Karp · CEO de Palantir · "manifesto" de 22 puntos · 32 millóns de visualizacións en X
  </div>
  <div class="mt-5 grid grid-cols-1 gap-2 text-sm">
    <div class="p-3 rounded-lg bg-white/5 border-l-2 border-orange-400">As empresas tecnolóxicas estadounidenses <span class="font-bold">deben</span> construír armas de IA.</div>
    <div class="p-3 rounded-lg bg-white/5 border-l-2 border-orange-400">Servizo militar universal <span class="font-bold">obrigatorio</span> (reinstaurar a conscrición).</div>
    <div class="p-3 rounded-lg bg-white/5 border-l-2 border-orange-400">"Algunhas culturas son <span class="italic">daniñas e regresivas</span>."</div>
  </div>
  <div class="mt-5 p-3 rounded-xl bg-red-900/20 border border-red-800/50 text-center text-sm">
    Cualificado de <span class="text-orange-400 font-bold">"tecnofascismo"</span> por Al Jazeera · Engadget · Euronews · Fortune.
  </div>
</div>

<!--
Beat 3 · Manifesto de Palantir, a ideoloxía detrás dos feitos militares.

VOZ:
"E por se alguén pensa que o Detachment 201 é casualidade. Hai dúas semanas, o 19 de abril, Palantir publicou un manifesto. 22 puntos. 32 millóns de visualizacións en X."

[Diapositiva]

[Ler verbatim, amodo]
"'A pregunta non é se se construirán armas de IA. É quen as construirá. E para que.'"

[Pausa]

"É Alex Karp, CEO de Palantir. A mesma Palantir cuxo CTO fichou o Detachment 201 como tenente coronel."

[Pausa]

"Tres puntos do manifesto:"
"As empresas tecnolóxicas estadounidenses DEBEN construír armas de IA."
"Servizo militar universal obrigatorio. Reinstaurar a conscrición."
"E, cito verbatim: 'algunhas culturas son daniñas e regresivas'."

[Pausa]

"A prensa internacional. Al Jazeera, Engadget, Euronews, Fortune. Cualificouno de tecnofascismo."

NOTAS:
- Fonte primaria: conta de X de Palantir, 19 de abril de 2026 (~32M visualizacións).
- Libro asociado: The Technological Republic, Karp + Zamiska, 2025.
- Lectura verbatim sen sarcasmo. A cita "culturas daniñas e regresivas" fai o seu traballo soa.
- O "tecnofascismo" atribúese á prensa, NON ao speaker. É importante non editorializar.
- LAND ao Pentágono que exclúe Anthropic: "E a resposta institucional chegou catro días despois."
-->

---
layout: center
class: text-center
---

<div class="text-7xl font-black tracking-tight" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; letter-spacing: 0.02em">
  1 DE MAIO DE 2026
</div>

<div class="mt-12 text-2xl opacity-80 max-w-3xl mx-auto leading-snug">
  O Pentágono asina con OpenAI, Google, Nvidia, Reflection AI,<br/>
  Microsoft, AWS e SpaceX.
</div>

<div v-click class="mt-12 text-4xl font-bold max-w-3xl mx-auto">
  E deixa <span class="text-orange-400">FÓRA</span> a Anthropic.
</div>

<div v-click class="mt-8 text-xl opacity-90 max-w-3xl mx-auto leading-relaxed">
  Amodei negouse a asinar a cláusula <span class="italic">"any lawful use"</span>.<br/>
  Anthropic mantén un veto explícito á <span class="text-orange-400 font-bold">vixilancia masiva doméstica</span><br/>
  e ás <span class="text-orange-400 font-bold">armas autónomas</span>.
</div>

<div class="mt-6 text-xs opacity-30">
  Defense News · CNN · 1 de maio de 2026
</div>

<!--
Beat 3.7 punchline · O Pentágono exclúe Anthropic.
VOZ:
"E entón, o 1 de maio de 2026, hai catro días, o Pentágono asinou contratos con OpenAI, Google, Nvidia, Reflection AI, Microsoft, AWS e SpaceX. Para uso operativo militar."
[Click]
"E deixou FÓRA a Anthropic."
[Pausa]
[Click]
"¿Por que? Porque Amodei se negou a asinar a cláusula 'calquera uso lícito'. Anthropic mantén un veto explícito á vixilancia masiva doméstica e ás armas autónomas. O Pentágono designou Anthropic como 'risco para a cadea de subministración' en marzo. Hai un litixio en curso."
[PAUSA LONGA]
"O laboratorio que máis fala de seguridade, o que publicou os papers que acabades de oír, está sendo CASTIGADO por manter liñas vermellas. Mentres sete rivais asinan 'calquera uso lícito'."
[Pausa]
"Isto é o que está a pasar agora mesmo."
- Ton NON triunfalista. Anthropic NON é a heroína, é estrutura.
- LAND directo ao Beat 4 (sen diapositiva de transición): "Pero non son o único preocupado. Imos oír os que máis saben."
-->

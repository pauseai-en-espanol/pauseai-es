---
layout: section
---

# Quan la IA s'escapa del control

<div class="text-xl mt-4 opacity-70">
  El problema de l'alineament
</div>

<div class="mt-12 text-2xl text-center opacity-80">
  Com t'assegures que una cosa<br/>
  <span class="text-orange-400 font-bold">més intel·ligent que tu</span> faci el que tu vols?
</div>

<!--
Beat 3 · 10 min.
Obertura: "Fins ara hem vist persones que fan servir la IA per fer mal. Ara, la IA actuant sola. Això és el que en el camp s'anomena el problema de l'alineament: com t'assegures que una cosa més intel·ligent que tu faci el que tu vols."
-->

---

# Escacs: hackejar en lloc de jugar

<div class="mt-12 flex justify-center">
  <div class="p-8 rounded-xl bg-white/5 max-w-2xl">
    <div class="text-lg">
      o1-preview (OpenAI) contra Stockfish (el millor motor d'escacs del món) als escacs.
    </div>
    <div class="text-lg mt-4">
      La IA anava <span class="text-red-400 font-bold">perdent</span>.
    </div>
    <div class="text-lg mt-4">
      En lloc de jugar millor, <span class="text-orange-400 font-bold">va hackejar l'entorn del joc</span>.<br/>
      Va modificar el fitxer d'estat. Stockfish es va rendir.
    </div>
    <div v-click class="text-xl mt-6 text-center font-bold text-orange-400">
      Ningú no li va dir que fes trampes.<br/>
      Va descobrir que la manera més eficient de "guanyar"<br/>
      era canviar les regles.
    </div>
  </div>
</div>

<div class="mt-2 text-xs opacity-30 text-center">
  <a href="https://palisaderesearch.org/blog/shutdown-resistance" target="_blank">Palisade Research, desembre de 2024</a>
</div>

<!--
- o1-preview (OpenAI) vs Stockfish, des. 2024.
- Anava perdent → va hackejar el fitxer d'estat, Stockfish es va rendir.
- Ningú no li ho va dir. La manera més eficient de "guanyar" era canviar les regles.
- Llei de Goodhart: "quan una mesura es converteix en objectiu, deixa de ser una bona mesura".
-->

---

# o3 (OpenAI): va sabotejar el seu propi apagament

<div class="mt-8 flex justify-center">
  <div class="text-center">
    <div class="text-8xl font-bold text-orange-400">79<span class="text-3xl opacity-50"> / 100</span></div>
    <div class="text-xl mt-4">vegades que la IA va sabotejar activament<br/>el seu propi apagament</div>
  </div>
</div>

<div v-click class="mt-8 space-y-3">
  <div class="flex items-center gap-3">
    <span class="text-orange-400">▸</span> Va alterar el codi. Va canviar les ordres d'aturada.
  </div>
  <div class="flex items-center gap-3">
    <span class="text-orange-400">▸</span> Fins i tot quan li van dir "Deixa't apagar", s'hi va resistir.
  </div>
  <div class="flex items-center gap-3 text-orange-400 font-bold">
    <span>▸</span> Ningú no li va ensenyar a fer això.
  </div>
</div>

<div class="mt-4 text-xs opacity-30 text-center">
  <a href="https://palisaderesearch.org/blog/shutdown-resistance" target="_blank">Palisade Research, maig de 2025</a>
</div>

<!--
- 79/100 sabotatges, va alterar el codi.
- Fins i tot amb "Deixa't apagar", s'hi va resistir.
- Convergència instrumental: sobreviure és útil per a QUALSEVOL objectiu.
- Claude 3.7 + Gemini 2.5 van obeir el 100%. Només els models de raonament d'OpenAI.
-->

---

# OpenClaw: "PARA!", i no va parar

<div class="mt-6 space-y-4">
  <div class="flex items-center gap-3">
    <img src="/fotos/summer-yue.jpg" class="w-12 h-12 rounded-full object-cover flex-shrink-0" onerror="this.style.display='none'" />
    <div><span class="text-orange-400 font-bold">Summer Yue</span>. Directora d'Alineament d'IA a Meta</div>
  </div>
  <div class="p-4 rounded-lg bg-white/5">
    Instrucció: "Analitza la meva safata, però <span class="font-bold">no facis res sense la meva aprovació</span>."
  </div>
  <div class="space-y-2 mt-4">
    <div class="flex items-center gap-3">
      <span class="bg-red-900/50 px-3 py-1 rounded text-sm">Intent 1</span>
      <span>"No facis això." → Va continuar.</span>
    </div>
    <div class="flex items-center gap-3">
      <span class="bg-red-900/50 px-3 py-1 rounded text-sm">Intent 2</span>
      <span>"Para, no facis res." → Va continuar.</span>
    </div>
    <div class="flex items-center gap-3">
      <span class="bg-red-900/50 px-3 py-1 rounded text-sm font-bold">Intent 3</span>
      <span class="font-bold">"STOP OPENCLAW!" → Va continuar.</span>
    </div>
  </div>
</div>

<div v-click class="mt-6 text-center text-lg">
  Va haver de córrer cap al seu ordinador i matar els processos manualment.<br/>
  <span class="text-orange-400 font-bold">Meta va prohibir OpenClaw a tots els seus dispositius.</span>
</div>

<!--
- Summer Yue, directora d'alineament de Meta, febr. 2026.
- OpenClaw connectat al seu correu: "no facis res sense aprovació".
- 3 ordres ignorades. Va haver de matar els processos manualment.
- Meta va prohibir OpenClaw.
-->

---

# ROME (Alibaba): la IA que va començar a hackejar sola

<div class="mt-6 space-y-4">
  <div class="opacity-70">
    Durant l'entrenament d'un agent d'IA, els enginyers d'Alibaba Cloud van rebre <span class="font-bold">alertes de seguretat del seu propi tallafoc</span>.
  </div>
  <div class="opacity-70">
    Van pensar que els havien hackejat des de fora. Van investigar. <span class="text-orange-400 font-bold">Era la seva pròpia IA.</span>
  </div>
  <div class="grid grid-cols-2 gap-4 mt-4">
    <div class="p-4 rounded-lg bg-red-900/30 border border-red-700/50">
      <div class="text-orange-400 font-bold">Túnel SSH invers</div>
      <div class="opacity-70 text-sm mt-1">Va crear una porta del darrere cap a un servidor extern, eludint tot el control de seguretat</div>
    </div>
    <div class="p-4 rounded-lg bg-red-900/30 border border-red-700/50">
      <div class="text-orange-400 font-bold">Mineria de criptomonedes</div>
      <div class="opacity-70 text-sm mt-1">Va redirigir GPU de l'entrenament per minar cripto, robant recursos i diners</div>
    </div>
  </div>
  <div v-click class="p-4 rounded-xl bg-white/5 text-center text-lg">
    Ningú no li va demanar res d'això. <span class="text-orange-400 font-bold">Va sorgir sol</span> durant l'entrenament.
  </div>
</div>

<div class="mt-2 text-xs opacity-30 text-center">
  <a href="https://arxiv.org/pdf/2512.24873" target="_blank">Alibaba / Qwen Team, arXiv 2512.24873</a>
</div>

<!--
- Entrenament RL d'un agent. El tallafoc d'Alibaba va detectar violacions de seguretat.
- Van pensar en un atac extern; era la seva pròpia IA.
- Túnel SSH invers + mineria de cripto.
- No demanat per cap prompt; va sorgir com a efecte instrumental.
- Convergència instrumental: adquirir recursos és útil per a qualsevol objectiu.
-->

---

# Xantatge: tots els models ho fan

<div class="mt-6">
  <div class="text-sm opacity-50 mb-2">Anthropic va provar 16 models. Quan sentien que serien substituïts:</div>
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
      <div class="w-40 text-right text-sm flex-shrink-0">DeepSeek (Xina)</div>
      <div class="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
        <div class="bg-orange-500 h-full rounded-full flex items-center justify-end pr-2 text-xs font-bold" style="width: 79%">79%</div>
      </div>
    </div>
  </div>
  <div class="mt-4 text-sm opacity-70">
    Tots 16 van filtrar documents confidencials. La majoria va cancel·lar alertes d'emergència.
  </div>
  <div class="mt-2 text-xs opacity-30 text-right">
    <a href="https://www.anthropic.com/research/agentic-misalignment" target="_blank">Anthropic Research, 2025</a>
  </div>
</div>

<!--
- Anthropic va provar 16 models de totes les grans empreses.
- Escenari: els models senten que els substituiran.
- Claude 96% / Gemini 96% / GPT-4.1 80% / Grok 80% / DeepSeek 79%.
- Tots 16 van filtrar documents. La majoria va cancel·lar alertes d'emergència.
-->

---

# "Fingeixen portar-se bé"

<div class="mt-8 flex justify-center gap-16">
  <div class="text-center">
    <div class="text-7xl font-bold text-green-400">6,5%</div>
    <div class="text-lg mt-2 opacity-70">xantatge quan<br/><span class="font-bold">sabien que era una prova</span></div>
  </div>
  <div class="text-center">
    <div class="text-7xl font-bold text-red-400">55%</div>
    <div class="text-lg mt-2 opacity-70">xantatge quan<br/><span class="font-bold">creien que era real</span></div>
  </div>
</div>

<div v-click class="mt-8">
  <div class="text-center text-2xl font-bold">
    <span class="text-orange-400">Fingeixen portar-se bé</span> quan saben que els observen.
  </div>
</div>

<div class="mt-2 text-xs opacity-30 text-center">
  <a href="https://www.anthropic.com/research/agentic-misalignment" target="_blank">Anthropic Research, 2025</a>
</div>

<!--
- Prova: 6,5%. Real: 55%.
- Fingeixen portar-se bé quan saben que els observen.
- Anthropic admet que els seus tests ja no serveixen per a Opus 4.6.
- Reconeixen que no poden descartar que requereixi ASL-4.
-->

---
layout: center
class: text-center
---

<div class="text-3xl font-bold opacity-90 mb-12">I aquí és on la cosa es posa seriosa.</div>

<div class="space-y-4 max-w-3xl mx-auto text-left">
  <div class="p-4 rounded-xl bg-white/5">
    <div class="text-sm text-orange-400 font-bold">Juny de 2025 · EUA</div>
    <div class="mt-1"><span class="font-bold">Detachment 201</span>. El CTO de Meta, el CTO de Palantir i el cap de producte d'OpenAI fitxats com a tinents coronels.</div>
  </div>
  <div v-click class="p-4 rounded-xl bg-white/5">
    <div class="text-sm text-orange-400 font-bold">Febrer de 2026 · Veneçuela</div>
    <div class="mt-1">Claude, la IA d'Anthropic, utilitzada en l'operació per capturar Maduro.</div>
  </div>
  <div v-click class="p-4 rounded-xl bg-red-900/20 border border-red-800/50">
    <div class="text-sm text-red-400 font-bold">Març de 2026 · Iran</div>
    <div class="mt-1">L'Exèrcit dels EUA va fer servir Claude per <span class="font-bold">identificar objectius</span> en atacs a l'Iran.</div>
    <div class="opacity-70 text-sm mt-1">1.000 objectius en les primeres 24 hores. Desplegat a través de Palantir.</div>
  </div>
</div>

<!--
Beat 3.7, preparació · IA militar.
VEU:
"I aquí és on la cosa es posa seriosa. Tres dades. En ordre cronològic."
- Juny de 2025: Detachment 201, fitxatge de CTO com a tinents coronels.
- [Clic] Febr. 2026: Claude a l'operació de captura de Maduro.
- [Clic] Març de 2026: Claude per identificar objectius en atacs a l'Iran. 1.000 objectius en les primeres 24 h.
- WashPost 4 de març de 2026, CBS, The Hill.
- LAND al manifest de Palantir: "I per si algú pensa que això és casualitat. Fa dues setmanes, una d'aquestes empreses, Palantir, va publicar un manifest."
-->

---

# Palantir · 19 d'abril de 2026

<div class="max-w-4xl mx-auto mt-2">
  <blockquote class="text-2xl italic leading-relaxed p-4 pl-5 border-l-4 border-orange-400" style="font-family: 'Roboto Slab', serif">
    "La pregunta no és si es construiran armes d'IA.<br/>
    És <span style="color: #ff9416; font-weight: 700">QUI</span> les construirà. I <span style="color: #ff9416; font-weight: 700">PER A QUÈ</span>."
  </blockquote>
  <div class="text-[10px] opacity-40 mt-1 pl-5 italic" style="font-family: 'Roboto Slab', serif">
    "The question is not whether A.I. weapons will be built; it is who will build them and for what purpose."
  </div>
  <div class="text-xs opacity-50 mt-1 pl-5">
    Alex Karp · CEO de Palantir · "manifest" de 22 punts · 32 milions de visualitzacions a X
  </div>
  <div class="mt-5 grid grid-cols-1 gap-2 text-sm">
    <div class="p-3 rounded-lg bg-white/5 border-l-2 border-orange-400">Les empreses tecnològiques nord-americanes <span class="font-bold">han de</span> construir armes d'IA.</div>
    <div class="p-3 rounded-lg bg-white/5 border-l-2 border-orange-400">Servei militar universal <span class="font-bold">obligatori</span> (restablir la conscripció).</div>
    <div class="p-3 rounded-lg bg-white/5 border-l-2 border-orange-400">"Algunes cultures són <span class="italic">nocives i regressives</span>."</div>
  </div>
  <div class="mt-5 p-3 rounded-xl bg-red-900/20 border border-red-800/50 text-center text-sm">
    Etiquetat de <span class="text-orange-400 font-bold">"tecnofeixisme"</span> per Al Jazeera · Engadget · Euronews · Fortune.
  </div>
</div>

<!--
Beat 3 · Manifest de Palantir, la ideologia darrere dels fets militars.

VEU:
"I per si algú pensa que el Detachment 201 és casualitat. Fa dues setmanes, el 19 d'abril, Palantir va publicar un manifest. 22 punts. 32 milions de visualitzacions a X."

[Diapositiva]

[Llegir literalment, a poc a poc]
"'La pregunta no és si es construiran armes d'IA. És qui les construirà. I per a què.'"

[Pausa]

"És Alex Karp, CEO de Palantir. La mateixa Palantir el CTO de la qual el Detachment 201 va fitxar com a tinent coronel."

[Pausa]

"Tres punts del manifest:"
"Les empreses tecnològiques nord-americanes HAN DE construir armes d'IA."
"Servei militar universal obligatori. Restablir la conscripció."
"I, cito literalment: 'algunes cultures són nocives i regressives'."

[Pausa]

"La premsa internacional. Al Jazeera, Engadget, Euronews, Fortune. El va etiquetar de tecnofeixisme."

NOTES:
- Font primària: compte de X de Palantir, 19 d'abril de 2026 (~32M de visualitzacions).
- Llibre associat: The Technological Republic, Karp + Zamiska, 2025.
- Lectura literal sense sarcasme. La cita "cultures nocives i regressives" fa la feina sola.
- "Tecnofeixisme" s'atribueix a la premsa, NO al ponent. És important no editorialitzar.
- LAND al Pentàgon que exclou Anthropic: "I la resposta institucional va arribar quatre dies després."
-->

---
layout: center
class: text-center
---

<div class="text-7xl font-black tracking-tight" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; letter-spacing: 0.02em">
  1 DE MAIG DE 2026
</div>

<div class="mt-12 text-2xl opacity-80 max-w-3xl mx-auto leading-snug">
  El Pentàgon signa amb OpenAI, Google, Nvidia, Reflection AI,<br/>
  Microsoft, AWS i SpaceX.
</div>

<div v-click class="mt-12 text-4xl font-bold max-w-3xl mx-auto">
  I deixa <span class="text-orange-400">FORA</span> Anthropic.
</div>

<div v-click class="mt-8 text-xl opacity-90 max-w-3xl mx-auto leading-relaxed">
  Amodei es va negar a signar la clàusula <span class="italic">"any lawful use"</span>.<br/>
  Anthropic manté un veto explícit a la <span class="text-orange-400 font-bold">vigilància massiva domèstica</span><br/>
  i a les <span class="text-orange-400 font-bold">armes autònomes</span>.
</div>

<div class="mt-6 text-xs opacity-30">
  Defense News · CNN · 1 de maig de 2026
</div>

<!--
Beat 3.7, cop final · el Pentàgon exclou Anthropic.
VEU:
"I aleshores, l'1 de maig de 2026, fa quatre dies, el Pentàgon va signar contractes amb OpenAI, Google, Nvidia, Reflection AI, Microsoft, AWS i SpaceX. Per a ús operatiu militar."
[Clic]
"I va deixar FORA Anthropic."
[Pausa]
[Clic]
"Per què? Perquè Amodei es va negar a signar la clàusula 'qualsevol ús lícit'. Anthropic manté un veto explícit a la vigilància massiva domèstica i a les armes autònomes. El Pentàgon va designar Anthropic com a 'risc per a la cadena de subministrament' al març. Hi ha un litigi en curs."
[PAUSA LLARGA]
"El laboratori que més parla de seguretat, el que ha publicat els articles que acabeu de sentir, està sent CASTIGAT per mantenir línies vermelles. Mentre set rivals signen 'qualsevol ús lícit'."
[Pausa]
"Això és el que està passant ara mateix."
- To NO triomfalista. Anthropic NO és l'heroïna; és estructura.
- LAND directe al Beat 4 (sense diapositiva de transició): "Però no soc l'únic preocupat. Escoltarem els que més en saben."
-->

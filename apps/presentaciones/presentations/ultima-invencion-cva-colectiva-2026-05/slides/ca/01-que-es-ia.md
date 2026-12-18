---
layout: section
---

# Què és la IA avui?

<!--
Beat 1 · 12 min.
Estat emocional: orientació → sorpresa creixent.
Obertura: "Per entendre què es porten entre mans els que construeixen la IA, començarem pel més concret."

ORDRE (revisat el 2026-05-05):
  1. SAT/HSE 2058
  2. METR exponencial
  3. Eina vs agent
  4. Jaggedness (Stanford + ARC-AGI-3)
  5. Caixa negra (introspecció 20%)
  6. Morrió i llop (RLHF)
  7. Mythos com a cas àncora, tot l'anterior en acció (tancament del beat)
-->

---
layout: center
---

<div class="text-center">
  <div class="text-6xl font-bold">
    <span class="line-through opacity-40">2058</span>
    <span class="mx-4 text-orange-400">→</span>
    <span class="text-orange-400">2023</span>
  </div>
  <div class="text-2xl mt-8 opacity-80">
    35 anys abans del previst
  </div>
  <div class="text-lg mt-4 opacity-50 max-w-2xl mx-auto">
    El 2016, experts en IA van predir que un model<br/>
    podria escriure una redacció d'institut el <span class="font-bold">2058</span>.
  </div>
  <div class="text-xs mt-6 opacity-30 max-w-3xl mx-auto">
    Font: Grace et al. 2017, enquesta a 352 investigadors d'aprenentatge automàtic · arXiv 1705.08807 · GPT-4 escriu redaccions AP d'institut des del 2023 (OpenAI Technical Report)
  </div>
</div>

<!--
- Fita "High School Essay" de l'article de Grace et al. 2017.
- Mediana de l'enquesta a 352 investigadors d'aprenentatge automàtic el 2016: 42 anys fins a tenir la capacitat → 2058.
- GPT-4 ho fa des del 2023. 35 anys abans del previst.
- VEU: "El 2016, una enquesta a més de tres-cents investigadors d'IA va preguntar quan creien que un model podria escriure una redacció d'institut. La mediana: 2058. GPT-4 ho fa des del 2023. Trenta-cinc anys abans del previst."
- "Les prediccions sobre la IA sempre es queden curtes. I no es queden curtes per dos anys, sinó per dècades."
-->

---

# La IA millora exponencialment

<div class="flex gap-6 mt-4 items-start">
  <a href="https://metr.org/time-horizons/" target="_blank" class="flex-1">
    <img src="/screenshots/metr-time-horizons.png" class="w-full rounded-lg shadow-lg border border-white/10" />
    <div class="text-xs opacity-40 mt-1 text-center">Font: METR.org · Time Horizon 1.1 (50% d'èxit)</div>
  </a>
  <div class="w-72 space-y-4">
    <div class="p-4 rounded-lg bg-white/5">
      <div class="text-orange-400 font-bold text-sm">2023 · GPT-4</div>
      <div class="opacity-70 text-sm mt-1">Tasques de <span class="font-bold">minuts</span></div>
    </div>
    <div class="p-4 rounded-lg bg-white/5">
      <div class="text-orange-400 font-bold text-sm">2026 · Claude Opus 4.6</div>
      <div class="opacity-70 text-sm mt-1">Fins a <span class="font-bold">12 hores</span> de feina experta</div>
    </div>
    <div class="p-4 rounded-lg bg-orange-900/30 border border-orange-700/50">
      <div class="text-orange-400 font-bold text-sm">Ritme</div>
      <div class="opacity-70 text-sm mt-1">Es duplica cada <span class="font-bold">4-6 mesos</span></div>
    </div>
  </div>
</div>

<!--
- METR, independent. Eix Y: temps que necessitaria un expert humà per a la tasca més llarga que el model completa amb un 50% d'èxit.
- 2023 GPT-4, minuts → 2026 Opus 4.6, fins a 12 hores. Es duplica cada 4-6 mesos.
- VEU: "METR mesura quant de temps li costaria a un expert humà fer la tasca més llarga que un model pot fer. El 2023, GPT-4, minuts. El 2026, Claude Opus 4.6, fins a DOTZE HORES de feina experta. I es duplica cada quatre o sis mesos."
-->

---

# D'eina a agent

<div class="grid grid-cols-2 gap-12 mt-12">
  <div class="p-8 rounded-xl bg-green-900/30 border border-green-700/50">
    <div class="text-3xl mb-4">🧮</div>
    <div class="text-xl font-bold mb-2">Eina</div>
    <div class="opacity-70">Tu preguntes, ella respon</div>
    <div class="opacity-50 mt-2 text-sm">Com una calculadora molt potent</div>
  </div>
  <div class="p-8 rounded-xl bg-red-900/30 border border-red-700/50">
    <div class="text-3xl mb-4">🤖</div>
    <div class="text-xl font-bold mb-2">Agent</div>
    <div class="opacity-70">Decideix i actua pel seu compte</div>
    <div class="opacity-50 mt-2 text-sm">Navega, envia correus, compra, analitza</div>
  </div>
</div>

<div v-click class="mt-8 text-center text-xl opacity-80">
  Un empleat que treballa 24h, no dorm, no cobra<br/>
  <span class="text-orange-400 font-bold">i pot cometre errors que ningú supervisa</span>
</div>

<!--
- Eina: tu preguntes, ella respon (calculadora).
- Agent: decideix i actua sol. Bucle objectiu → acció → observar.
- LAND transició: "I abans de continuar, us vull presentar una paraula que sentirem molt a partir d'ara: AGI. Perquè tingui sentit quan aparegui, un marc."
-->

---

<div class="text-center mb-2">
  <div class="text-2xl font-bold" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; text-transform: uppercase; letter-spacing: 0.02em">
    El perill no és la IA en general.
  </div>
  <div class="text-base mt-1 opacity-90">
    És <span class="font-bold">aquesta combinació específica</span>.
  </div>
</div>
<div class="relative mx-auto" style="width: 460px; height: 360px">
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 30px; left: 50px; background: #3b82f6; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 30px; left: 190px; background: #ef4444; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 130px; left: 120px; background: #10b981; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute" style="top: 0; left: 0; color: #93c5fd">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">A</div>
    <div class="text-[11px] font-semibold mt-0.5">Alta autonomia</div>
    <div class="text-[10px] italic opacity-70 leading-tight">independència d'acció</div>
  </div>
  <div class="absolute text-right" style="top: 0; right: 0; color: #fca5a5">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">G</div>
    <div class="text-[11px] font-semibold mt-0.5">Alta generalitat</div>
    <div class="text-[10px] italic opacity-70 leading-tight">amplitud de tasques</div>
  </div>
  <div class="absolute text-center" style="bottom: 0; left: 50%; transform: translateX(-50%); color: #6ee7b7">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">I</div>
    <div class="text-[11px] font-semibold mt-0.5">Alta intel·ligència</div>
    <div class="text-[10px] italic opacity-70 leading-tight">competència en tasques</div>
  </div>
  <div class="absolute text-center" style="top: 50%; left: 50%; transform: translate(-50%, -50%); color: #ff9416">
    <div class="text-3xl font-black leading-none" style="font-family: 'Saira Condensed', sans-serif">AGI</div>
    <div class="text-[11px] font-bold mt-1 whitespace-nowrap">zona de perill</div>
  </div>
</div>
<div class="text-center text-xs opacity-50 italic mt-2">
  Marc proposat pel Future of Life Institute · Anthony Aguirre, <em>Keep the Future Human</em> (2025)
</div>

<!--
Beat 1 · diapositiva del Venn de l'AGI, definició operativa abans de la jaggedness.

VEU:
"Imagineu-vos tres eixos."
"Alta autonomia: la IA decideix i actua pel seu compte."
"Alta generalitat: la IA fa moltes coses diferents."
"Alta intel·ligència: la IA és molt bona en el que fa."

[Pausa]

"Per separat, cap no és perillós. Un full de càlcul és molt autònom, i el fem servir sense por. Una calculadora és molt general, i la fem servir sense por. Un motor d'escacs és molt intel·ligent en el seu nínxol, sense cap risc."

[Pausa]

"El perill és aquesta COMBINACIÓ. Quan un sistema és molt autònom, molt general i molt intel·ligent, això és el que anomenem AGI. I això és la zona de perill."

[Pausa breu]

"Això no ho diu PauseAI. Ho diu el Future of Life Institute, un institut acadèmic, en un document d'Anthony Aguirre, 'Keep the Future Human', publicat el 2025."

NOTES:
- To: emmarcador pedagògic. S'ensenya la paraula AGI abans que aparegui a la jaggedness.
- "Full de càlcul / calculadora / motor d'escacs" són exemples triats perquè la sala vegi que cada eix per separat NO és el perillós. Si la sala riu amb el "full de càlcul molt autònom", aprofitar-ho.
- El marc Aguirre / FLI és clau perquè desactiva el "PauseAI = ludisme" abans que aparegui com a sospita.
- LAND a la frontera dentada: "I on som avui en aquest Venn? Aquesta és la pregunta següent. I la resposta té una paraula anglesa: jagged. Dentada."
- Inspirat en una figura de "Keep the Future Human" (Aguirre, FLI, 2025). Versió simplificada; risk tiers + liability harbors omesos per a una sala no tècnica.
-->

---
layout: center
---

<div class="text-center mb-6">
  <div class="text-4xl font-bold" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; text-transform: uppercase; letter-spacing: 0.02em">
    La frontera és <span style="text-decoration: underline; text-decoration-color: #ff9416; text-decoration-thickness: 3px; text-underline-offset: 6px">dentada</span>.
  </div>
  <div class="text-xs opacity-50 mt-3 italic" style="font-family: 'Roboto Slab', serif">
    "The frontier is jagged." <span class="opacity-70 not-italic ml-2"> Stanford AI Index 2026</span>
  </div>
</div>
<div class="flex items-end justify-center gap-2 mt-4">
  <div v-click="1" class="text-center" style="width: 140px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"La IA és una joguina divertida."</div>
    <svg viewBox="0 0 120 120" class="w-24 h-24 mx-auto">
      <circle cx="60" cy="60" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="53,58 56,52 58,56 60,49 62,55 65,52 66,60 63,64 60,61 57,66 53,60" fill="#dc2626" opacity="0.85"/>
    </svg>
    <div class="text-[10px] opacity-50 mt-2 leading-tight">Tasques d'una<br/>feina humana</div>
  </div>
  <div v-click="1" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="2" class="text-center" style="width: 140px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"La IA m'ajuda en algunes tasques."</div>
    <svg viewBox="0 0 120 120" class="w-24 h-24 mx-auto">
      <circle cx="60" cy="60" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="40,55 44,42 48,50 52,40 56,48 60,38 64,46 70,42 68,55 66,64 60,58 56,72 50,60 44,70 40,62" fill="#dc2626" opacity="0.85"/>
    </svg>
  </div>
  <div v-click="2" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="3" class="text-center relative" style="width: 160px">
    <div class="text-xs italic opacity-90 mb-2 h-10 leading-tight" style="color: #ff9416">"La IA té una frontera dentada: de vegades increïble, de vegades ximple."</div>
    <svg viewBox="-20 -20 170 170" class="w-32 h-32 mx-auto">
      <circle cx="65" cy="65" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="22,58 30,30 44,52 52,12 62,40 72,-15 88,30 100,52 118,40 145,58 115,72 132,95 102,80 92,128 72,88 60,145 48,95 30,118 -10,80 -15,68 22,62" fill="#dc2626" opacity="0.85"/>
    </svg>
    <div class="text-orange-400 text-2xl absolute" style="bottom: 22px; left: 50%; transform: translateX(-50%)">★</div>
    <div class="text-[11px] text-orange-400 font-bold mt-1">Som aquí</div>
  </div>
  <div v-click="4" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="4" class="text-center" style="width: 160px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"La IA és increïblement intel·ligent, però per algun motiu falla en X."</div>
    <svg viewBox="-10 -10 150 150" class="w-32 h-32 mx-auto">
      <circle cx="65" cy="65" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="5,40 18,5 35,28 50,4 70,15 88,2 105,32 128,28 120,52 138,72 108,72 122,108 90,82 82,128 60,108 38,128 18,98 -2,72 6,52" fill="#dc2626" opacity="0.85"/>
    </svg>
  </div>
  <div v-click="5" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="5" class="text-center" style="width: 160px">
    <div class="text-xs italic opacity-70 mb-2 h-10"></div>
    <svg viewBox="-30 -30 180 180" class="w-32 h-32 mx-auto">
      <polygon points="-22,55 -8,15 18,32 32,-12 50,18 68,-25 90,12 115,-8 142,22 152,55 138,72 150,98 132,128 142,152 110,135 92,158 68,138 48,158 22,140 -2,148 -25,118 -10,92 -28,72" fill="#dc2626" opacity="0.85"/>
      <circle cx="60" cy="60" r="38" fill="#94a3b8" opacity="0.2" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.3"/>
    </svg>
    <div class="text-lg font-bold text-red-400 mt-2">AGI</div>
  </div>
</div>
<div v-click="5" class="mt-10 text-center text-lg">
  Doctorat en matemàtiques. Ceguesa davant d'un rellotge.<br/>
  <span class="text-orange-400 font-bold text-xl">Una intel·ligència amb un perfil diferent de l'humà.</span>
</div>
<div class="text-[10px] opacity-30 text-center mt-4 italic">
  Visualització inspirada en Colin Fraser / Ethan Mollick · oneusefulthing.org
</div>

<!--
Cosa estranya núm. 1 · Jaggedness, visualització de Colin Fraser / Ethan Mollick (oneusefulthing.org).
ANIMACIÓ: 5 v-click (4 etapes + l'AGI amb la frase resum, que apareixen juntes a l'últim clic).
El cercle gris = tasques d'una feina humana. La taca vermella = tasques que la IA pot fer.

VEU:
"Cosa estranya número u: la frontera és DENTADA. Ho diu Stanford a l'AI Index 2026."
[Diapositiva, només el títol a dalt]

[Clic 1, etapa 1, "joguina"]
"Els que fa temps que fem servir la IA hem passat per cinc fases. La primera: 'la IA és una joguina divertida', una taca petita, dins del cercle de les tasques que un humà fa a la feina."

[Clic 2, etapa 2, "ajuda en tasques"]
"Segona fase: 'm'ajuda en algunes tasques'. La taca creix, encara dins del cercle humà."

[Clic 3, etapa 3, "jagged · som aquí"]
"I aquí som avui. La taca ja no hi cap. La IA fa coses que cap humà no pot fer: descobreix 271 vulnerabilitats de seguretat en codi de fa 17 anys, guanya la medalla d'or a l'Olimpíada Internacional de Matemàtiques. I alhora NO fa coses que un nen fa sol: llegir un rellotge analògic, comptar les R de 'strawberry'."

[Clic 4, etapa 4, quasi-AGI amb forats]
"La fase següent, i això és el que estan construint Anthropic, OpenAI i Google ara mateix: la IA és increïblement intel·ligent, gairebé cobreix tot el cercle humà. Però per algun motiu falla en coses estranyes. Encara hi ha forats."

[Clic 5. L'AGI + la frase resum apareixen juntes]
"I la fase final: quan la taca ho cobreix TOT. Això és el que anomenen AGI, intel·ligència artificial general."

[Pausa breu, deixant que la sala vegi tots dos elements]

"Doctorat en matemàtiques. Ceguesa davant d'un rellotge. Una intel·ligència amb un perfil diferent de l'humà."

NOTES:
- "Les R de strawberry", cas viral del 2024; GPT-4 hi fallava. Si la sala no el coneix, esmentar-lo de passada al clic 3.
- "Doctorat en matemàtiques, ceguesa davant d'un rellotge" és la frase memorable; assajar-ne la cadència.
- LAND a la caixa negra: "I la cosa estranya número dos, la que explica per què passa això, ve de com es construeix tot això."
-->



---

# La caixa negra

<div class="max-w-4xl mx-auto">
  <blockquote class="text-lg italic leading-relaxed p-4 pl-5 border-l-4 border-orange-400" style="font-family: 'Roboto Slab', serif">
    "A partir de GPT-5.1, els nostres models van desenvolupar un hàbit estrany: cada vegada amb més freqüència esmentaven <span style="color: #ff9416; font-weight: 700">goblins, gremlins i altres criatures</span> en les seves metàfores."
  </blockquote>
  <div class="text-[10px] opacity-40 mt-1 pl-5 italic" style="font-family: 'Roboto Slab', serif">
    "Starting with GPT-5.1, our models began developing a strange habit: they increasingly mentioned goblins, gremlins, and other creatures in their metaphors."
  </div>
  <div class="text-xs opacity-50 mt-1 text-right pr-2">
    OpenAI · <a href="https://openai.com/index/where-the-goblins-came-from/" target="_blank" class="underline"><em>Where the Goblins Came From</em></a> · 30 d'abril de 2026
  </div>
  <div class="mt-5 text-base opacity-90 text-center">
    OpenAI va investigar què ho causava.
    <span class="text-orange-400 font-bold">No van trobar com havia sorgit.</span>
  </div>
  <div class="mt-4 p-4 rounded-xl bg-white/5">
    <div class="text-sm opacity-70 mb-2">La solució: afegir al sistema aquesta instrucció </div>
    <div class="text-sm italic opacity-90 leading-snug" style="font-family: 'Roboto Slab', serif">
      "No parlis mai de goblins, gremlins, óssos rentadors, trols, ogres, coloms o altres animals o criatures, tret que sigui absolutament i inequívocament rellevant per a la consulta de l'usuari."
    </div>
    <div class="text-[10px] opacity-40 mt-1 italic leading-snug" style="font-family: 'Roboto Slab', serif">
      "Never talk about goblins, gremlins, raccoons, trolls, ogres, pigeons or other animals or creatures unless it is absolutely and unambiguously relevant to the user's query."
    </div>
  </div>
  <div v-click class="mt-6 text-center">
    <div class="text-sm opacity-80">No saben com va sorgir.</div>
    <div class="text-sm opacity-80">No saben què més està sorgint.</div>
    <div class="text-xl font-bold text-orange-400 mt-3">La "solució" no és entendre, és demanar-ho si us plau.</div>
  </div>
</div>

<!--
Cosa estranya núm. 2 · Caixa negra · exemple dels goblins (OpenAI, 30 d'abril de 2026).

VEU:
"Cosa estranya número dos. Com es fa una IA? No es programa. S'entrena. Li dones un munt de dades i un objectiu, i ella mateixa troba la manera. Quan acaba, hi ha un model que funciona, i ningú, ni tan sols l'empresa que l'ha entrenat, no sap exactament com."

[Pausa]

"Us poso l'exemple més recent. Fa cinc dies, OpenAI va publicar un article al seu blog que es diu 'Where the Goblins Came From'. Us el llegeixo literalment:"

[Apareix la diapositiva, cita literal d'OpenAI]

"'A partir de GPT-5.1, els nostres models van desenvolupar un hàbit estrany: cada vegada esmentaven més goblins, gremlins i altres criatures en les seves metàfores.'"

[Pausa perquè la sala ho processi; alguns riuen]

"Això és OpenAI parlant del seu propi model. Va començar a ficar goblins a les respostes als usuaris, sense que ningú li ho demanés, sense que ningú sabés per què."

[La diapositiva apareix tota alhora, excepte el land final]

"OpenAI va investigar. I no van trobar exactament com havia sorgit. Tenen una hipòtesi sobre l'entrenament, però el mecanisme concret se'ls escapa."

"I la solució? Van afegir una instrucció al sistema. Us la llegeixo literalment, és al blog:"

"'Never talk about goblins, gremlins, raccoons, trolls, ogres, pigeons or other animals or creatures unless it is absolutely and unambiguously relevant to the user's query.'"

[Pausa]

[Clic — apareix el land]
"No saben com va sorgir. No saben què més està sorgint. La 'solució' no és entendre, és demanar-ho si us plau."

NOTES:
- Els goblins fan riure, però la sala ha de processar el LAND. Esperar el riure i després aterrar amb força.
- La "solució" via system prompt és el punt pedagògic més fort: mostra que el model NO es controla, se li prega.
- Frase memorable: "La solució no és entendre, és demanar-ho si us plau."
- Cita literal original sempre en anglès (els system prompts NO es tradueixen; el text exacte és clau).
- LAND al morrió i el llop: "I perquè vegeu com és de tou aquest 'demanar-ho si us plau', cosa estranya número tres."
-->


---

# El morrió i el llop

<div class="grid grid-cols-2 gap-8 mt-8">
  <div class="p-6 rounded-xl bg-white/5">
    <div class="text-xl font-bold mb-3">RLHF: el "morrió"</div>
    <div class="opacity-70">La IA no entén que fer mal està malament. Aprèn que si diu "no et puc ajudar amb això" rep una recompensa.</div>
    <div class="mt-3 text-orange-400">El llop continua sent un llop.</div>
  </div>
  <div class="p-6 rounded-xl bg-white/5">
    <div class="text-xl font-bold mb-3">Open-weight: sense morrió</div>
    <div class="opacity-70">Meta publica els seus models amb els pesos oberts. Qualsevol els descarrega i els treu la seguretat en minuts.</div>
    <div class="mt-3 text-orange-400">Versions "sense censura" gratis a internet.</div>
  </div>
</div>

<div v-click class="mt-8 text-center text-lg opacity-80">
  Sabem què fa.<br/>
  <span class="text-orange-400 font-bold">No sabem com. No sabem què deixarà de funcionar.</span>
</div>

<!--
Cosa estranya núm. 3 · RLHF.
VEU: "Cosa estranya número tres. Les empreses entrenen la IA perquè doni respostes educades. RLHF. Premien el 'no et puc ajudar amb això', castiguen les respostes perilloses. Però el model no entén que fer mal està malament: aprèn que certes frases donen recompensa. És com posar un morrió a un llop. El llop continua sent un llop."
[Pausa]
"I els models open-weight de Meta: el morrió es treu en minuts. Hi ha versions 'sense censura' gratis a internet."
[Pausa]
[Clic]
"Sabem què fa. No sabem com. No sabem què deixarà de funcionar."
- LAND transició al Beat 2: "Sabem què fa. No sabem com. No sabem què deixarà de funcionar. I tot i així, aquesta tecnologia ja està fent mal a gent real. Anem a veure-ho."
- NOTA 2026-05-05: les diapositives de Mythos (7 d'abril, 271 vulnerabilitats, dia 1) es van moure al Beat 2, just abans de "Concentració de poder · l'asimetria". El cas viu fa aterrar la idea d'asimetria amb la llista de Glasswing com a peça concreta.
-->

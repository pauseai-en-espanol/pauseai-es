---
layout: section
---

# ¿Que é a IA hoxe?

<!--
Beat 1 · 12 min.
Estado emocional: orientación → asombro crecente.
Apertura: "Para entender que se traen entre mans os que constrúen a IA, imos comezar polo máis concreto."

ORDE (revisada 2026-05-05):
  1. SAT/HSE 2058
  2. METR exponencial
  3. Ferramenta vs axente
  4. Jaggedness (Stanford + ARC-AGI-3)
  5. Caixa negra (introspection 20%)
  6. Bozo e lobo (RLHF)
  7. Mythos como caso áncora, todo o anterior en acción (peche do beat)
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
    35 anos antes do previsto
  </div>
  <div class="text-lg mt-4 opacity-50 max-w-2xl mx-auto">
    En 2016, expertos en IA predixeron que un modelo<br/>
    podería escribir un ensaio de instituto en <span class="font-bold">2058</span>.
  </div>
  <div class="text-xs mt-6 opacity-30 max-w-3xl mx-auto">
    Fonte: Grace et al. 2017, enquisa a 352 investigadores de aprendizaxe automática · arXiv 1705.08807 · GPT-4 escribe ensaios AP de instituto desde 2023 (OpenAI Technical Report)
  </div>
</div>

<!--
- Fito "High School Essay" do paper Grace et al. 2017.
- Mediana da enquisa a 352 ML researchers en 2016: 42 anos ata a capacidade → 2058.
- GPT-4 faino desde 2023. 35 anos antes do previsto.
- VOZ: "En 2016, unha enquisa a máis de trescentos investigadores de IA preguntoulles cando crían que un modelo podería escribir un ensaio de instituto. A mediana: 2058. GPT-4 faino desde 2023. Trinta e cinco anos antes do previsto."
- "As predicións sobre a IA sempre se quedan curtas. E quedan curtas non por dous anos, senón por décadas."
-->

---

# A IA mellora exponencialmente

<div class="flex gap-6 mt-4 items-start">
  <a href="https://metr.org/time-horizons/" target="_blank" class="flex-1">
    <img src="/screenshots/metr-time-horizons.png" class="w-full rounded-lg shadow-lg border border-white/10" />
    <div class="text-xs opacity-40 mt-1 text-center">Fonte: METR.org · Time Horizon 1.1 (50% éxito)</div>
  </a>
  <div class="w-72 space-y-4">
    <div class="p-4 rounded-lg bg-white/5">
      <div class="text-orange-400 font-bold text-sm">2023 · GPT-4</div>
      <div class="opacity-70 text-sm mt-1">Tarefas de <span class="font-bold">minutos</span></div>
    </div>
    <div class="p-4 rounded-lg bg-white/5">
      <div class="text-orange-400 font-bold text-sm">2026 · Claude Opus 4.6</div>
      <div class="opacity-70 text-sm mt-1">Ata <span class="font-bold">12 horas</span> de traballo experto</div>
    </div>
    <div class="p-4 rounded-lg bg-orange-900/30 border border-orange-700/50">
      <div class="text-orange-400 font-bold text-sm">Ritmo</div>
      <div class="opacity-70 text-sm mt-1">Duplícase cada <span class="font-bold">4-6 meses</span></div>
    </div>
  </div>
</div>

<!--
- METR independente. Eixe Y: tempo dun experto humano para a tarefa máis longa que o modelo completa cun 50% de éxito.
- 2023 GPT-4 minutos → 2026 Opus 4.6 ata 12 horas. Duplicándose cada 4-6 meses.
- VOZ: "METR mide canto tempo lle levaría a un experto humano facer a tarefa máis longa que un modelo pode facer. En 2023, GPT-4, minutos. En 2026, Claude Opus 4.6, ata DOCE HORAS de traballo experto. E duplícase cada catro ou seis meses."
-->

---

# De ferramenta a axente

<div class="grid grid-cols-2 gap-12 mt-12">
  <div class="p-8 rounded-xl bg-green-900/30 border border-green-700/50">
    <div class="text-3xl mb-4">🧮</div>
    <div class="text-xl font-bold mb-2">Ferramenta</div>
    <div class="opacity-70">Ti preguntas, ela responde</div>
    <div class="opacity-50 mt-2 text-sm">Como unha calculadora moi potente</div>
  </div>
  <div class="p-8 rounded-xl bg-red-900/30 border border-red-700/50">
    <div class="text-3xl mb-4">🤖</div>
    <div class="text-xl font-bold mb-2">Axente</div>
    <div class="opacity-70">Decide e actúa pola súa conta</div>
    <div class="opacity-50 mt-2 text-sm">Navega, envía correos, compra, analiza</div>
  </div>
</div>

<div v-click class="mt-8 text-center text-xl opacity-80">
  Un empregado que traballa 24h, non dorme, non cobra<br/>
  <span class="text-orange-400 font-bold">e pode cometer erros que ninguén supervisa</span>
</div>

<!--
- Ferramenta: ti preguntas, responde (calculadora).
- Axente: decide e actúa só. Bucle obxectivo → acción → observar.
- LAND transición: "E antes de seguir, quero presentarvos unha palabra que imos oír moito a partir de agora: AGI. Para que teña sentido cando apareza, un marco."
-->

---

<div class="text-center mb-2">
  <div class="text-2xl font-bold" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; text-transform: uppercase; letter-spacing: 0.02em">
    O perigoso non é a IA en xeral.
  </div>
  <div class="text-base mt-1 opacity-90">
    É <span class="font-bold">esta combinación específica</span>.
  </div>
</div>
<div class="relative mx-auto" style="width: 460px; height: 360px">
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 30px; left: 50px; background: #3b82f6; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 30px; left: 190px; background: #ef4444; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 130px; left: 120px; background: #10b981; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute" style="top: 0; left: 0; color: #93c5fd">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">A</div>
    <div class="text-[11px] font-semibold mt-0.5">Alta autonomía</div>
    <div class="text-[10px] italic opacity-70 leading-tight">independencia de acción</div>
  </div>
  <div class="absolute text-right" style="top: 0; right: 0; color: #fca5a5">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">G</div>
    <div class="text-[11px] font-semibold mt-0.5">Alta xeneralidade</div>
    <div class="text-[10px] italic opacity-70 leading-tight">amplitude de tarefas</div>
  </div>
  <div class="absolute text-center" style="bottom: 0; left: 50%; transform: translateX(-50%); color: #6ee7b7">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">I</div>
    <div class="text-[11px] font-semibold mt-0.5">Alta intelixencia</div>
    <div class="text-[10px] italic opacity-70 leading-tight">competencia en tarefas</div>
  </div>
  <div class="absolute text-center" style="top: 50%; left: 50%; transform: translate(-50%, -50%); color: #ff9416">
    <div class="text-3xl font-black leading-none" style="font-family: 'Saira Condensed', sans-serif">AGI</div>
    <div class="text-[11px] font-bold mt-1 whitespace-nowrap">zona de perigo</div>
  </div>
</div>
<div class="text-center text-xs opacity-50 italic mt-2">
  Marco proposto polo Future of Life Institute · Anthony Aguirre, <em>Keep the Future Human</em> (2025)
</div>

<!--
Beat 1 · diapositiva AGI Venn, definición operativa antes da jaggedness.

VOZ:
"Imaxinade tres eixes."
"Alta autonomía: a IA decide e actúa pola súa conta."
"Alta xeneralidade: a IA fai moitas cousas distintas."
"Alta intelixencia: a IA é moi boa no que fai."

[Pausa]

"Por separado, ningún é perigoso. Unha folla de cálculo é moi autónoma, e usámola sen medo. Unha calculadora é moi xeral, e usámola sen medo. Un motor de xadrez é moi intelixente no seu nicho, sen risco."

[Pausa]

"O perigoso é esta COMBINACIÓN. Cando un sistema é moi autónomo, moi xeral e moi intelixente, iso é o que chamamos AGI. E iso é a zona de perigo."

[Pausa breve]

"Isto non o di PauseAI. Dio o Future of Life Institute, un instituto académico, nun documento de Anthony Aguirre, 'Keep the Future Human', publicado en 2025."

NOTAS:
- Ton: enmarcador pedagóxico. Apréndese a palabra AGI antes de que apareza na jaggedness.
- "Folla de cálculo / calculadora / motor de xadrez" son exemplos escollidos para que a sala vexa que cada eixe por separado NON é o perigoso. Se a sala ri con "folla de cálculo moi autónoma", aproveitalo.
- O marco Aguirre / FLI é load-bearing porque desactiva o "PauseAI = ludismo" antes de que apareza como sospeita.
- LAND á fronteira dentada: "¿E onde estamos hoxe neste Venn? Esa é a seguinte pregunta. E a resposta ten unha palabra inglesa: jagged. Dentada."
- Inspirado nunha figura de "Keep the Future Human" (Aguirre, FLI, 2025). Versión simplificada, risk tiers + liability harbors omitidos para unha sala non técnica.
-->

---
layout: center
---

<div class="text-center mb-6">
  <div class="text-4xl font-bold" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; text-transform: uppercase; letter-spacing: 0.02em">
    A fronteira é <span style="text-decoration: underline; text-decoration-color: #ff9416; text-decoration-thickness: 3px; text-underline-offset: 6px">dentada</span>.
  </div>
  <div class="text-xs opacity-50 mt-3 italic" style="font-family: 'Roboto Slab', serif">
    "The frontier is jagged." <span class="opacity-70 not-italic ml-2"> Stanford AI Index 2026</span>
  </div>
</div>
<div class="flex items-end justify-center gap-2 mt-4">
  <div v-click="1" class="text-center" style="width: 140px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"A IA é un xoguete divertido."</div>
    <svg viewBox="0 0 120 120" class="w-24 h-24 mx-auto">
      <circle cx="60" cy="60" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="53,58 56,52 58,56 60,49 62,55 65,52 66,60 63,64 60,61 57,66 53,60" fill="#dc2626" opacity="0.85"/>
    </svg>
    <div class="text-[10px] opacity-50 mt-2 leading-tight">Tarefas dun<br/>traballo humano</div>
  </div>
  <div v-click="1" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="2" class="text-center" style="width: 140px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"A IA axúdame nalgunhas tarefas."</div>
    <svg viewBox="0 0 120 120" class="w-24 h-24 mx-auto">
      <circle cx="60" cy="60" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="40,55 44,42 48,50 52,40 56,48 60,38 64,46 70,42 68,55 66,64 60,58 56,72 50,60 44,70 40,62" fill="#dc2626" opacity="0.85"/>
    </svg>
  </div>
  <div v-click="2" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="3" class="text-center relative" style="width: 160px">
    <div class="text-xs italic opacity-90 mb-2 h-10 leading-tight" style="color: #ff9416">"A IA ten unha fronteira dentada: ás veces incrible, ás veces parva."</div>
    <svg viewBox="-20 -20 170 170" class="w-32 h-32 mx-auto">
      <circle cx="65" cy="65" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="22,58 30,30 44,52 52,12 62,40 72,-15 88,30 100,52 118,40 145,58 115,72 132,95 102,80 92,128 72,88 60,145 48,95 30,118 -10,80 -15,68 22,62" fill="#dc2626" opacity="0.85"/>
    </svg>
    <div class="text-orange-400 text-2xl absolute" style="bottom: 22px; left: 50%; transform: translateX(-50%)">★</div>
    <div class="text-[11px] text-orange-400 font-bold mt-1">Estamos aquí</div>
  </div>
  <div v-click="4" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="4" class="text-center" style="width: 160px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"A IA é incriblemente intelixente, pero por algún motivo falla en X."</div>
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
  PhD en matemáticas. Cegueira ante un reloxo.<br/>
  <span class="text-orange-400 font-bold text-xl">Unha intelixencia cun perfil distinto ao humano.</span>
</div>
<div class="text-[10px] opacity-30 text-center mt-4 italic">
  Visualización inspirada en Colin Fraser / Ethan Mollick · oneusefulthing.org
</div>

<!--
Cousa rara n.º 1 · Jaggedness, visualización de Colin Fraser / Ethan Mollick (oneusefulthing.org).
ANIMACIÓN: 5 v-click (4 etapas + AGI coa frase resumo aparecen xuntos no último click).
O círculo gris = tarefas dun traballo humano. O blob vermello = tarefas que a IA pode facer.

VOZ:
"Cousa rara número un: a fronteira é DENTADA. Dio Stanford no AI Index 2026."
[Diapositiva, só o título arriba]

[Click 1, etapa 1, "xoguete"]
"Os que levamos tempo usando IA pasamos por cinco fases. A primeira: 'a IA é un xoguete divertido', un blob pequeno, dentro do círculo de tarefas que un humano fai no seu traballo."

[Click 2, etapa 2, "axuda en tarefas"]
"Segunda fase: 'axúdame nalgunhas tarefas'. O blob medra, aínda dentro do círculo humano."

[Click 3, etapa 3, "jagged · estamos aquí"]
"E aquí estamos hoxe. O blob xa non cabe. A IA fai cousas que ningún humano pode facer: descobre 271 vulnerabilidades de seguridade en código de hai 17 anos, gaña a medalla de ouro na Olimpíada Internacional de Matemáticas. E ao mesmo tempo NON fai cousas que un neno fai só: ler un reloxo analóxico, contar os R de 'strawberry'."

[Click 4, etapa 4, case-AGI con ocos]
"A fase seguinte, e isto é o que están a construír Anthropic, OpenAI e Google agora mesmo: a IA é incriblemente intelixente, case cobre todo o círculo humano. Pero por algún motivo falla en cousas raras. Segue habendo ocos."

[Click 5. AGI + frase resumo aparecen xuntos]
"E a fase final: cando o blob o cobre TODO. Iso é o que chaman AGI, intelixencia artificial xeral."

[Pausa breve, deixando que a sala vexa ambos os elementos]

"PhD en matemáticas. Cegueira ante un reloxo. Unha intelixencia cun perfil distinto ao humano."

NOTAS:
- "Strawberry R", caso viral de 2024, GPT-4 fallaba. Se a sala non o coñece, mencionalo de pasada no click 3.
- "PhD en matemáticas, cegueira ante un reloxo" é a frase memorable, ensaiar a cadencia.
- LAND á caixa negra: "E a cousa rara número dous, a que explica por que pasa isto, vén de como se constrúe isto."
-->



---

# A caixa negra

<div class="max-w-4xl mx-auto">
  <blockquote class="text-lg italic leading-relaxed p-4 pl-5 border-l-4 border-orange-400" style="font-family: 'Roboto Slab', serif">
    "A partir de GPT-5.1, os nosos modelos desenvolveron un hábito estraño: cada vez con máis frecuencia mencionaban <span style="color: #ff9416; font-weight: 700">goblins, gremlins e outras criaturas</span> nas súas metáforas."
  </blockquote>
  <div class="text-[10px] opacity-40 mt-1 pl-5 italic" style="font-family: 'Roboto Slab', serif">
    "Starting with GPT-5.1, our models began developing a strange habit: they increasingly mentioned goblins, gremlins, and other creatures in their metaphors."
  </div>
  <div class="text-xs opacity-50 mt-1 text-right pr-2">
    OpenAI · <a href="https://openai.com/index/where-the-goblins-came-from/" target="_blank" class="underline"><em>Where the Goblins Came From</em></a> · 30 de abril de 2026
  </div>
  <div class="mt-5 text-base opacity-90 text-center">
    OpenAI investigou que o causaba.
    <span class="text-orange-400 font-bold">Non atoparon como emerxeu.</span>
  </div>
  <div class="mt-4 p-4 rounded-xl bg-white/5">
    <div class="text-sm opacity-70 mb-2">A solución: engadirlle ao sistema esta instrución </div>
    <div class="text-sm italic opacity-90 leading-snug" style="font-family: 'Roboto Slab', serif">
      "Nunca menciones goblins, gremlins, mapaches, trolls, ogros, pombas nin outros animais ou criaturas, salvo que sexa absoluta e inequivocamente relevante para a consulta do usuario."
    </div>
    <div class="text-[10px] opacity-40 mt-1 italic leading-snug" style="font-family: 'Roboto Slab', serif">
      "Never talk about goblins, gremlins, raccoons, trolls, ogres, pigeons or other animals or creatures unless it is absolutely and unambiguously relevant to the user's query."
    </div>
  </div>
  <div v-click class="mt-6 text-center">
    <div class="text-sm opacity-80">Non saben como emerxeu.</div>
    <div class="text-sm opacity-80">Non saben que máis está a emerxer.</div>
    <div class="text-xl font-bold text-orange-400 mt-3">O "fix" non é entender, é pedir por favor.</div>
  </div>
</div>

<!--
Cousa rara n.º 2 · Caixa negra · exemplo dos Goblins (OpenAI, 30 de abril de 2026).

VOZ:
"Cousa rara número dous. ¿Como se fai unha IA? Non se programa. Adéstrase. Dáslle un montón de datos e un obxectivo, e ela mesma atopa a maneira. Cando remata, hai un modelo que funciona, e ninguén, nin sequera a empresa que o adestrou, sabe exactamente como."

[Pausa]

"Póñovos o exemplo máis recente. Hai cinco días, OpenAI publicou un blog que se chama 'Where the Goblins Came From'. Léovolo verbatim:"

[Aparece a diapositiva, verbatim de OpenAI]

"'Comezando con GPT-5.1, os nosos modelos desenvolveron un hábito estraño: mencionaban cada vez máis goblins, gremlins e outras criaturas nas súas metáforas.'"

[Pausa para que a sala procese, algúns rin]

"Isto é OpenAI falando do seu propio modelo. Empezou a meter goblins nas respostas aos usuarios, sen que ninguén llo pedise, sen que ninguén soubese por que."

[A diapositiva aparece toda á vez agás o land final]

"OpenAI investigou. E non atoparon exactamente como emerxeu. Teñen unha hipótese sobre o adestramento, pero o mecanismo concreto escápaselles."

"¿E a solución? Engadíronlle unha instrución ao sistema. Léovola verbatim, está no blog:"

"'Never talk about goblins, gremlins, raccoons, trolls, ogres, pigeons or other animals or creatures unless it is absolutely and unambiguously relevant to the user's query.'"

[Pausa]

[Click — aparece o land]
"Non saben como emerxeu. Non saben que máis está a emerxer. O 'fix' non é entender, é pedir por favor."

NOTAS:
- Os goblins dan risa, pero a sala ten que procesar o LAND. Agardar a que pase a risa, despois aterrar duro.
- O "fix" vía system prompt é o punto pedagóxico máis forte: amosa que o modelo NON se controla, rógaselle.
- Frase memorable: "O fix non é entender, é pedir por favor."
- Verbatim orixinal sempre en inglés (os system prompts NON se traducen, o texto exacto é load-bearing).
- LAND ao bozo e o lobo: "E para que vexades o brando que é ese 'pedir por favor', cousa rara número tres."
-->


---

# O bozo e o lobo

<div class="grid grid-cols-2 gap-8 mt-8">
  <div class="p-6 rounded-xl bg-white/5">
    <div class="text-xl font-bold mb-3">RLHF: o "bozo"</div>
    <div class="opacity-70">A IA non comprende que facer dano está mal. Aprende que, se di "non podo axudarte con iso", recibe unha recompensa.</div>
    <div class="mt-3 text-orange-400">O lobo segue sendo un lobo.</div>
  </div>
  <div class="p-6 rounded-xl bg-white/5">
    <div class="text-xl font-bold mb-3">Open-weight: sen bozo</div>
    <div class="opacity-70">Meta publica os seus modelos cos pesos abertos. Calquera os descarga e quítalles a seguridade en minutos.</div>
    <div class="mt-3 text-orange-400">Versións "sen censura" de balde en internet.</div>
  </div>
</div>

<div v-click class="mt-8 text-center text-lg opacity-80">
  Sabemos o que fai.<br/>
  <span class="text-orange-400 font-bold">Non sabemos como. Non sabemos que deixará de funcionar.</span>
</div>

<!--
Cousa rara n.º 3 · RLHF.
VOZ: "Cousa rara número tres. As empresas adestran a IA para dar respostas educadas. RLHF. Premian o 'non podo axudarte con iso', castigan as respostas perigosas. Pero o modelo non entende que facer dano está mal: aprende que certas frases dan recompensa. É como poñerlle un bozo a un lobo. O lobo segue sendo un lobo."
[Pausa]
"E nos modelos open-weight de Meta, o bozo quítase en minutos. Hai versións 'sen censura' de balde en internet."
[Pausa]
[Click]
"Sabemos o que fai. Non sabemos como. Non sabemos que deixará de funcionar."
- LAND transición ao Beat 2: "Sabemos o que fai. Non sabemos como. Non sabemos que deixará de funcionar. E aínda así, esta tecnoloxía xa está a facer dano a xente real. Imos velo."
- NOTA 2026-05-05: as diapositivas de Mythos (7 de abril, 271 vulnerabilidades, día 1) movéronse ao Beat 2, xusto antes de "Concentración de poder · a asimetría". O caso vivo aterra a idea de asimetría coa lista Glasswing como peza concreta.
-->

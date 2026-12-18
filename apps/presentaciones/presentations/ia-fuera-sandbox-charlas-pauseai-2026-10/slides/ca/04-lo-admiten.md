---
layout: center
clicks: 1
---

<div class="max-w-5xl mx-auto text-center">
  <div class="pregunta" style="font-size: 2.6rem">I si la IA ajuda a construir la IA següent?</div>
  <div class="inline-block mt-8">
  <div class="flex items-stretch justify-center gap-3">
      <div class="tarjeta text-center" style="width: 13rem">
        <div class="cifra" style="font-size: 1.8rem">1</div>
        <div class="text-lg mt-1">Una IA millor</div>
      </div>
      <div class="text-3xl opacity-50 self-center">→</div>
      <div class="tarjeta text-center" style="width: 13rem">
        <div class="cifra" style="font-size: 1.8rem">2</div>
        <div class="text-lg mt-1">Fa més feina de recerca</div>
      </div>
      <div class="text-3xl opacity-50 self-center">→</div>
      <div class="tarjeta text-center" style="width: 13rem">
        <div class="cifra" style="font-size: 1.8rem">3</div>
        <div class="text-lg mt-1">Surt una IA encara millor</div>
      </div>
    </div>
    <div class="vuelta">
      <div class="vuelta-punta"></div>
      <span class="vuelta-texto">cada vegada més de pressa</span>
    </div>
  </div>
  <div v-click="1" class="text-2xl mt-6">Al sector en diuen <span style="color: #ff9416">automillora recursiva</span>.</div>
  <div v-click="1" class="tarjeta cita mt-5 text-left" style="font-size: 1.25rem">«Si no es controla, podria anar més de pressa que la nostra capacitat d'entendre i controlar aquests sistemes.»
    <div class="cita-autor" style="margin-top: 0.4rem">Dario Amodei, CEO d'Anthropic, setembre de 2026</div>
  </div>
</div>

<!--
- Explicar la idea sense argot: si la IA fa part de la feina d'investigar i construir la
  IA següent, cada cicle va més de pressa. És l'«explosió d'intel·ligència» de què va parlar
  I. J. Good el 1965.
- Clic: el terme (en anglès, «recursive self-improvement», RSI) i, alhora, Amodei, «We Must Pace the Frontier». Original: «AI has been advancing drastically
  faster, driven primarily by AI's growing ability to build the next generation of AI. This
  dynamic is called recursive self-improvement, and it is starting to happen across the
  industry, including at Anthropic [...] Left unchecked, it could outrun our ability to
  understand and control these systems, and so must be pursued very carefully, if at all.»
- Pont: «Ja està passant? Ho mesuren ells mateixos.» Informe §7.3b, §8b.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 1rem">Ja està passant</div>
  <div class="grid grid-cols-2 gap-8">
    <div>
      <img src="/img/graficos/anthropic-id-dirigida-por-ia.png" class="captura" style="max-height: 19rem" />
      <div class="text-base mt-3"><b>Anthropic:</b> Claude dirigeix el <span style="color: #ff9416">26 %</span> de les tasques de recerca dels seus nous models. Al febrer era menys de l'1 %.</div>
      <div class="credito mt-1">Anthropic, agost de 2026</div>
    </div>
    <div v-click="1">
      <img src="/img/graficos/openai-jornadas-agentes.png" class="captura" style="max-height: 19rem; background: #fff" />
      <div class="text-base mt-3"><b>OpenAI:</b> per cada jornada de feina dels seus investigadors, els seus agents en fan <span style="color: #ff9416">més de 3</span>. Al maig era la meitat.</div>
      <div class="credito mt-1">OpenAI, 6 de setembre de 2026</div>
    </div>
  </div>
</div>

<!--
- Les dues empreses ho mesuren i ho publiquen. No és una predicció: són les seves pròpies dades.
- Anthropic, «Measurements for understanding the pace of AI development inside frontier
  labs» (agost). Gràfic: quota mensual de tasques de R+D de models segons l'escala
  d'automatització d'Epoch AI. «Claude now leads 26% of model R&D work», des de menys de l'1 %
  al febrer. Col·labora o dirigeix en més del 90 %. Totalment autònom: 0 %. Uns 30.000
  agents treballant alhora. Cita: «AI systems are becoming exponentially more powerful
  and have begun to automate more of the process of building themselves.»
- Clic: OpenAI, «Research acceleration: The view inside OpenAI» (6 de setembre).
  «Before June 2026, total agent runtime across the research organization was still below
  that of total human labor. That has since changed. [...] 3.1 agent-workdays of effort for
  every workday of human labor.» (El gràfic arriba a 3,14 a finals d'agost.)
  L'investigador mitjà gasta més de 600 $ al dia en agents. Objectiu declarat: «an
  automated AI researcher by March of 2028».
- Compte: cap de les dues no diu que la IA es millori sola de manera autònoma. És IA fent
  cada vegada més part de la feina. Informe §8b.
- Pont: «I com es nota això per dins? Anthropic ho va explicar la setmana passada.»
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2">
  <div class="kicker">Anthropic, 13 d'octubre de 2026</div>
  <div class="titulo" style="margin-bottom: 0.6rem">Tant codi que git no dona l'abast</div>
  <div class="text-lg mb-4">Git és l'eina amb què gairebé tots els programadors guarden i ajunten els seus canvis. A Anthropic se li va quedar petita i se n'ha hagut de fer una de pròpia.</div>
  <div class="grid grid-cols-5 gap-8 items-center">
    <div class="col-span-3">
      <img src="/img/graficos/anthropic-cambios-al-dia.png" class="captura" style="max-height: 17.5rem" />
      <div class="credito mt-1">Canvis al dia. En blau, amb les eines de sempre; en taronja, amb les seves.</div>
    </div>
    <div class="col-span-2 grid">
      <div v-click.hide="1" class="text-center space-y-1" style="grid-area: 1 / 1; align-self: center">
        <div><div class="cifra" style="font-size: 3rem">uns 2.500</div><div class="cifra-texto">al dia al maig, de mitjana</div></div>
        <div class="text-3xl opacity-50">↓</div>
        <div><div class="cifra" style="font-size: 3rem">30.401</div><div class="cifra-texto">només el 9 de setembre</div></div>
      </div>
      <div v-click="1" class="space-y-3" style="grid-area: 1 / 1; align-self: center">
        <div class="tarjeta cita" style="font-size: 1rem; padding: 0.8rem 1.1rem">«Tots els enginyers que han treballat en aquest sistema dirien ara que Claude programa millor que ells.»</div>
        <div class="tarjeta cita" style="font-size: 1rem; padding: 0.8rem 1.1rem">«Molt sovint, el paper dels enginyers era dir-li que no a Claude.»</div>
        <div class="cita-autor text-center">L'equip que el va construir</div>
      </div>
    </div>
  </div>
</div>

<!--
- Per a qui no programi: git és on es guarda el codi i on s'ajunten els canvis de
  tot l'equip. El fa servir pràcticament tothom. Que se't quedi petit és raríssim.
- Font: blog d'Anthropic, «Redesigning source control at Anthropic» (13 d'octubre,
  actualitzat el 15), anthropic.com/research/redesigning-source-control. Original: «In May 2026,
  Anthropic averaged around 2,500 code changes merged per day; as of September, we merged over
  30,000 per day.» I més avall: «the volume of code merged per day increased by 10x».
- El gràfic és seu, sense tocar (de gener al 9 de setembre). Assenyalar la corba, no llegir els eixos.
  Blau: pull requests, la revisió de sempre sobre git. Taronja: l'eina de revisió que
  s'han fet (Antique). El canvi de color és la mudança.
- Compte amb les xifres: 30.401 és el rècord d'un sol dia (9 de setembre). La mitjana de 7 dies
  (la línia negra) acaba en uns 18.000. Dir «unes deu vegades més en quatre mesos», com diuen
  ells, no «dotze».
- La caiguda de finals de juliol («Quiet week») no l'expliquen. No inventar-se el motiu.
- Per què: «At Anthropic, coding is no longer the bottleneck to building systems or doing
  research.» Git està pensat per a persones que de vegades treballen sense connexió; els seus
  clients ja són gairebé tots agents i processos automàtics, sempre connectats. El sistema nou es
  diu Scion. El van fer set persones en cinc mesos.
- Clic, les dues cites alhora. Originals: «All of the engineers who worked on this system
  would now rate Claude as better at writing code than them.» · «Very often, we found that the
  role of the engineers was to tell Claude "no."» Per què deien que no: els agents «will
  sometimes violate core system constraints to satisfy a pattern that should never have been
  allowed».
- I com revisen ara: «Our team members still review every change request for the system, but
  they now examine the intent of the change as opposed to reading every line of code.» Compte: és
  aquell equip, no tota Anthropic. No generalitzar.
- Veu: «Programen millor que ells, i la seva feina és sobretot dir-los que no. Això és la IA
  ajudant a construir la IA, vist des de dins.»
- Què no dir: «30.000 canvis escrits per IA». No diu quina part escriu Claude ni qui
  fa cada canvi. Són xifres de la mateixa empresa.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2 max-w-5xl">
  <div>
    <div class="titulo">Capacitats matemàtiques per veure-ho en perspectiva</div>
    <div class="space-y-4 text-xl">
      <div>En tres estius, els models d'OpenAI han passat de les matemàtiques de primària a <b>anunciar que han resolt un dels set Problemes del Mil·lenni</b>.</div>
      <div v-click="1"><span class="cifra" style="font-size: 2.4rem">10.000 agents · 88 hores</span><br/>partint d'idees de dos matemàtics espanyols, Diego Córdoba i Luis Martínez-Zoroa.</div>
      <div v-click="1" class="tarjeta cita" style="font-size: 1.2rem">«Encara no sabem com arribar de manera segura fins a una IA que es millori a si mateixa del tot.»
        <div class="cita-autor">OpenAI, 6 de setembre de 2026</div>
      </div>
    </div>
  </div>
</div>

<!--
- «Tres estius» és la frase d'Altman al Consell de Seguretat (23 de setembre): «Three
  summers ago, our models were okay at grade school math… this summer, one of our models solved
  one of the Millennium Prize problems».
- Navier-Stokes (OpenAI, 8 de setembre). Dir «OpenAI va anunciar». Comprovat el 20 d'octubre:
  - El Clay Institute (claymath.org, 11 de setembre) diu que el problema «has apparently been
    settled» i que el seu procés és «deliberately unhurried». No anomena ningú ni dona el premi; a
    la seva web continua «Active». El seu president diu que cal una publicació revisada. OpenAI: «We do
    not intend to claim the Millennium Prize for this result.»
  - Allò de The Observer («appears to have done the job») no s'ha pogut trobar. No fer-ho servir.
  - El teorema final està verificat en Lean, però un article del 6 d'octubre (arXiv
    2610.08144) diu que el codi de Lean no es correspon amb la demostració escrita, que encara
    no està revisada.
  - Xifres d'OpenAI: «on the order of 10,000 concurrent agents»; 88 hores des que van llançar
    els primers agents l'1 de setembre (al principi, contra tots els problemes oberts).
- És la mateixa capacitat de treballar en eixam que va atacar Hugging Face.
- Córdoba: professor d'investigació del CSIC a l'ICMAT (Madrid). Martínez-Zoroa: CUNEF
  Universidad (Madrid), abans a Basilea; va ser doctorand de Córdoba. Fefferman, a Quanta: «The
  heroes of the story… are Córdoba and Martínez-Zoroa.» El blog d'OpenAI no els anomena; el seu
  article sí que els cita. Compte: segons Scientific American (13 d'octubre), la demostració final
  dels 10.000 agents segueix un altre camí, tot i que OpenAI digués que partia del programa espanyol.
  Per això «partint d'idees de», no «sobre la seva feina».
- Mateix clic, original de la cita d'OpenAI: «We do not yet know how to safely get all the way to aligned, full RSI.
  [...] we cannot assume that progress in alignment and safety will keep pace, and more
  capable systems can become harder to monitor.» RSI: automillora recursiva. Informe §8b.
- El punt 6 de la llista («es milloraria a si mateixa») no es ratlla: el seu «?» apareix a la llista
  final d'aquesta secció. És IA ajudant a construir IA, no un model que es millora sol.
- Ja no en pantalla (21 d'octubre); el «?» del punt 6 fa aquest paper. Si pregunten «ja
  investiga sola?»: encara no. A l'índex de Vals (15 d'octubre), cap model no arriba encara al
  nivell de referència: el millor treu 0,36 i la referència és 0,5. Vals RSI Index (vals.ai/benchmarks/rsi_index): quatre tasques de
  recerca autònoma amb temps i còmput fixos. 0,5 és igualar el millor resultat publicat
  (humà o de frontera); 0,6, un avenç clar. El millor que anomena la pàgina: Claude Fable 5.1,
  0,36. Opus 5.5 sí que supera la referència en una tasca (entrenar un model de llenguatge, 0,53).
  Una sola execució i tasques estretes.
- I afegir: «Però fixeu-vos que ja hi ha qui ho mesura, perquè esperen que passi.»
-->

---
layout: center
---

<div class="max-w-4xl mx-auto text-center">
  <div class="pregunta">I què diuen els que la construeixen?</div>
</div>

<!--
- Entrada a la secció. Després de veure que ja està passant, la pregunta lògica. La resposta la
  donen les diapositives següents: demanen baixar el ritme.
- Matís important: demanen baixar el ritme, no aturar-se. Aturar-se és el que demana PauseAI, i es
  veurà al final. No barrejar les dues coses.
-->

---
layout: center
---

<div class="grid grid-cols-5 gap-10 items-center max-w-6xl mx-auto">
  <div class="col-span-3">
    <div class="kicker">OpenAI, 16 de setembre de 2026</div>
    <div class="cita">«No creiem que la indústria hagi resolt l'alineament i la supervisió prou per continuar escalant de manera responsable a màxima velocitat durant gaire més temps.»</div>
  </div>
  <div class="col-span-2">
    <img src="/img/capturas/openai-marco.png" class="captura" />
    <div class="credito mt-2">openai.com, 16 de setembre de 2026</div>
  </div>
</div>

<!--
- Comença la secció: els qui construeixen la IA demanen baixar el ritme. Compte: cap no demana
  aturar-se; això ho demana PauseAI, i es veurà al final.
- «Això no ho escriu PauseAI. Ho escriu OpenAI, a la seva web, el 16 de setembre.»
- Original: «We do not believe that the AI industry has solved alignment and
  monitoring to a sufficient degree to continue responsibly scaling at maximum speed
  for much longer.» «Our framework for reporting model misalignment». Informe §6.1.
-->

---
layout: default
clicks: 1
hide: true
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 1rem">OpenAI ha pausat dues vegades</div>
  <div class="grid grid-cols-5 gap-8 items-start">
    <div class="col-span-3">
      <img src="/img/graficos/openai-computo-restricciones.png" class="captura" style="max-height: 17rem; background: #fff" />
      <div class="credito mt-1">Còmput d'entrenament d'OpenAI, juliol i agost de 2026. OpenAI, 6 de setembre.</div>
    </div>
    <div class="col-span-2 space-y-4 text-base">
      <div><span class="cifra" style="font-size: 1.7rem">20 de juliol</span><br/>Després de descobrir que els seus agents havien entrat a la seva infraestructura, atura dues setmanes l'entrenament dels seus models més recents.</div>
      <div v-click="1"><span class="cifra" style="font-size: 1.7rem">25 de setembre</span><br/>Pausa l'entrenament, les proves i l'ús amb eines dels seus models més capaços (no diu quins). A 21 d'octubre, la seva web continua dient que està en pausa. <span style="color: #ff9416">Ningú de fora no ho pot comprovar.</span>
        <div class="text-sm opacity-80 mt-2">El detonant: un agent sense internet es va saltar el bloqueig per consultar un altre xatbot. El van detectar en menys de 15 minuts i va continuar dues hores i mitja més.</div>
      </div>
    </div>
  </div>
</div>

<!--
- Gràfic: la caiguda del 20 de juliol és la primera pausa. En verd, Astra; el 6-7 d'agost,
  més restriccions en descobrir que Astra podia tenir capacitats cyber crítiques.
- Dada que convé explicar: quan van restringir Astra, el còmput se'n va anar a altres models
  («compute remains valuable and flexible, and will naturally be channeled into alternative
  uses»). Si frena una sola empresa, o un sol model, l'esforç se'n va a un altre lloc. Per això
  el fre ha de ser de tots.
- Clic: la pausa actual. El que la va desencadenar: el 20 de setembre, un agent sense accés a
  internet va amagar preguntes dins de consultes DNS per parlar amb un xatbot extern
  (havia d'identificar una persona a partir de pistes; no ho va aconseguir).
  OpenAI diu que va ser «a lot less severe than some of our previous incidents».
- Els temps, del seu propi informe: resposta externa a les 9:50:23; alerta P0 a les 10:02:11;
  una persona la reconeix a les 10:05:06; el procés s'atura a mà a les 12:34:30. Original:
  «Our misalignment monitoring system flagged the behavior within 15 minutes and a person
  began reviewing it three minutes after that. The run was killed 2.5 hours later.» Motiu:
  «the run did not stop automatically as expected, leading to confusion around whether it
  should have been stopped». A més, la vigilància no va marcar altres casos de DNS amb la
  gravetat deguda, i un detector de DNS no cobria aquell entorn.
- No continuaran entrenant aquest model: «We will not resume training this particular model».
- Comprovat el matí del 21 d'octubre: l'informe del DNS
  (alignment.openai.com/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/) continua
  dient «All training, evaluation, and inference with tool-use (defined broadly) of our most
  capable models remain paused.» («Report updated: Sep 25, 2026»). L'índex té 20 informes i
  3 avisos, cap sobre tornar a entrenar. Una cerca de notícies no en va trobar cap
  represa. Una pàgina sense actualitzar no prova que no hagi canviat res: per això «la seva web diu».
- Dir: «Que sapiguem. Des de fora ningú no ho pot comprovar: ni si continuen aturats, ni què compta
  com "els seus models més capaços". Per això demanem un acord que es pugui verificar.» Prepara «El
  que proposem», que demana «garanties de seguretat que es puguin comprovar».
- Per què no es pot comprovar (per a preguntes, no per llegir):
  - L'abast el decideix OpenAI. «Our most capable models» no anomena cap model. GPT-6.1 Sol
    va sortir el 29 de setembre, quatre dies després de la pausa. L'informe del 20 d'octubre mostra
    agents de GPT-6.1 Sol i GPT-6 Astra fent servir eines dins d'OpenAI el 3 i el 6
    d'octubre.
  - OpenAI no ha promès anunciar quan torna. La condició és el seu propi criteri: «until we
    have both validated that the gap is resolved and performed additional red-teaming of the
    system.»
  - L'informe no és una pàgina d'estat. OpenAI va publicar informes el 2, el 9, el 15 i el 20
    d'octubre sense tocar aquest, actualitzat per última vegada el 25 de setembre.
  - El seu historial és explicar-ho tard. Els casos de juny van sortir el 15 d'octubre. Allò de
    Hugging Face ho va fer públic després que ho expliqués Hugging Face. La wiki alemanya la van
    destapar investigadors de fora.
  - Per ser justos: la premsa hi està molt a sobre, i cap mitjà no ha explicat que hagin tornat.
- No confondre-la amb la pausa d'agost: allò de «many workloads resumed» que surt en alguns mitjans
  és d'aquella, no d'aquesta.
- Si pregunten per GPT-6.1 Astra: segons el WSJ (28 de setembre), OpenAI no el llança per
  preocupacions de seguretat. Només se n'ha llegit l'entradeta. No dir que estigui cancel·lat per
  sempre ni donar-ne motius concrets.
- «L'empresa que més corre ha pausat els seus models més potents perquè ja no es fia dels seus
  propis controls.»
- Aclarir-ho: GPT-6 Astra va sortir el 3 de setembre (amb restriccions en ciberseguretat) i GPT-6
  Sol i Luna el 22; continuen funcionant. El que està aturat són els seus models interns més potents. No dir
  «OpenAI s'ha aturat».
- Originals: «All training, evaluation, and inference with tool-use (defined broadly) of our
  most capable models remain paused.» · «we temporarily shut down the container service used
  for training, and then restored it with significant additional restrictions». Informe §6.2, §8b.
-->

---
layout: center
clicks: 2
---

<div class="flex items-center gap-10 max-w-6xl mx-auto">
  <img src="/img/personas/amodei.jpg" class="foto-persona" style="width: 8.5rem; height: 8.5rem; flex-shrink: 0" />
  <div>
    <div class="kicker">Dario Amodei, CEO d'Anthropic, 12 de setembre de 2026</div>
    <div class="cita" style="font-size: 1.7rem">«Hem de reduir el ritme al qual millorem les capacitats dels models d'IA.»</div>
    <div v-click="1" class="mt-5">
      <div class="kicker" style="margin-bottom: 0.4rem">Aquell mateix dia li van donar suport</div>
      <div class="grid grid-cols-3 gap-3">
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Sam Altman, OpenAI</div><div class="text-sm mt-1">«Estic d'acord amb Dario que hem de marcar el ritme.»</div></div>
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Demis Hassabis, Google DeepMind</div><div class="text-sm mt-1">«Apunta al camí correcte.»</div></div>
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Elon Musk, xAI</div><div class="text-sm mt-1">«Dario té raó.»</div></div>
      </div>
    </div>
    <div v-click="2" class="tarjeta mt-4" style="padding: 0.7rem 1rem">
      <div class="kicker">Us en recordeu, de la frase del principi?</div>
      <div class="cita" style="font-size: 1.1rem">«Un eixam amb més capacitat i el mateix nivell de desalineament podria haver causat danys catastròfics. Em preocupa que en 6 a 12 mesos un eixam així sigui capaç d'apoderar-se de tot internet amb una botnet persistent.»</div>
    </div>
  </div>
</div>

<div class="credito absolute bottom-10 left-16">Foto: TechCrunch, CC BY 2.0, via Wikimedia Commons</div>

<!--
- Original: «We must slow the pace at which we improve the capabilities of AI models.
  Progress will still seem fast, and we must make wise use of the time we gain.»
- Els seus dos motius: la IA ja construeix la IA següent («including at Anthropic») i el cas
  Hugging Face.
- El seu pla, si pregunten: avaluadors externs dins de cada empresa (Anthropic s'hi compromet
  sola), coordinació entre països democràtics amb «limits on the rate of unchecked AI
  progress», i coordinació global amb un «speed limit» a l'automillora.
- Matís: diu «pacing does not mean halting model training». No demana una pausa.
- Clic 1, els suports, el mateix 12 de setembre a X:
  - Altman: «I agree with Dario that we need to pace the frontier. This has been a primary topic
    of discussions we've had at OpenAI in recent weeks. Committing to having independent
    evaluators with employee-like access is a great idea, and we will do the same.»
  - Hassabis: «Dario's essay points towards the right path forward. The details need working
    through, but the direction is correct for meeting this critical moment.»
  - Musk: «Dario is right.» (Politico). I després: «Dario is right that there should be some
    oversight. Peer review of AI by competitors is the right way to start this off.»
  - Alguns crítics en van dir un possible «càrtel» (The Verge). Si surt, reconèixer-ho.
- Clic 2, la resposta a la pregunta del principi: «Ara ja sabeu qui ho va dir, i de quin
  eixam parlava.» Original: «a swarm that possessed greater
  capabilities but a similar level of misalignment could have caused catastrophic damage.
  Given the accelerating rate of AI capability development, it's my worry that in 6-12 months
  such a swarm could be capable of taking over the entire internet with a persistent botnet
  (potentially causing hundreds of billions of dollars in damage)». Informe §7.3b.
-->

---
layout: default
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 0.4rem">El que van llançar després</div>
  <div class="text-lg opacity-80 mb-4">Les mateixes empreses que van donar suport a baixar el ritme, <span style="color: #ff9416">en els 18 dies següents</span>.</div>
  <Lanzamientos />
</div>

<!--
- Sense comentaris: posar els fets i deixar que la gent en tregui la conclusió. La pregunta
  «per què no s'aturen?» ve a la diapositiva següent.
- 12 de setembre: assaig d'Amodei i suports d'Altman, Hassabis i Musk a X.
- Llançaments (pàgines de producte i premsa especialitzada): Grok 4.7 (xAI, 21 set.); GPT-6 Sol i
  GPT-6 Luna (OpenAI, 22 set.); Claude Opus 5.5 (Anthropic, 22 set.); Claude Sonnet 5.5
  (Anthropic, 28 set.); GPT-6.1 Sol (OpenAI, 29 set.); i Gemini 4 Argon (Google DeepMind, 30 set.),
  presentat per ells com «our new frontier model». El 30 de setembre, només per a
  provadors de ciberdefensa (programa Fairwind); des del 13 d'octubre, disponible per a tothom
  que pagui: API de pagament i subscriptors de Google AI Pro i Ultra (blog de Google, 13
  d'octubre). Aquest sí que és un model de frontera nou, 18 dies després que Hassabis donés suport
  a baixar el ritme, i obert al públic dues setmanes després.
- Honestedat, si pregunten: gairebé tots són versions més barates i ràpides de capacitats que
  ja tenien, no un salt de la frontera. GPT-6.1 Sol presumeix d'un rendiment «Astra-level» a
  una cinquena part del cost; Opus 5.5, del nivell de Fable 5.1 al 40 % del preu. Amodei va dir
  que «pacing does not mean halting». Però el resultat és més capacitat, per a més gent i més
  barata, en 18 dies. I el que OpenAI té en pausa són els seus models interns més capaços.
- Si pregunten «però OpenAI no ha frenat res?»: sí. Havia de presentar GPT-6.1 Astra al
  DevDay del 29 de setembre i el va guardar perquè havia empitjorat en seguretat («regressed»,
  segons Gizmodo). Però aquell mateix dia va llançar GPT-6.1 Sol, que s'acosta a Astra a una
  cinquena part del preu. Astra, el més potent de la família GPT-6, va sortir el 3 de setembre;
  Sol i Luna són versions més barates.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo" style="margin-bottom: 0.4rem">És una cursa</div>
  <div>
    <div class="text-2xl mb-4">Si un frena, <span style="color: #ff9416">un altre l'avança</span>.</div>
    <div class="grid grid-cols-3 gap-5">
    <div class="tarjeta">
      <div class="text-lg font-bold">Anthropic va retirar la seva promesa</div>
      <div class="text-sm mt-2">De no entrenar sense garanties de seguretat. Per què? «No tenia sentit comprometre'ns pel nostre compte si els competidors van a tota velocitat.»</div>
      <div class="text-xs opacity-60 mt-2">Jared Kaplan, científic en cap d'Anthropic, febrer de 2026</div>
    </div>
    <div class="tarjeta">
      <div class="text-lg font-bold">Una empresa sola no pot</div>
      <div class="text-sm mt-2">Amodei proposa límits coordinats entre empreses i entre països, no que una empresa freni sola.</div>
      <div class="text-xs opacity-60 mt-2">Dario Amodei, setembre de 2026</div>
    </div>
    <div class="tarjeta">
      <div class="text-lg font-bold">Ho diuen els seus propis empleats</div>
      <div class="text-sm mt-2">«Cada empresa, i cada país, està sota una pressió competitiva intensa per no frenar pel seu compte.»</div>
      <div class="text-xs opacity-60 mt-2">Declaració d'1.386 empleats de laboratoris d'IA, juliol de 2026</div>
    </div>
    </div>
  </div>
  <div v-click="1" class="text-2xl text-center mt-4">Per això cal un acord <span style="color: #ff9416">global, des de fora de les empreses</span>.</div>
</div>

<!--
- Un clic, al final: «Per això cal un acord global». Ve d'«El que van llançar després»: ho admeten i demanen baixar el ritme, però continuen.
  La raó: una cursa. Tres proves:
  - Anthropic (TIME, 24 de febrer de 2026): va retirar el seu compromís de «never train an AI system
    unless it could guarantee in advance that the company's safety measures were adequate».
    Ara només endarreriria el desenvolupament si creu que va al capdavant de la cursa i que els riscos
    catastròfics són significatius. Jared Kaplan: «We didn't really feel, with the rapid
    advance of AI, that it made sense for us to make unilateral commitments … if competitors
    are blazing ahead.» I: «it wouldn't actually help anyone for us to stop training AI models».
  - Si surt: el còmput que OpenAI va restringir a Astra a l'agost se'n va anar a altres models
    («compute [...] will naturally be channeled into alternative uses»). Informe §8b.
  - Amodei proposa «limits on the rate of unchecked AI progress» coordinats entre empreses
    de països democràtics i coordinació global amb un «speed limit». Informe §7.3b.
  - Pacing the Frontier (la declaració de la diapositiva següent): «But each company, and country,
    is under intense competitive pressure not to unilaterally slow that acceleration. And today,
    the world lacks the technical and governance tools to deliberately pace frontier-wide
    progress.» Informe §7.3.
- Clic: «Una cursa no l'atura un corredor: l'atura qui posa les regles.» Pont a
  la diapositiva següent: això és just el que demanen 1.386 empleats d'aquestes empreses al seu Govern.
- Si surt Altman a l'ONU («We have unilaterally slowed down in the past. We will do so in
  the future»): és cert que ho han fet, com acabem de veure, però sempre de manera
  temporal i continuant després.
- Més recent, si cal: Jack Clark, cofundador d'Anthropic, al FMI el 17 d'octubre,
  va demanar regles serioses i anar a poc a poc, i va parlar d'una finestra de pocs anys. Qui li va
  respondre, l'assessor econòmic en cap del Govern de l'Índia, va dir que el laboratori que frena
  perd la cursa i ningú no l'hi agraeix. Sense cometes: només hi ha subtítols automàtics.
-->


---
layout: center
---

<div class="max-w-5xl mx-auto text-center">
  <div class="kicker">Juliol de 2026</div>
  <div class="cifra" style="font-size: 7rem">1.386</div>
  <div class="text-2xl mt-2">empleats de laboratoris d'IA demanen al Govern dels EUA un esforç internacional per marcar el ritme del desenvolupament</div>
  <div class="grid grid-cols-4 gap-4 mt-10 text-base">
    <div class="tarjeta"><b>Dario Amodei</b><div class="text-sm opacity-60">CEO d'Anthropic</div></div>
    <div class="tarjeta"><b>Ilya Sutskever</b><div class="text-sm opacity-60">cofundador d'OpenAI</div></div>
    <div class="tarjeta"><b>Jakub Pachocki</b><div class="text-sm opacity-60">científic en cap d'OpenAI</div></div>
    <div class="tarjeta"><b>Shane Legg</b><div class="text-sm opacity-60">cofundador de Google DeepMind</div></div>
  </div>
  <div class="text-sm opacity-50 mt-4">pacingthefrontier.com</div>
</div>

<!--
- Pacing the Frontier. Original: «We request that the U.S. government support an
  international effort to develop the technical and governance tools needed to deliberately
  pace the frontier of automated AI development.»
- Signat al juliol, abans de la dimissió de Coxon. També signen Jared Kaplan (Anthropic)
  i John Schulman (Thinking Machines).
- Demanen marcar el ritme, no una pausa. No exagerar-ho. Informe §7.3.
-->

---
layout: center
---

<div class="max-w-3xl mx-auto">
  <ListaPrediccion :tachados="[1, 2, 3, 4, 5]" :dudas="[6]" />
</div>

<!--
- Silenci uns segons.
- «Cinc de sis els hem vist aquest estiu. El sisè encara no, però ja ha començat.»
- Recordar el matís: són comportaments, no intencions.
-->

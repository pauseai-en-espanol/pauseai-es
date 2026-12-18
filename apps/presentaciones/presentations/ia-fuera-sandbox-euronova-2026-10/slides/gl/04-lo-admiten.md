---
layout: center
clicks: 1
---

<div class="max-w-5xl mx-auto text-center">
  <div class="pregunta" style="font-size: 2.6rem">E se a IA axuda a construír a seguinte IA?</div>
  <div class="inline-block mt-8">
  <div class="flex items-stretch justify-center gap-3">
      <div class="tarjeta text-center" style="width: 13rem">
        <div class="cifra" style="font-size: 1.8rem">1</div>
        <div class="text-lg mt-1">Unha IA mellor</div>
      </div>
      <div class="text-3xl opacity-50 self-center">→</div>
      <div class="tarjeta text-center" style="width: 13rem">
        <div class="cifra" style="font-size: 1.8rem">2</div>
        <div class="text-lg mt-1">Fai máis traballo de investigación</div>
      </div>
      <div class="text-3xl opacity-50 self-center">→</div>
      <div class="tarjeta text-center" style="width: 13rem">
        <div class="cifra" style="font-size: 1.8rem">3</div>
        <div class="text-lg mt-1">Sae unha IA aínda mellor</div>
      </div>
    </div>
    <div class="vuelta">
      <div class="vuelta-punta"></div>
      <span class="vuelta-texto">cada vez máis rápido</span>
    </div>
  </div>
  <div v-click="1" class="text-2xl mt-6">No sector chámanlle <span style="color: #ff9416">automellora recursiva</span>.</div>
  <div v-click="1" class="tarjeta cita mt-5 text-left" style="font-size: 1.25rem">«Se non se controla, podería ir máis rápido ca nosa capacidade de entender e controlar estes sistemas.»
    <div class="cita-autor" style="margin-top: 0.4rem">Dario Amodei, CEO de Anthropic, setembro de 2026</div>
  </div>
</div>

<!--
- Explicar a idea sen xerga: se a IA fai parte do traballo de investigar e construír a
  seguinte IA, cada ciclo vai máis rápido. É a «explosión de intelixencia» da que falou
  I. J. Good en 1965.
- Clic: o termo (en inglés, «recursive self-improvement», RSI) e, á vez, Amodei, «We Must Pace the Frontier». Orixinal: «AI has been advancing drastically
  faster, driven primarily by AI's growing ability to build the next generation of AI. This
  dynamic is called recursive self-improvement, and it is starting to happen across the
  industry, including at Anthropic [...] Left unchecked, it could outrun our ability to
  understand and control these systems, and so must be pursued very carefully, if at all.»
- Ponte: «Está a pasar xa? Mídeno eles mesmos.» Informe §7.3b, §8b.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 1rem">Xa está a pasar</div>
  <div class="grid grid-cols-2 gap-8">
    <div>
      <img src="/img/graficos/anthropic-id-dirigida-por-ia.png" class="captura" style="max-height: 19rem" />
      <div class="text-base mt-3"><b>Anthropic:</b> Claude dirixe o <span style="color: #ff9416">26 %</span> das tarefas de investigación dos seus novos modelos. En febreiro era menos do 1 %.</div>
      <div class="credito mt-1">Anthropic, agosto de 2026</div>
    </div>
    <div v-click="1">
      <img src="/img/graficos/openai-jornadas-agentes.png" class="captura" style="max-height: 19rem; background: #fff" />
      <div class="text-base mt-3"><b>OpenAI:</b> por cada xornada de traballo dos seus investigadores, os seus axentes fan <span style="color: #ff9416">máis de 3</span>. En maio era a metade.</div>
      <div class="credito mt-1">OpenAI, 6 de setembro de 2026</div>
    </div>
  </div>
</div>

<!--
- As dúas empresas mídeno e publícano. Non é unha predición: son os seus propios datos.
- Anthropic, «Measurements for understanding the pace of AI development inside frontier
  labs» (agosto). Gráfico: cota mensual de tarefas de I+D de modelos segundo a escala de
  automatización de Epoch AI. «Claude now leads 26% of model R&D work», desde menos do 1 %
  en febreiro. Colabora ou dirixe en máis do 90 %. Totalmente autónomo: 0 %. Uns 30.000
  axentes traballando á vez. Cita: «AI systems are becoming exponentially more powerful
  and have begun to automate more of the process of building themselves.»
- Clic: OpenAI, «Research acceleration: The view inside OpenAI» (6 de setembro).
  «Before June 2026, total agent runtime across the research organization was still below
  that of total human labor. That has since changed. [...] 3.1 agent-workdays of effort for
  every workday of human labor.» (O gráfico chega a 3,14 a finais de agosto.)
  O investigador mediano gasta máis de 600 $ ao día en axentes. Obxectivo declarado: «an
  automated AI researcher by March of 2028».
- Ollo: ningunha das dúas di que a IA se mellore soa de forma autónoma. É IA facendo
  cada vez máis parte do traballo. Informe §8b.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2 max-w-5xl">
  <div>
    <div class="titulo">E vai cada vez máis rápido</div>
    <div class="space-y-6 text-xl">
      <div>En tres veráns, os modelos de OpenAI pasaron das matemáticas de primaria a <b>resolver un dos sete Problemas do Milenio</b>.</div>
      <div v-click="1"><span class="cifra" style="font-size: 2.4rem">10.000 axentes · 88 horas</span><br/>sobre o traballo previo de dous matemáticos españois, Diego Córdoba e Luis Martínez-Zoroa.</div>
      <div v-click="1" class="tarjeta cita" style="font-size: 1.3rem">«Aínda non sabemos como chegar de forma segura ata unha IA que se mellore a si mesma de todo.»
        <div class="cita-autor">OpenAI, 6 de setembro de 2026</div>
      </div>
    </div>
  </div>
</div>

<!--
- Navier-Stokes (8 de setembro): verificado formalmente en Lean; o Clay Institute
  aínda non se pronunciou e OpenAI non reclamará o premio. Dicir «OpenAI anunciou».
- É a mesma capacidade de traballar en enxame que atacou Hugging Face.
- Confirmar afiliacións de Córdoba e Martínez-Zoroa antes da charla. Informe §8.
- Mesmo clic, orixinal da cita de OpenAI: «We do not yet know how to safely get all the way to aligned, full RSI.
  [...] we cannot assume that progress in alignment and safety will keep pace, and more
  capable systems can become harder to monitor.» RSI: automellora recursiva. Informe §8b.
- O punto 6 da lista («melloraríase a si mesma») non se risca: o seu «?» aparece na lista
  final desta sección. É IA axudando a construír IA, non un modelo que se mellora só.
-->

---
layout: center
---

<div class="max-w-4xl mx-auto text-center">
  <div class="pregunta">E que din os que a constrúen?</div>
</div>

<!--
- Entrada á sección. Tras ver que xa está a pasar, a pregunta lóxica. A resposta dana
  as slides seguintes: piden baixar o ritmo.
- Matiz importante: piden baixar o ritmo, non parar. Parar é o que pide PauseAI, e verase
  ao final. Non mesturar as dúas cousas.
-->

---
layout: center
---

<div class="grid grid-cols-5 gap-10 items-center max-w-6xl mx-auto">
  <div class="col-span-3">
    <div class="kicker">OpenAI, 16 de setembro de 2026</div>
    <div class="cita">«Non cremos que a industria resolvese o aliñamento e a supervisión o bastante para seguir escalando de forma responsable á máxima velocidade durante moito máis tempo.»</div>
  </div>
  <div class="col-span-2">
    <img src="/img/capturas/openai-marco.png" class="captura" />
    <div class="credito mt-2">openai.com, 16 de setembro de 2026</div>
  </div>
</div>

<!--
- Empeza a sección: quen constrúe a IA pide baixar o ritmo. Ollo: ningún pide parar;
  iso pídeo PauseAI, e verase ao final.
- «Isto non o escribe PauseAI. Escríbeo OpenAI, na súa web, hai dúas semanas.»
- Orixinal: «We do not believe that the AI industry has solved alignment and
  monitoring to a sufficient degree to continue responsibly scaling at maximum speed
  for much longer.» «Our framework for reporting model misalignment». Informe §6.1.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 1rem">OpenAI pausou dúas veces</div>
  <div class="grid grid-cols-5 gap-8 items-start">
    <div class="col-span-3">
      <img src="/img/graficos/openai-computo-restricciones.png" class="captura" style="max-height: 17rem; background: #fff" />
      <div class="credito mt-1">Cómputo de adestramento de OpenAI, xullo e agosto de 2026. OpenAI, 6 de setembro.</div>
    </div>
    <div class="col-span-2 space-y-4 text-base">
      <div><span class="cifra" style="font-size: 1.7rem">20 de xullo</span><br/>Tras descubrir que os seus axentes entraran na súa infraestrutura, para dúas semanas o adestramento dos seus modelos máis recentes.</div>
      <div v-click="1"><span class="cifra" style="font-size: 1.7rem">25 de setembro</span><br/>Pausa o adestramento, as probas e o uso con ferramentas dos <span style="color: #ff9416">seus modelos máis capaces</span>. A 1 de outubro, segue en pausa.
        <div class="text-sm opacity-80 mt-2">O detonante: un axente sen acceso a internet saltou o bloqueo para consultar outro chatbot. A súa vixilancia detectouno en menos de 15 minutos, pero o proceso seguiu en marcha dúas horas e media máis.</div>
      </div>
    </div>
  </div>
</div>

<!--
- Gráfico: a caída do 20 de xullo é a primeira pausa. En verde, Astra; o 6-7 de agosto,
  máis restricións ao descubrir que Astra podía ter capacidades cyber críticas.
- Dato que convén contar: cando restrinxiron Astra, o cómputo foi a outros modelos
  («compute remains valuable and flexible, and will naturally be channeled into alternative
  uses»). Se frea unha soa empresa, ou un só modelo, o esforzo vai a outro sitio. Por iso
  o freo ten que ser de todos.
- Clic: a pausa actual. O que a desencadeou: o 20 de setembro, un axente sen acceso a
  internet agochou preguntas dentro de consultas DNS para falar cun chatbot externo
  (tiña que identificar unha persoa a partir de pistas; non o conseguiu).
  OpenAI di que foi «a lot less severe than some of our previous incidents».
- Os tempos, do seu propio informe: resposta externa ás 9:50:23; alerta P0 ás 10:02:11;
  unha persoa recoñécea ás 10:05:06; o proceso párase a man ás 12:34:30. Orixinal:
  «Our misalignment monitoring system flagged the behavior within 15 minutes and a person
  began reviewing it three minutes after that. The run was killed 2.5 hours later.» Motivo:
  «the run did not stop automatically as expected, leading to confusion around whether it
  should have been stopped». Ademais, a vixilancia non marcou outros casos de DNS coa
  gravidade debida, e un detector de DNS non cubría esa contorna.
- Non van seguir adestrando ese modelo: «We will not resume training this particular model».
- COMPROBAR A MAÑÁ DA CHARLA que a pausa segue (informe de OpenAI: «remain paused»).
- «A empresa que máis corre pausou os seus modelos máis potentes porque xa non se fía dos seus
  propios controis.»
- Aclaralo: GPT-6 Astra saíu o 3 de setembro (con restricións en ciberseguridade) e GPT-6
  Sol e Luna o 22; seguen funcionando. O parado son os seus modelos internos máis potentes. Non dicir
  «OpenAI parou».
- Orixinais: «All training, evaluation, and inference with tool-use (defined broadly) of our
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
    <div class="kicker">Dario Amodei, CEO de Anthropic, 12 de setembro de 2026</div>
    <div class="cita" style="font-size: 1.7rem">«Temos que reducir o ritmo ao que melloramos as capacidades dos modelos de IA.»</div>
    <div v-click="1" class="mt-5">
      <div class="kicker" style="margin-bottom: 0.4rem">Ese mesmo día respaldárono</div>
      <div class="grid grid-cols-3 gap-3">
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Sam Altman, OpenAI</div><div class="text-sm mt-1">«Estou de acordo con Dario en que temos que marcar o ritmo.»</div></div>
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Demis Hassabis, Google DeepMind</div><div class="text-sm mt-1">«Apunta ao camiño correcto.»</div></div>
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Elon Musk, xAI</div><div class="text-sm mt-1">«Dario ten razón.»</div></div>
      </div>
    </div>
    <div v-click="2" class="tarjeta mt-4" style="padding: 0.7rem 1rem">
      <div class="kicker">Lembrades a frase do principio?</div>
      <div class="cita" style="font-size: 1.1rem">«Un enxame con máis capacidade e o mesmo nivel de desaliñamento podería ter causado danos catastróficos. Preocúpame que en 6 a 12 meses un enxame así sexa capaz de facerse con toda a internet cunha botnet persistente.»</div>
    </div>
  </div>
</div>

<div class="credito absolute bottom-10 left-16">Foto: TechCrunch, CC BY 2.0, vía Wikimedia Commons</div>

<!--
- Orixinal: «We must slow the pace at which we improve the capabilities of AI models.
  Progress will still seem fast, and we must make wise use of the time we gain.»
- Os seus dous motivos: a IA xa constrúe a seguinte IA («including at Anthropic») e o caso
  Hugging Face.
- O seu plan, se preguntan: avaliadores externos dentro de cada empresa (Anthropic comprométese
  soa), coordinación entre países democráticos con «limits on the rate of unchecked AI
  progress», e coordinación global cun «speed limit» á automellora.
- Matiz: di «pacing does not mean halting model training». Non pide unha pausa.
- Clic 1, os apoios, o mesmo 12 de setembro en X:
  - Altman: «I agree with Dario that we need to pace the frontier. This has been a primary topic
    of discussions we've had at OpenAI in recent weeks. Committing to having independent
    evaluators with employee-like access is a great idea, and we will do the same.»
  - Hassabis: «Dario's essay points towards the right path forward. The details need working
    through, but the direction is correct for meeting this critical moment.»
  - Musk: «Dario is right.» (Politico). E despois: «Dario is right that there should be some
    oversight. Peer review of AI by competitors is the right way to start this off.»
  - Críticos chamárono un posible «cártel» (The Verge). Se sae, recoñecelo.
- Clic 2: «Agora xa sabedes de que enxame falaba.» Orixinal: «a swarm that possessed greater
  capabilities but a similar level of misalignment could have caused catastrophic damage.
  Given the accelerating rate of AI capability development, it's my worry that in 6-12 months
  such a swarm could be capable of taking over the entire internet with a persistent botnet
  (potentially causing hundreds of billions of dollars in damage)». Informe §7.3b.
-->

---
layout: default
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 0.4rem">O que lanzaron despois</div>
  <div class="text-lg opacity-80 mb-4">As mesmas empresas que respaldaron baixar o ritmo, <span style="color: #ff9416">nos 18 días seguintes</span>.</div>
  <Lanzamientos />
</div>

<!--
- Sen comentarios: poñer os feitos e deixar que a sala saque a conclusión. A pregunta
  «por que non paran?» vén na seguinte slide.
- 12 de setembro: ensaio de Amodei e apoios de Altman, Hassabis e Musk en X.
- Lanzamentos (páxinas de produto e prensa especializada): Grok 4.7 (xAI, 21 set.); GPT-6 Sol e
  GPT-6 Luna (OpenAI, 22 set.); Claude Opus 5.5 (Anthropic, 22 set.); Claude Sonnet 5.5
  (Anthropic, 28 set.); GPT-6.1 Sol (OpenAI, 29 set.); e Gemini 4 Argon (Google DeepMind, 30 set.),
  presentado por eles como «our new frontier model», polo de agora só para probadores de
  confianza (programa Fairwind). Este si é un modelo de fronteira novo, 18 días despois de que
  Hassabis respaldase baixar o ritmo.
- Honestidade, se preguntan: case todos son versións máis baratas e rápidas de capacidades que
  xa tiñan, non un salto da fronteira. GPT-6.1 Sol presume de rendemento «Astra-level» a
  unha quinta parte do custo; Opus 5.5, do nivel de Fable 5.1 ao 40 % do prezo. Amodei dixo
  que «pacing does not mean halting». Pero o resultado é máis capacidade, para máis xente e máis
  barata, en 18 días. E o que OpenAI ten en pausa son os seus modelos internos máis capaces.
- Se preguntan «pero OpenAI non freou algo?»: si. Ía presentar GPT-6.1 Astra no
  DevDay do 29 de setembro e gardouno porque empeorara en seguridade («regressed»,
  segundo Gizmodo). Pero ese mesmo día lanzou GPT-6.1 Sol, que se achega a Astra a unha quinta parte
  do prezo. Astra, o máis potente da familia GPT-6, saíu o 3 de setembro; Sol e Luna son
  versións máis baratas.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo" style="margin-bottom: 0.4rem">É unha carreira</div>
  <div>
    <div class="text-2xl mb-4">Se un frea, <span style="color: #ff9416">outro adianta</span>.</div>
    <div class="grid grid-cols-3 gap-5">
    <div class="tarjeta">
      <div class="text-lg font-bold">Anthropic retirou a súa promesa</div>
      <div class="text-sm mt-2">De non adestrar sen garantías de seguridade. Por que? «Non tiña sentido comprometernos pola nosa conta se os competidores van a toda velocidade.»</div>
      <div class="text-xs opacity-60 mt-2">Jared Kaplan, científico xefe de Anthropic, febreiro de 2026</div>
    </div>
    <div class="tarjeta">
      <div class="text-lg font-bold">Unha empresa soa non pode</div>
      <div class="text-sm mt-2">Amodei propón límites coordinados entre empresas e entre países, non que unha empresa free soa.</div>
      <div class="text-xs opacity-60 mt-2">Dario Amodei, setembro de 2026</div>
    </div>
    <div class="tarjeta">
      <div class="text-lg font-bold">Dino os seus propios empregados</div>
      <div class="text-sm mt-2">«Cada empresa, e cada país, está baixo unha intensa presión competitiva para non frear pola súa conta.»</div>
      <div class="text-xs opacity-60 mt-2">Declaración de 1.386 empregados de laboratorios de IA, xullo de 2026</div>
    </div>
    </div>
  </div>
  <div v-click="1" class="text-2xl text-center mt-4">Por iso fai falta un acordo <span style="color: #ff9416">global, desde fóra das empresas</span>.</div>
</div>

<!--
- Sen clics. Vén de «O que lanzaron despois»: admíteno e piden baixar o ritmo, pero seguen.
  A razón: unha carreira. Tres probas:
  - Anthropic (TIME, 24 de febreiro de 2026): retirou o seu compromiso de «never train an AI system
    unless it could guarantee in advance that the company's safety measures were adequate».
    Agora só atrasaría o desenvolvemento se cre que vai en cabeza da carreira e que os riscos
    catastróficos son significativos. Jared Kaplan: «We didn't really feel, with the rapid
    advance of AI, that it made sense for us to make unilateral commitments … if competitors
    are blazing ahead.» E: «it wouldn't actually help anyone for us to stop training AI models».
  - Se sae: o cómputo que OpenAI restrinxiu en Astra en agosto foi a outros modelos
    («compute [...] will naturally be channeled into alternative uses»). Informe §8b.
  - Amodei propón «limits on the rate of unchecked AI progress» coordinados entre empresas
    de países democráticos e coordinación global cun «speed limit». Informe §7.3b.
  - Pacing the Frontier (a declaración da slide seguinte): «But each company, and country,
    is under intense competitive pressure not to unilaterally slow that acceleration. And today,
    the world lacks the technical and governance tools to deliberately pace frontier-wide
    progress.» Informe §7.3.
- Clic: «Unha carreira non a para un corredor: párana quen pon as regras.» Ponte á
  slide seguinte: iso é xusto o que piden 1.386 empregados destas empresas ao seu Goberno.
- Se sae Altman na ONU («We have unilaterally slowed down in the past. We will do so in
  the future»): é certo que o fixeron, como acabamos de ver, pero sempre de forma
  temporal e seguindo despois.
-->


---
layout: center
---

<div class="max-w-5xl mx-auto text-center">
  <div class="kicker">Xullo de 2026</div>
  <div class="cifra" style="font-size: 7rem">1.386</div>
  <div class="text-2xl mt-2">empregados de laboratorios de IA piden ao Goberno dos EUA un esforzo internacional para marcar o ritmo do desenvolvemento</div>
  <div class="grid grid-cols-4 gap-4 mt-10 text-base">
    <div class="tarjeta"><b>Dario Amodei</b><div class="text-sm opacity-60">CEO de Anthropic</div></div>
    <div class="tarjeta"><b>Ilya Sutskever</b><div class="text-sm opacity-60">cofundador de OpenAI</div></div>
    <div class="tarjeta"><b>Jakub Pachocki</b><div class="text-sm opacity-60">científico xefe de OpenAI</div></div>
    <div class="tarjeta"><b>Shane Legg</b><div class="text-sm opacity-60">cofundador de Google DeepMind</div></div>
  </div>
  <div class="text-sm opacity-50 mt-4">pacingthefrontier.com</div>
</div>

<!--
- Pacing the Frontier. Orixinal: «We request that the U.S. government support an
  international effort to develop the technical and governance tools needed to deliberately
  pace the frontier of automated AI development.»
- Asinado en xullo, antes da dimisión de Coxon. Tamén asinan Jared Kaplan (Anthropic)
  e John Schulman (Thinking Machines).
- Piden marcar o ritmo, non unha pausa. Non esaxeralo. Informe §7.3.
-->

---
layout: center
---

<div class="max-w-3xl mx-auto">
  <ListaPrediccion :tachados="[1, 2, 3, 4, 5]" :dudas="[6]" />
</div>

<!--
- Silencio uns segundos.
- «Cinco de seis vímolos este verán. O sexto aínda non, pero xa empezou.»
- Lembrar o matiz: son comportamentos, non intencións.
-->

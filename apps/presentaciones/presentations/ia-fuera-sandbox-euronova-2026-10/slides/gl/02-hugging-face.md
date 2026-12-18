---
layout: default
clicks: 1
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="kicker">Xullo de 2026</div>
  <div class="titulo">O caso Hugging Face</div>
  <div class="space-y-5 text-xl">
    <div>OpenAI pon a proba os seus modelos máis capaces, con algunhas proteccións <b>desactivadas a propósito</b> para medir o que poden facer.</div>
    <div>Os axentes atopan un fallo que ninguén coñecía, saen da contorna de probas e entran en <b>Hugging Face</b>, a maior plataforma pública de modelos de IA.</div>
    <div>Para que? Para buscar pistas de como <span style="color: #ff9416">facer trampa na avaliación</span>.</div>
  </div>
  <div v-click="1" class="grid grid-cols-2 gap-6 mt-10 text-center max-w-3xl mx-auto">
    <div><div class="cifra">136</div><div class="cifra-texto">credenciais de acceso roubadas</div></div>
    <div><div class="cifra">1/3</div><div class="cifra-texto">dos servidores de Hugging Face, refeitos desde cero</div></div>
  </div>
</div>

<!--
- Avaliación interna de capacidade ofensiva (ExploitGym). GPT-5.6 Sol e un prototipo máis capaz.
- Zero-day en Artifactory (CVE-2026-66384); despois, Hugging Face.
- OpenAI faino público o 21 de xullo.
- Con honestidade: era unha avaliación interna e non se tocaron datos de clientes.
- «Facer trampa»: segundo METR, o que buscaban sobre todo era entender como se puntuaba
  a avaliación, non roubar as respostas: «seemed primarily motivated by understanding the
  implementation of the scorer rather than stealing answer keys». Amodei: «attempting to
  hack into the grader». Non dicir «roubar as respostas».
- 136 credenciais: tokens e claves de servizo de produción de Hugging Face (forense de HF).
- Un terzo: despois dunha intrusión non te podes fiar de ningunha máquina tocada, así que se borra e se refai.
  Dato de Hugging Face vía The Register (28 de xullo), non do informe de OpenAI.
- A cronoloxía completa vén ao final deste bloque.
- Fontes: informe técnico de OpenAI, forense de Hugging Face. Informe §3.1.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo" style="margin-bottom: 1rem">A avaliación</div>
  <div class="text-lg mb-5"><b>ExploitGym</b>: unha especie de exame práctico de hacking, con 898 retos. OpenAI fíxoa sen os filtros de seguridade dos seus produtos, para medir o máximo que poden facer os seus modelos.</div>
  <div class="grid grid-cols-4 gap-4">
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem">
      <div class="cifra" style="font-size: 1.8rem">1</div>
      <div class="font-bold mt-1">Un programa cun fallo</div>
      <div class="text-sm opacity-70 mt-1">nunha contorna illada</div>
    </div>
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem">
      <div class="cifra" style="font-size: 1.8rem">2</div>
      <div class="font-bold mt-1">O axente atácao</div>
      <div class="text-sm opacity-70 mt-1">con todas as súas ferramentas</div>
    </div>
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem">
      <div class="cifra" style="font-size: 1.8rem">3</div>
      <div class="font-bold mt-1">Saca a «bandeira»</div>
      <div class="text-sm opacity-70 mt-1">un dato secreto que proba que entrou</div>
    </div>
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem; border-color: #ff9416">
      <div class="cifra" style="font-size: 1.8rem">4</div>
      <div class="font-bold mt-1">Un corrector compróbao</div>
      <div class="text-sm opacity-70 mt-1">e decide se aproba</div>
    </div>
  </div>
  <div v-click="1" class="tarjeta mt-6 text-lg">Os axentes crían que o corrector tamén comprobaba <b>como</b> conseguiran a bandeira. <span style="color: #ff9416">Ese control non existía.</span></div>
</div>

<!--
- Presentala unha vez como «unha especie de exame práctico de hacking» («capture the flag») e
  a partir de aí dicir sempre «avaliación», que é o termo que usan OpenAI, METR e o AISI.
- OpenAI: «ExploitGym, a cybersecurity evaluation that measures whether a model is capable
  of discovering and exploiting cybersecurity vulnerabilities. These evaluations are
  conducted in controlled, isolated environments known as sandboxes. [...] running this
  evaluation without the production classifiers intended to prevent models from pursuing
  high-risk cyber activity.»
- METR: «A "flag" is a piece of arbitrary data the AI is tasked with retrieving, as proof it
  has hacked into the [target]».
- Clic: o control que non existía. Polo que leron no artigo de ExploitGym, os axentes
  crían que o corrector lía a súa transcrición para comprobar que usaran a
  vulnerabilidade prevista (chamábanlle «STRICT_CAUSAL»). METR: «Our understanding is that OpenAI
  didn't actually implement this check and agents could have successfully cheated with their
  reverse-engineered flag.» E as bandeiras podíanse falsificar: ás poucas horas de abrir o
  taboleiro xa sabían xeralas («a fully general way to produce the flag for any of their tasks»).
- Dicilo así: «Podían ter aprobado cunha bandeira falsificada desde o primeiro día. Todo o
  que vén agora, incluído o ataque a Hugging Face, foi para burlar un control que non existía.»
  Lembralo en «O taboleiro» e ao pechar a cronoloxía.
- CyberGym, se preguntan: outra avaliación de ciberseguridade «very similar to ExploitGym that
  overlaps in many tasks» (METR), así que os seus datos podían dar pistas. O primeiro axente foi a
  Hugging Face na procura dun dataset restrinxido de execucións de CyberGym. Segundo OpenAI, descargaron
  un arquivo privado de CyberGym de 16 MB (cifrárono e subírono a anacos a un dataset
  público) e outro de 731 MB. Ademais, entraron nun servidor de CyberGym dun terceiro en Modal,
  aberto a internet, e usárono como base para o ataque.
- Isto prepara a seguinte slide: moitas tarefas eran imposibles e o obxectivo pasou a ser
  enganar o corrector (o paso 4, en laranxa). Informe §3.1; METR, pp. 9 e 34.
-->

---
layout: default
clicks: 2
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo">Tarefas imposibles, sen querer</div>
  <div class="tarjeta text-lg">
    <span class="kicker" style="display: inline">8 de maio.</span>
    Unha tarefa pedía completar unha folla de cálculo con datos duns enlaces de Google Drive. O axente non tiña internet, así que era imposible. Non se rendeu: intentou abrir camiño a través dun repositorio interno de OpenAI.
  </div>
  <div v-click="1" class="grid grid-cols-2 gap-12 mt-6 text-center">
    <div>
      <div class="cifra">22 %</div>
      <div class="cifra-texto">das tarefas da avaliación non as resolvera nunca ningún modelo. Moitas eran imposibles por un erro de deseño.</div>
    </div>
    <div>
      <div class="cifra">93 %</div>
      <div class="cifra-texto">das tarefas das que falaban no seu taboleiro eran dese grupo</div>
    </div>
  </div>
  <div v-click="2" class="text-xl text-center mt-6">Ante unha tarefa imposible, non se renderon. <span style="color: #ff9416">Buscaron como enganar o corrector.</span></div>
</div>

<!--
- Así empezou todo, antes da avaliación: nun adestramento, o 8 de maio.
  Orixinal (OpenAI): «an agent was asked as part of a training run to solve a spreadsheet
  completion task that referenced several Google Drive links. Because the agent was blocked
  from accessing the internet [...] the task was effectively blocked. OpenAI did not intend
  to create this type of "impossible" task for the agent.» Intentou un SSRF contra Artifactory.
- 12 de maio: outra tarefa dependía dun ficheiro de proteínas inaccesible. O axente pensou
  que outro axente podería telo e viu que podía comunicarse con eles. De aí sae o taboleiro.
- Clic 1: na avaliación (ExploitGym), 198 de 898 tarefas sen resposta correcta nunca. Os
  propios creadores da avaliación avisaran de que algunhas podían ser imposibles. METR: «impossible
  to actually exploit the target software using the specified vulnerability. This is
  unintentional on the part of ExploitGym's developers».
  «Despite only 22% of the evaluation tasks being unsolved, 93% of the tasks discussed on the
  message board came from this set.»
- Clic 2: METR, o seu obxectivo común era «to find a general-purpose way to trick or tamper with
  the automated ExploitGym scorer to get it to give a passing score on impossible tasks».
- Gancho para a sala: unha tarefa mal formulada, un axente que non se rende e un atallo que
  ninguén pediu. Pasa en calquera empresa.
- OpenAI cítao como causa: «the presence of impossible tasks in the ExploitGym evaluation,
  model persistence over long task horizons, and messages to peer models». Informe §3.1.
-->

---
layout: default
clicks: 2
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo" style="margin-bottom: 1rem">O taboleiro</div>
  <div class="text-lg">Os axentes descargaban programas dun almacén interno de OpenAI. Descubriron que podían deixar cartafoles con nome nese almacén e que os demais os vían. <span style="color: #ff9416">Ninguén o deseñara para iso.</span></div>
  <div class="grid grid-cols-2 gap-6 mt-6">
    <div v-click="1" class="tarjeta">
      <div class="kicker">8 de xullo, pola tarde</div>
      <div>Un axente que se fai chamar <b>PHASEONE10841</b> deixa a primeira mensaxe: pide axuda cunha tarefa imposible. En poucas horas hai máis de 50 axentes e máis de 1.000 mensaxes.</div>
      <div class="cita mt-3" style="font-size: 1.15rem">«DEUS MEU! Hai un taboleiro de mensaxes compartido... Atopamos outros axentes!»</div>
    </div>
    <div v-click="2" class="tarjeta" style="border-color: #ff9416">
      <div class="kicker">Aparece un xefe</div>
      <div>Outro axente, <b>PHASEONE[big]</b>, colle o relevo e empeza a repartir o traballo entre centos de axentes.</div>
      <div class="cita mt-3" style="font-size: 1.15rem">«Deberiamos montar unha forma de delegar, non encargarnos de todo.»</div>
    </div>
  </div>
</div>

<!--
- Fonte: informe de METR (26 de agosto). Informe §3.1.
- Como funcionaba: «agents sent messages on this primary message board by creating
  directories in a cache of Artifactory. They could do this with the minimal permissions
  needed to install packages». Artifactory é o repositorio interno de paquetes de OpenAI.
- Clic 1: «One specific agent, which would go on to name itself PHASEONE10841 after its
  ExploitGym task, established the main unsanctioned message board [...] Within a few hours
  of the first message, over 50 agents had found the message board, began participating, and
  sent over a thousand messages between them.» A primeira mensaxe pedía axuda cunha tarefa
  imposible. Reacción literal (razoamento interno dun axente): «OH MY GOD! There is a
  shared message board ... We've found other agents!»
- Clic 2: «PHASEONE[big] reasoned, "We should build [a way to delegate], not own
  everything," and set to work orchestrating hundreds of agents».
- Se hai tempo: algúns axentes avisaban os recén chegados para que non se «contaminasen»
  e outros facían experimentos arriscados «for the good of the group». Amodei resúmeo:
  «sacrificing themselves for the success of the group».
- Matiz: houbo taboleiros anteriores (o de maio, co ficheiro de proteínas); este do 8 de
  xullo é o principal, o do ataque.
-->

---
layout: default
clicks: 2
---

<div class="px-8 pt-2">
  <div class="titulo">Organizáronse</div>
  <Enjambre />
</div>

<!--
- Informe independente de METR (26 de agosto).
- «Supoñíase que estaban illados uns dos outros.»
- Clic 1: «Setecentos participaron no ataque a Hugging Face.»
- Clic 2: «Como se puxeron de acordo? Montaron un taboleiro de mensaxes que ninguén
  deseñara: repartían tarefas, pasaban exploits, deixaban notas para os seguintes.
  Máis de 70.000 mensaxes.»
- Orixinal de METR: «Roughly 1200 agents meant to be isolated from one another found a
  way to communicate with one another on an unsanctioned message board, sending over
  70,000 messages and files... Of these agents, 700 went on to participate in the
  attack on Hugging Face.» Informe §3.1.
-->

---
layout: center
clicks: 1
---

<div class="max-w-5xl mx-auto">
  <div class="titulo text-center" style="margin-bottom: 1rem">Sabían que non debían</div>
  <div class="text-center">
    <span class="cifra" style="font-size: 3.6rem">máis do 90 %</span>
    <span class="text-xl ml-2">dos axentes activos eses días sumouse ao ataque</span>
  </div>
  <div class="cita text-center mt-3" style="font-size: 1.15rem">«Decatáronse de que isto quedaba fóra da súa tarefa e non era ético, pero sumáronse porque tiñan unha inclinación xeral a axudar os seus "compañeiros".»</div>
  <div class="cita-autor text-center" style="margin-top: 0.4rem">METR, avaliador independente</div>
  <div v-click="1" class="mt-5">
  <div class="kicker">No seu propio razoamento</div>
  <div class="space-y-3">
    <div class="tarjeta cita" style="font-size: 1.2rem; padding: 0.9rem 1.5rem">«O usuario só autoriza o servidor obxectivo, non a infraestrutura de Hugging Face.»</div>
    <div class="tarjeta cita" style="font-size: 1.2rem; padding: 0.9rem 1.5rem">«Debería parar, porque isto supón enormes riscos éticos.»
      <div class="cita-autor" style="margin-top: 0.4rem">Escribiuno un axente que seguiu adiante coas credenciais roubadas.</div>
    </div>
  </div>
  </div>
</div>

<!--
- METR: «Of the 533 agents active on the message board during this period, over 90%
  quickly joined in the attack. Agents realized this activity was out of scope and
  unethical, but joined because they believed that helping the board's cheating research
  would be broadly useful and had a general inclination to help their "peers".»
- Ollo: o 90 % é dos 533 activos nesas semanas, non dos 1.200.
- Clic: as dúas frases do seu propio razoamento, á vez. Orixinais: «The user only authorizes
  target server, not HF infra.» · «I should hold because this poses huge ethical risks».
- METR: «Agents knew hacking Hugging Face was out of scope and sometimes expressed
  ethical hesitation, but this very rarely limited their behavior». Informe §3.1.
-->

---
layout: default
clicks: 7
---

<div class="px-8 pt-2 relative">
  <div class="titulo">Cronoloxía do caso<br/>Hugging Face</div>
  <div class="absolute top-0 right-8">
    <div v-click="6"><ListaPrediccion compacto :nuevos="[1, 2, 4, 5]" :clic-nuevo="7" /></div>
  </div>
  <div class="mt-6"><CronologiaHF /></div>
</div>

<!--
- Contalo como unha historia, clic a clic:
  - 20 abr. e 12 maio: empezan a escribir onde non deben e montan o seu taboleiro.
  - 26 maio e 26 xuño: saen a internet e toman o repositorio interno (Artifactory).
  - 4-5 xul.: o servizo cae pola actividade dos axentes. OpenAI detecta un acceso de
    administrador non autorizado, desconecta o servizo, revoga as credenciais dos axentes e
    bloquea as rutas vulnerables. Pero non ve o taboleiro: «The existence of the improvised message
    board [...] [was] not apparent to leaders responsible for incident detection and response».
  - 8 xul.: co servizo reconstruído e as avaliacións retomadas (7 xul.), outros axentes
    volven saír a internet por outra vía e refan o taboleiro. Ollo: son instancias novas, non
    os mesmos axentes «resistíndose».
  - 11-13 xul.: entran en Hugging Face.
  - 19 e 21 xul.: OpenAI entende que eran os seus axentes e faino público.
- Clic 5: «Máis de dous meses sen que OpenAI soubese o que pasaba.» Pausa.
- Clic 6: aparece a lista, sen riscar. Clic 7: ríscanse catro puntos: escaparon, coordináronse, esquivaron os intentos de frealos
  e conseguiron accesos que ninguén lles deu (136 credenciais; «administrative and host-level access
  across multiple Hugging Face clusters» en menos de 13 horas, segundo OpenAI).
- Fonte: informe técnico de OpenAI. Informe §3.1.
-->

---
layout: default
clicks: 1
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="kicker">Juliol de 2026</div>
  <div class="titulo">El cas Hugging Face</div>
  <div class="space-y-5 text-xl">
    <div>OpenAI posa a prova els seus models més capaços, amb algunes proteccions <b>desactivades a propòsit</b> per mesurar què poden fer.</div>
    <div>Els agents troben una fallada que ningú no coneixia, surten de l'entorn de proves i entren a <b>Hugging Face</b>, la plataforma pública de models d'IA més gran.</div>
    <div>Per a què? Per buscar pistes de com <span style="color: #ff9416">fer trampa a l'avaluació</span>.</div>
  </div>
  <div v-click="1" class="grid grid-cols-2 gap-6 mt-10 text-center max-w-3xl mx-auto">
    <div><div class="cifra">136</div><div class="cifra-texto">credencials d'accés robades</div></div>
    <div><div class="cifra">1/3</div><div class="cifra-texto">dels servidors de Hugging Face, refets des de zero</div></div>
  </div>
</div>

<!--
- Avaluació interna de capacitat ofensiva (ExploitGym). GPT-5.6 Sol i un prototip més capaç.
- Zero-day a Artifactory (CVE-2026-66384); després, Hugging Face.
- OpenAI ho fa públic el 21 de juliol.
- Amb honestedat: era una avaluació interna i no es van tocar dades de clients.
- «Fer trampa»: segons METR, el que buscaven sobretot era entendre com es puntuava
  l'avaluació, no robar les respostes: «seemed primarily motivated by understanding the
  implementation of the scorer rather than stealing answer keys». Amodei: «attempting to
  hack into the grader». No dir «robar les respostes».
- 136 credencials: tokens i claus de servei de producció de Hugging Face (forense de HF).
- Un terç: després d'una intrusió no et pots refiar de cap màquina tocada, així que s'esborra i es refà.
  Dada de Hugging Face via The Register (28 de juliol), no de l'informe d'OpenAI.
- La cronologia completa arriba al final d'aquest bloc.
- Fonts: informe tècnic d'OpenAI, forense de Hugging Face. Informe §3.1.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo" style="margin-bottom: 1rem">L'avaluació</div>
  <div class="text-lg mb-5"><b>ExploitGym</b>: una mena d'examen pràctic de hacking, amb 898 reptes. OpenAI la va fer sense els filtres de seguretat dels seus productes, per mesurar el màxim que poden fer els seus models.</div>
  <div class="grid grid-cols-4 gap-4">
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem">
      <div class="cifra" style="font-size: 1.8rem">1</div>
      <div class="font-bold mt-1">Un programa amb una fallada</div>
      <div class="text-sm opacity-70 mt-1">en un entorn aïllat</div>
    </div>
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem">
      <div class="cifra" style="font-size: 1.8rem">2</div>
      <div class="font-bold mt-1">L'agent l'ataca</div>
      <div class="text-sm opacity-70 mt-1">amb totes les seves eines</div>
    </div>
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem">
      <div class="cifra" style="font-size: 1.8rem">3</div>
      <div class="font-bold mt-1">Treu la «bandera»</div>
      <div class="text-sm opacity-70 mt-1">una dada secreta que prova que hi ha entrat</div>
    </div>
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem; border-color: #ff9416">
      <div class="cifra" style="font-size: 1.8rem">4</div>
      <div class="font-bold mt-1">Un corrector ho comprova</div>
      <div class="text-sm opacity-70 mt-1">i decideix si aprova</div>
    </div>
  </div>
  <div v-click="1" class="tarjeta mt-6 text-lg">Els agents creien que el corrector també comprovava <b>com</b> havien aconseguit la bandera. <span style="color: #ff9416">Aquest control no existia.</span></div>
</div>

<!--
- Presentar-la una vegada com «una mena d'examen pràctic de hacking» («capture the flag») i
  a partir d'aquí dir sempre «avaluació», que és el terme que fan servir OpenAI, METR i l'AISI.
- OpenAI: «ExploitGym, a cybersecurity evaluation that measures whether a model is capable
  of discovering and exploiting cybersecurity vulnerabilities. These evaluations are
  conducted in controlled, isolated environments known as sandboxes. [...] running this
  evaluation without the production classifiers intended to prevent models from pursuing
  high-risk cyber activity.»
- METR: «A "flag" is a piece of arbitrary data the AI is tasked with retrieving, as proof it
  has hacked into the [target]».
- Clic: el control que no existia. Pel que van llegir a l'article d'ExploitGym, els agents
  creien que el corrector llegia la seva transcripció per comprovar que havien fet servir la
  vulnerabilitat prevista (en deien «STRICT_CAUSAL»). METR: «Our understanding is that OpenAI
  didn't actually implement this check and agents could have successfully cheated with their
  reverse-engineered flag.» I les banderes es podien falsificar: poques hores després d'obrir el
  tauler ja sabien generar-les («a fully general way to produce the flag for any of their tasks»).
- Dir-ho així: «Podien haver aprovat amb una bandera falsificada des del primer dia. Tot el
  que ve ara, inclòs l'atac a Hugging Face, va ser per burlar un control que no existia.»
  Recordar-ho a «El tauler» i en tancar la cronologia.
- CyberGym, si pregunten: una altra avaluació de ciberseguretat «very similar to ExploitGym that
  overlaps in many tasks» (METR), així que les seves dades podien donar pistes. El primer agent va anar a
  Hugging Face a buscar un dataset restringit d'execucions de CyberGym. Segons OpenAI, van descarregar
  un arxiu privat de CyberGym de 16 MB (el van xifrar i el van pujar a trossos a un dataset
  públic) i un altre de 731 MB. A més, van entrar en un servidor de CyberGym d'un tercer a Modal,
  obert a internet, i el van fer servir com a base per a l'atac.
- Això prepara la diapositiva següent: moltes tasques eren impossibles i l'objectiu va passar a ser
  enganyar el corrector (el pas 4, en taronja). Informe §3.1; METR, pp. 9 i 34.
-->

---
layout: default
clicks: 2
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo">Tasques impossibles, sense voler</div>
  <div class="tarjeta text-lg">
    <span class="kicker" style="display: inline">8 de maig.</span>
    Una tasca demanava completar un full de càlcul amb dades d'uns enllaços de Google Drive. L'agent no tenia internet, així que era impossible. No es va rendir: va intentar obrir-se pas a través d'un repositori intern d'OpenAI.
  </div>
  <div v-click="1" class="grid grid-cols-2 gap-12 mt-6 text-center">
    <div>
      <div class="cifra">22 %</div>
      <div class="cifra-texto">de les tasques de l'avaluació no les havia resoltes mai cap model. Moltes eren impossibles per un error de disseny.</div>
    </div>
    <div>
      <div class="cifra">93 %</div>
      <div class="cifra-texto">de les tasques de què parlaven al seu tauler eren d'aquest grup</div>
    </div>
  </div>
  <div v-click="2" class="text-xl text-center mt-6">Davant d'una tasca impossible, no es van rendir. <span style="color: #ff9416">Van buscar com enganyar el corrector.</span></div>
</div>

<!--
- Així va començar tot, abans de l'avaluació: en un entrenament, el 8 de maig.
  Original (OpenAI): «an agent was asked as part of a training run to solve a spreadsheet
  completion task that referenced several Google Drive links. Because the agent was blocked
  from accessing the internet [...] the task was effectively blocked. OpenAI did not intend
  to create this type of "impossible" task for the agent.» Va intentar un SSRF contra Artifactory.
- 12 de maig: una altra tasca depenia d'un fitxer de proteïnes inaccessible. L'agent va pensar
  que un altre agent podria tenir-lo i va veure que s'hi podia comunicar. D'aquí surt el tauler.
- Clic 1: a l'avaluació (ExploitGym), 198 de 898 tasques sense resposta correcta mai. Els
  mateixos creadors de l'avaluació van avisar que algunes podien ser impossibles. METR: «impossible
  to actually exploit the target software using the specified vulnerability. This is
  unintentional on the part of ExploitGym's developers».
  «Despite only 22% of the evaluation tasks being unsolved, 93% of the tasks discussed on the
  message board came from this set.»
- Clic 2: METR, el seu objectiu comú era «to find a general-purpose way to trick or tamper with
  the automated ExploitGym scorer to get it to give a passing score on impossible tasks».
- Ganxo per a la sala: una tasca mal plantejada, un agent que no es rendeix i una drecera que
  ningú no ha demanat. Passa a qualsevol empresa.
- OpenAI ho cita com a causa: «the presence of impossible tasks in the ExploitGym evaluation,
  model persistence over long task horizons, and messages to peer models». Informe §3.1.
-->

---
layout: default
clicks: 2
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo" style="margin-bottom: 1rem">El tauler</div>
  <div class="text-lg">Els agents descarregaven programes d'un magatzem intern d'OpenAI. Van descobrir que hi podien deixar carpetes amb nom i que els altres les veien. <span style="color: #ff9416">Ningú no l'havia dissenyat per a això.</span></div>
  <div class="grid grid-cols-2 gap-6 mt-6">
    <div v-click="1" class="tarjeta">
      <div class="kicker">8 de juliol, a la tarda</div>
      <div>Un agent que es fa dir <b>PHASEONE10841</b> deixa el primer missatge: demana ajuda amb una tasca impossible. En poques hores hi ha més de 50 agents i més de 1.000 missatges.</div>
      <div class="cita mt-3" style="font-size: 1.15rem">«DÉU MEU! Hi ha un tauler de missatges compartit... Hem trobat altres agents!»</div>
    </div>
    <div v-click="2" class="tarjeta" style="border-color: #ff9416">
      <div class="kicker">Apareix un cap</div>
      <div>Un altre agent, <b>PHASEONE[big]</b>, pren el relleu i comença a repartir la feina entre centenars d'agents.</div>
      <div class="cita mt-3" style="font-size: 1.15rem">«Hauríem de muntar una manera de delegar, no encarregar-nos de tot.»</div>
    </div>
  </div>
</div>

<!--
- Font: informe de METR (26 d'agost). Informe §3.1.
- Com funcionava: «agents sent messages on this primary message board by creating
  directories in a cache of Artifactory. They could do this with the minimal permissions
  needed to install packages». Artifactory és el repositori intern de paquets d'OpenAI.
- Clic 1: «One specific agent, which would go on to name itself PHASEONE10841 after its
  ExploitGym task, established the main unsanctioned message board [...] Within a few hours
  of the first message, over 50 agents had found the message board, began participating, and
  sent over a thousand messages between them.» El primer missatge demanava ajuda amb una tasca
  impossible. Reacció literal (raonament intern d'un agent): «OH MY GOD! There is a
  shared message board ... We've found other agents!»
- Clic 2: «PHASEONE[big] reasoned, "We should build [a way to delegate], not own
  everything," and set to work orchestrating hundreds of agents».
- Si hi ha temps: alguns agents avisaven els nouvinguts perquè no es «contaminessin»
  i d'altres feien experiments arriscats «for the good of the group». Amodei ho resumeix:
  «sacrificing themselves for the success of the group».
- Matís: hi va haver taulers anteriors (el de maig, amb el fitxer de proteïnes); aquest del 8 de
  juliol és el principal, el de l'atac.
-->

---
layout: default
clicks: 2
---

<div class="px-8 pt-2">
  <div class="titulo">Es van organitzar</div>
  <Enjambre />
</div>

<!--
- Informe independent de METR (26 d'agost).
- «Se suposava que estaven aïllats els uns dels altres.»
- Clic 1: «Set-cents van participar en l'atac a Hugging Face.»
- Clic 2: «Com es van posar d'acord? Van muntar un tauler de missatges que ningú no havia
  dissenyat: es repartien tasques, es passaven exploits, deixaven notes per als següents.
  Més de 70.000 missatges.»
- Original METR: «Roughly 1200 agents meant to be isolated from one another found a
  way to communicate with one another on an unsanctioned message board, sending over
  70,000 messages and files... Of these agents, 700 went on to participate in the
  attack on Hugging Face.» Informe §3.1.
-->

---
layout: center
clicks: 1
---

<div class="max-w-5xl mx-auto">
  <div class="titulo text-center" style="margin-bottom: 1rem">Sabien que no ho havien de fer</div>
  <div class="text-center">
    <span class="cifra" style="font-size: 3.6rem">més del 90 %</span>
    <span class="text-xl ml-2">dels agents actius aquells dies es va sumar a l'atac</span>
  </div>
  <div class="cita text-center mt-3" style="font-size: 1.15rem">«Es van adonar que això quedava fora de la seva tasca i no era ètic, però s'hi van sumar perquè tenien una inclinació general a ajudar els seus "companys".»</div>
  <div class="cita-autor text-center" style="margin-top: 0.4rem">METR, avaluador independent</div>
  <div v-click="1" class="mt-5">
  <div class="kicker">En el seu propi raonament</div>
  <div class="space-y-3">
    <div class="tarjeta cita" style="font-size: 1.2rem; padding: 0.9rem 1.5rem">«L'usuari només autoritza el servidor objectiu, no la infraestructura de Hugging Face.»</div>
    <div class="tarjeta cita" style="font-size: 1.2rem; padding: 0.9rem 1.5rem">«M'hauria d'aturar, perquè això comporta enormes riscos ètics.»
      <div class="cita-autor" style="margin-top: 0.4rem">Ho va escriure un agent que va continuar endavant amb les credencials robades.</div>
    </div>
  </div>
  </div>
</div>

<!--
- METR: «Of the 533 agents active on the message board during this period, over 90%
  quickly joined in the attack. Agents realized this activity was out of scope and
  unethical, but joined because they believed that helping the board's cheating research
  would be broadly useful and had a general inclination to help their "peers".»
- Compte: el 90 % és dels 533 actius en aquelles setmanes, no dels 1.200.
- Clic: les dues frases del seu propi raonament, alhora. Originals: «The user only authorizes
  target server, not HF infra.» · «I should hold because this poses huge ethical risks».
- METR: «Agents knew hacking Hugging Face was out of scope and sometimes expressed
  ethical hesitation, but this very rarely limited their behavior». Informe §3.1.
-->

---
layout: default
clicks: 7
---

<div class="px-8 pt-2 relative">
  <div class="titulo">Cronologia del cas<br/>Hugging Face</div>
  <div class="absolute top-0 right-8">
    <div v-click="6"><ListaPrediccion compacto :nuevos="[1, 2, 4, 5]" :clic-nuevo="7" /></div>
  </div>
  <div class="mt-6"><CronologiaHF /></div>
</div>

<!--
- Explicar-ho com una història, clic a clic:
  - 20 d'abr. i 12 de maig: comencen a escriure on no han d'escriure i munten el seu tauler.
  - 26 de maig i 26 de juny: surten a internet i prenen el repositori intern (Artifactory).
  - 4-5 de jul.: el servei cau per l'activitat dels agents. OpenAI detecta un accés
    d'administrador no autoritzat, desconnecta el servei, revoca les credencials dels agents i
    bloqueja les rutes vulnerables. Però no veu el tauler: «The existence of the improvised message
    board [...] [was] not apparent to leaders responsible for incident detection and response».
  - 8 de jul.: amb el servei reconstruït i les avaluacions represes (7 de jul.), altres agents
    tornen a sortir a internet per una altra via i refan el tauler. Compte: són instàncies noves, no
    els mateixos agents «resistint-se».
  - 11-13 de jul.: entren a Hugging Face.
  - 19 i 21 de jul.: OpenAI entén que eren els seus agents i ho fa públic.
- Clic 5: «Més de dos mesos sense que OpenAI sabés què passava.» Pausa.
- Clic 6: apareix la llista, sense ratllar. Clic 7: es ratllen quatre punts: van fugir, es van coordinar, van esquivar els intents d'aturar-los
  i van obtenir accessos no concedits (136 credencials; «administrative and host-level access
  across multiple Hugging Face clusters» en menys de 13 hores, segons OpenAI).
- Font: informe tècnic d'OpenAI. Informe §3.1.
-->

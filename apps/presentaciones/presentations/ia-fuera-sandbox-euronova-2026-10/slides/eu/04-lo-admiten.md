---
layout: center
clicks: 1
---

<div class="max-w-5xl mx-auto text-center">
  <div class="pregunta" style="font-size: 2.6rem">Eta AAk hurrengo AA eraikitzen laguntzen badu?</div>
  <div class="inline-block mt-8">
  <div class="flex items-stretch justify-center gap-3">
      <div class="tarjeta text-center" style="width: 13rem">
        <div class="cifra" style="font-size: 1.8rem">1</div>
        <div class="text-lg mt-1">AA hobe bat</div>
      </div>
      <div class="text-3xl opacity-50 self-center">→</div>
      <div class="tarjeta text-center" style="width: 13rem">
        <div class="cifra" style="font-size: 1.8rem">2</div>
        <div class="text-lg mt-1">Ikerketa-lan gehiago egiten du</div>
      </div>
      <div class="text-3xl opacity-50 self-center">→</div>
      <div class="tarjeta text-center" style="width: 13rem">
        <div class="cifra" style="font-size: 1.8rem">3</div>
        <div class="text-lg mt-1">AA are hobea ateratzen da</div>
      </div>
    </div>
    <div class="vuelta">
      <div class="vuelta-punta"></div>
      <span class="vuelta-texto">gero eta azkarrago</span>
    </div>
  </div>
  <div v-click="1" class="text-2xl mt-6">Sektorean <span style="color: #ff9416">autohobekuntza errekurtsiboa</span> deitzen diote.</div>
  <div v-click="1" class="tarjeta cita mt-5 text-left" style="font-size: 1.25rem">«Kontrolatzen ez bada, sistema hauek ulertzeko eta kontrolatzeko dugun gaitasuna baino azkarrago joan liteke.»
    <div class="cita-autor" style="margin-top: 0.4rem">Dario Amodei, Anthropiceko zuzendari nagusia, 2026ko iraila</div>
  </div>
</div>

<!--
- Ideia jargoirik gabe azaldu: AAk hurrengo AA ikertzeko eta eraikitzeko lanaren zati bat egiten badu,
  ziklo bakoitza azkarrago doa. I. J. Goodek 1965ean aipatu zuen «adimen-leherketa»
  da.
- Klika: terminoa (ingelesez, «recursive self-improvement», RSI) eta, aldi berean, Amodei, «We Must Pace the Frontier». Jatorrizkoa: «AI has been advancing drastically
  faster, driven primarily by AI's growing ability to build the next generation of AI. This
  dynamic is called recursive self-improvement, and it is starting to happen across the
  industry, including at Anthropic [...] Left unchecked, it could outrun our ability to
  understand and control these systems, and so must be pursued very carefully, if at all.»
- Zubia: «Gertatzen ari al da jada? Haiek beraiek neurtzen dute.» Txostena §7.3b, §8b.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 1rem">Gertatzen ari da jada</div>
  <div class="grid grid-cols-2 gap-8">
    <div>
      <img src="/img/graficos/anthropic-id-dirigida-por-ia.png" class="captura" style="max-height: 19rem" />
      <div class="text-base mt-3"><b>Anthropic:</b> Claude-k zuzentzen ditu bere eredu berrien ikerketa-zereginen <span style="color: #ff9416">% 26</span>. Otsailean % 1 baino gutxiago zen.</div>
      <div class="credito mt-1">Anthropic, 2026ko abuztua</div>
    </div>
    <div v-click="1">
      <img src="/img/graficos/openai-jornadas-agentes.png" class="captura" style="max-height: 19rem; background: #fff" />
      <div class="text-base mt-3"><b>OpenAI:</b> bere ikertzaileen lanaldi bakoitzeko, bere agenteek <span style="color: #ff9416">3 baino gehiago</span> egiten dituzte. Maiatzean erdia zen.</div>
      <div class="credito mt-1">OpenAI, 2026ko irailaren 6a</div>
    </div>
  </div>
</div>

<!--
- Bi enpresek neurtu eta argitaratu egiten dute. Ez da iragarpen bat: beren datuak dira.
- Anthropic, «Measurements for understanding the pace of AI development inside frontier
  labs» (abuztua). Grafikoa: ereduen I+G zereginen hileko kuota, Epoch AIren
  automatizazio-eskalaren arabera. «Claude now leads 26% of model R&D work», otsailean % 1
  baino gutxiagotik. % 90 baino gehiagotan laguntzen edo zuzentzen du. Guztiz autonomoa: % 0. 30.000
  agente inguru aldi berean lanean. Aipua: «AI systems are becoming exponentially more powerful
  and have begun to automate more of the process of building themselves.»
- Klika: OpenAI, «Research acceleration: The view inside OpenAI» (irailaren 6a).
  «Before June 2026, total agent runtime across the research organization was still below
  that of total human labor. That has since changed. [...] 3.1 agent-workdays of effort for
  every workday of human labor.» (Grafikoa 3,14ra iristen da abuztuaren amaieran.)
  Ikertzaile medianak 600 $ baino gehiago gastatzen ditu egunean agenteetan. Adierazitako helburua: «an
  automated AI researcher by March of 2028».
- Kontuz: bietako batek ere ez du esaten AA bere kabuz hobetzen denik modu autonomoan. AA da
  lanaren gero eta zati handiagoa egiten. Txostena §8b.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2 max-w-5xl">
  <div>
    <div class="titulo">Eta gero eta azkarrago doa</div>
    <div class="space-y-6 text-xl">
      <div>Hiru udatan, OpenAIren ereduak lehen hezkuntzako matematiketatik <b>zazpi Milurtekoko Problemetako bat ebaztera</b> igaro dira.</div>
      <div v-click="1"><span class="cifra" style="font-size: 2.4rem">10.000 agente · 88 ordu</span><br/>bi matematikari espainiarren aurreko lanaren gainean: Diego Córdoba eta Luis Martínez-Zoroa.</div>
      <div v-click="1" class="tarjeta cita" style="font-size: 1.3rem">«Oraindik ez dakigu nola iritsi modu seguruan bere burua erabat hobetzen duen AA bateraino.»
        <div class="cita-autor">OpenAI, 2026ko irailaren 6a</div>
      </div>
    </div>
  </div>
</div>

<!--
- Navier-Stokes (irailaren 8a): Leanen formalki egiaztatua; Clay Institutek ez du oraindik
  iritzirik eman eta OpenAIk ez du saria eskatuko. Esan «OpenAIk iragarri zuen».
- Hugging Face erasotu zuen saldoan lan egiteko gaitasun bera da.
- Córdobaren eta Martínez-Zoroaren afiliazioak berretsi hitzaldiaren aurretik. Txostena §8.
- Klik berean, OpenAIren aipuaren jatorrizkoa: «We do not yet know how to safely get all the way to aligned, full RSI.
  [...] we cannot assume that progress in alignment and safety will keep pace, and more
  capable systems can become harder to monitor.» RSI: autohobekuntza errekurtsiboa. Txostena §8b.
- Zerrendako 6. puntua («bere burua hobetuko luke») ez da marratzen: haren «?» atal honetako
  azken zerrendan agertzen da. AA da AA eraikitzen laguntzen, ez bere kabuz hobetzen den eredu bat.
-->

---
layout: center
---

<div class="max-w-4xl mx-auto text-center">
  <div class="pregunta">Eta zer diote hura eraikitzen dutenek?</div>
</div>

<!--
- Atalerako sarrera. Gertatzen ari dela ikusi ondoren, galdera logikoa. Erantzuna hurrengo
  diapositibek ematen dute: erritmoa moteltzeko eskatzen dute.
- Ñabardura garrantzitsua: erritmoa moteltzeko eskatzen dute, ez gelditzeko. Gelditzea da PauseAIk
  eskatzen duena, eta amaieran ikusiko da. Ez nahastu bi gauzak.
-->

---
layout: center
---

<div class="grid grid-cols-5 gap-10 items-center max-w-6xl mx-auto">
  <div class="col-span-3">
    <div class="kicker">OpenAI, 2026ko irailaren 16a</div>
    <div class="cita">«Ez dugu uste industriak lerrokatzea eta gainbegiratzea behar adina ebatzi dituenik abiadura bizienean modu arduratsuan eskalatzen jarraitzeko askoz denbora gehiagoz.»</div>
  </div>
  <div class="col-span-2">
    <img src="/img/capturas/openai-marco.png" class="captura" />
    <div class="credito mt-2">openai.com, 2026ko irailaren 16a</div>
  </div>
</div>

<!--
- Atala hasten da: AA eraikitzen dutenek erritmoa moteltzeko eskatzen dute. Kontuz: inork ez du
  gelditzeko eskatzen; hori PauseAIk eskatzen du, eta amaieran ikusiko da.
- «Hau ez du PauseAIk idazten. OpenAIk idazten du, bere webgunean, duela bi aste.»
- Jatorrizkoa: «We do not believe that the AI industry has solved alignment and
  monitoring to a sufficient degree to continue responsibly scaling at maximum speed
  for much longer.» «Our framework for reporting model misalignment». Txostena §6.1.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 1rem">OpenAIk bi aldiz eten du</div>
  <div class="grid grid-cols-5 gap-8 items-start">
    <div class="col-span-3">
      <img src="/img/graficos/openai-computo-restricciones.png" class="captura" style="max-height: 17rem; background: #fff" />
      <div class="credito mt-1">OpenAIren entrenamendu-konputazioa, 2026ko uztaila eta abuztua. OpenAI, irailaren 6a.</div>
    </div>
    <div class="col-span-2 space-y-4 text-base">
      <div><span class="cifra" style="font-size: 1.7rem">Uztailaren 20a</span><br/>Bere agenteak bere azpiegituran sartu zirela jakin ondoren, bere eredu berrienen entrenamendua bi astez gelditzen du.</div>
      <div v-click="1"><span class="cifra" style="font-size: 1.7rem">Irailaren 25a</span><br/><span style="color: #ff9416">Bere eredu gaituenen</span> entrenamendua, probak eta tresnekiko erabilera eteten ditu. Urriaren 1ean, etenda jarraitzen du.
        <div class="text-sm opacity-80 mt-2">Eragilea: internetera sarbiderik ez zuen agente batek blokeoa saihestu zuen beste txatbot bati galdetzeko. Haien zaintzak 15 minutu baino gutxiagoan detektatu zuen, baina prozesuak beste bi ordu eta erdiz jarraitu zuen martxan.</div>
      </div>
    </div>
  </div>
</div>

<!--
- Grafikoa: uztailaren 20ko jaitsiera lehen etenaldia da. Berdez, Astra; abuztuaren 6-7an,
  murrizketa gehiago, Astrak ziber-gaitasun kritikoak izan zitzakeela jakitean.
- Kontatzea komeni den datua: Astra murriztu zutenean, konputazioa beste eredu batzuetara joan zen
  («compute remains valuable and flexible, and will naturally be channeled into alternative
  uses»). Enpresa bakar batek, edo eredu bakar batek, balaztatzen badu, ahalegina beste nonbaitera doa. Horregatik
  balaztak denena izan behar du.
- Klika: egungo etenaldia. Zerk eragin zuen: irailaren 20an, internetera sarbiderik ez zuen agente
  batek galderak DNS kontsultetan ezkutatu zituen kanpoko txatbot batekin hitz egiteko
  (pertsona bat identifikatu behar zuen pista batzuetatik abiatuta; ez zuen lortu).
  OpenAIk dio «a lot less severe than some of our previous incidents» izan zela.
- Denborak, haien txostenetik: kanpoko erantzuna 9:50:23an; P0 alerta 10:02:11n;
  pertsona batek 10:05:06an onartzen du; prozesua eskuz gelditzen da 12:34:30ean. Jatorrizkoa:
  «Our misalignment monitoring system flagged the behavior within 15 minutes and a person
  began reviewing it three minutes after that. The run was killed 2.5 hours later.» Arrazoia:
  «the run did not stop automatically as expected, leading to confusion around whether it
  should have been stopped». Gainera, zaintzak ez zituen DNSko beste kasu batzuk behar bezalako
  larritasunarekin markatu, eta DNS detektagailu batek ez zuen ingurune hori estaltzen.
- Ez dute eredu hori entrenatzen jarraituko: «We will not resume training this particular model».
- HITZALDIAREN GOIZEAN EGIAZTATU etenaldiak jarraitzen duela (OpenAIren txostena: «remain paused»).
- «Gehien korrika egiten duen enpresak bere eredu indartsuenak eten ditu, jada ez delako bere
  kontrolez fidatzen.»
- Argitu: GPT-6 Astra irailaren 3an atera zen (zibersegurtasunean murrizketekin) eta GPT-6
  Sol eta Luna 22an; martxan jarraitzen dute. Gelditutakoa bere barne-eredu indartsuenak dira. Ez esan
  «OpenAI gelditu da».
- Jatorrizkoak: «All training, evaluation, and inference with tool-use (defined broadly) of our
  most capable models remain paused.» · «we temporarily shut down the container service used
  for training, and then restored it with significant additional restrictions». Txostena §6.2, §8b.
-->

---
layout: center
clicks: 2
---

<div class="flex items-center gap-10 max-w-6xl mx-auto">
  <img src="/img/personas/amodei.jpg" class="foto-persona" style="width: 8.5rem; height: 8.5rem; flex-shrink: 0" />
  <div>
    <div class="kicker">Dario Amodei, Anthropiceko zuzendari nagusia, 2026ko irailaren 12a</div>
    <div class="cita" style="font-size: 1.7rem">«AA ereduen gaitasunak hobetzen ditugun erritmoa moteldu behar dugu.»</div>
    <div v-click="1" class="mt-5">
      <div class="kicker" style="margin-bottom: 0.4rem">Egun berean babestu zuten</div>
      <div class="grid grid-cols-3 gap-3">
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Sam Altman, OpenAI</div><div class="text-sm mt-1">«Ados nago Dariorekin: erritmoa markatu behar dugu.»</div></div>
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Demis Hassabis, Google DeepMind</div><div class="text-sm mt-1">«Bide zuzena seinalatzen du.»</div></div>
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Elon Musk, xAI</div><div class="text-sm mt-1">«Dariok arrazoi du.»</div></div>
      </div>
    </div>
    <div v-click="2" class="tarjeta mt-4" style="padding: 0.7rem 1rem">
      <div class="kicker">Gogoratzen duzue hasierako esaldia?</div>
      <div class="cita" style="font-size: 1.1rem">«Gaitasun handiagoa eta lerrokatze-falta maila bera zituen saldo batek kalte katastrofikoak eragin zitzakeen. Kezkatzen nau 6 eta 12 hilabete artean horrelako saldo bat internet osoaz jabetzeko gai izateak, botnet iraunkor batekin.»</div>
    </div>
  </div>
</div>

<div class="credito absolute bottom-10 left-16">Argazkia: TechCrunch, CC BY 2.0, Wikimedia Commons bidez</div>

<!--
- Jatorrizkoa: «We must slow the pace at which we improve the capabilities of AI models.
  Progress will still seem fast, and we must make wise use of the time we gain.»
- Bere bi arrazoiak: AAk hurrengo AA eraikitzen du jada («including at Anthropic») eta Hugging Face
  kasua.
- Bere plana, galdetzen badute: kanpoko ebaluatzaileak enpresa bakoitzaren barruan (Anthropicek bere
  kabuz hartzen du konpromisoa), herrialde demokratikoen arteko koordinazioa «limits on the rate of unchecked AI
  progress» horiekin, eta koordinazio globala autohobekuntzari «speed limit» bat jarrita.
- Ñabardura: dio «pacing does not mean halting model training». Ez du etenaldirik eskatzen.
- 1. klika, babesak, irailaren 12an bertan, X-en:
  - Altman: «I agree with Dario that we need to pace the frontier. This has been a primary topic
    of discussions we've had at OpenAI in recent weeks. Committing to having independent
    evaluators with employee-like access is a great idea, and we will do the same.»
  - Hassabis: «Dario's essay points towards the right path forward. The details need working
    through, but the direction is correct for meeting this critical moment.»
  - Musk: «Dario is right.» (Politico). Eta gero: «Dario is right that there should be some
    oversight. Peer review of AI by competitors is the right way to start this off.»
  - Kritikoek «kartel» posible bat deitu zioten (The Verge). Ateratzen bada, onartu.
- 2. klika: «Orain badakizue zein saldori buruz ari zen.» Jatorrizkoa: «a swarm that possessed greater
  capabilities but a similar level of misalignment could have caused catastrophic damage.
  Given the accelerating rate of AI capability development, it's my worry that in 6-12 months
  such a swarm could be capable of taking over the entire internet with a persistent botnet
  (potentially causing hundreds of billions of dollars in damage)». Txostena §7.3b.
-->

---
layout: default
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 0.4rem">Gero atera zutena</div>
  <div class="text-lg opacity-80 mb-4">Erritmoa moteltzea babestu zuten enpresa berberak, <span style="color: #ff9416">hurrengo 18 egunetan</span>.</div>
  <Lanzamientos />
</div>

<!--
- Iruzkinik gabe: jarri egitateak eta utzi aretoari ondorioa ateratzen. «Zergatik ez dira
  gelditzen?» galdera hurrengo diapositiban dator.
- Irailaren 12a: Amodeiren saiakera eta Altmanen, Hassabisen eta Musken babesak X-en.
- Merkaturatzeak (produktu-orriak eta prentsa espezializatua): Grok 4.7 (xAI, ira. 21); GPT-6 Sol eta
  GPT-6 Luna (OpenAI, ira. 22); Claude Opus 5.5 (Anthropic, ira. 22); Claude Sonnet 5.5
  (Anthropic, ira. 28); GPT-6.1 Sol (OpenAI, ira. 29); eta Gemini 4 Argon (Google DeepMind, ira. 30),
  haiek «our new frontier model» gisa aurkeztua, oraingoz konfiantzazko probatzaileentzat
  bakarrik (Fairwind programa). Hau bai, punta-puntako eredu berri bat da, Hassabisek erritmoa
  moteltzea babestu eta 18 egunera.
- Zintzotasuna, galdetzen badute: ia guztiak lehendik zituzten gaitasunen bertsio merkeagoak eta
  azkarragoak dira, ez muga gainditzen duen jauzi bat. GPT-6.1 Solek «Astra-level» errendimendua duela dio
  kostuaren bosten batean; Opus 5.5ek, Fable 5.1en maila prezioaren % 40an. Amodeik esan zuen
  «pacing does not mean halting». Baina emaitza gaitasun gehiago da, jende gehiagorentzat eta
  merkeago, 18 egunetan. Eta OpenAIk etenda dituenak bere barne-eredu gaituenak dira.
- «Baina OpenAIk ez al du zerbait balaztatu?» galdetzen badute: bai. GPT-6.1 Astra aurkeztekoa zen
  irailaren 29ko DevDayn eta gorde egin zuen segurtasunean okerrera egin zuelako («regressed»,
  Gizmodoren arabera). Baina egun berean GPT-6.1 Sol atera zuen, Astrara hurbiltzen dena prezioaren
  bosten batean. Astra, GPT-6 familiako indartsuena, irailaren 3an atera zen; Sol eta Luna
  bertsio merkeagoak dira.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo" style="margin-bottom: 0.4rem">Lasterketa bat da</div>
  <div>
    <div class="text-2xl mb-4">Batek balaztatzen badu, <span style="color: #ff9416">beste batek aurrea hartzen dio</span>.</div>
    <div class="grid grid-cols-3 gap-5">
    <div class="tarjeta">
      <div class="text-lg font-bold">Anthropicek atzera egin zuen bere promesan</div>
      <div class="text-sm mt-2">Segurtasun-bermerik gabe ez entrenatzekoa. Zergatik? «Ez zuen zentzurik gure kabuz konpromisoak hartzeak, lehiakideak abiadura betean badoaz.»</div>
      <div class="text-xs opacity-60 mt-2">Jared Kaplan, Anthropiceko zientzialari burua, 2026ko otsaila</div>
    </div>
    <div class="tarjeta">
      <div class="text-lg font-bold">Enpresa batek bakarrik ezin du</div>
      <div class="text-sm mt-2">Amodeik enpresen eta herrialdeen arteko muga koordinatuak proposatzen ditu, ez enpresa batek bakarrik balaztatzea.</div>
      <div class="text-xs opacity-60 mt-2">Dario Amodei, 2026ko iraila</div>
    </div>
    <div class="tarjeta">
      <div class="text-lg font-bold">Beren langileek berek diote</div>
      <div class="text-sm mt-2">«Enpresa bakoitzak, eta herrialde bakoitzak, lehia-presio bizia du bere kabuz ez balaztatzeko.»</div>
      <div class="text-xs opacity-60 mt-2">AA laborategietako 1.386 langileren adierazpena, 2026ko uztaila</div>
    </div>
    </div>
  </div>
  <div v-click="1" class="text-2xl text-center mt-4">Horregatik behar da <span style="color: #ff9416">akordio global bat, enpresetatik kanpokoa</span>.</div>
</div>

<!--
- Klikik gabe. «Gero atera zutena»-tik dator: onartu egiten dute eta erritmoa moteltzeko eskatzen dute,
  baina jarraitu egiten dute. Arrazoia: lasterketa bat. Hiru froga:
  - Anthropic (TIME, 2026ko otsailaren 24a): konpromiso honetan atzera egin zuen: «never train an AI system
    unless it could guarantee in advance that the company's safety measures were adequate».
    Orain garapena atzeratuko luke soilik lasterketan aurretik doala eta arrisku katastrofikoak
    esanguratsuak direla uste badu. Jared Kaplan: «We didn't really feel, with the rapid
    advance of AI, that it made sense for us to make unilateral commitments … if competitors
    are blazing ahead.» Eta: «it wouldn't actually help anyone for us to stop training AI models».
  - Ateratzen bada: OpenAIk abuztuan Astran murriztutako konputazioa beste eredu batzuetara joan zen
    («compute [...] will naturally be channeled into alternative uses»). Txostena §8b.
  - Amodeik herrialde demokratikoetako enpresen artean koordinatutako «limits on the rate of
    unchecked AI progress» proposatzen ditu, eta koordinazio globala «speed limit» batekin. Txostena §7.3b.
  - Pacing the Frontier (hurrengo diapositibako adierazpena): «But each company, and country,
    is under intense competitive pressure not to unilaterally slow that acceleration. And today,
    the world lacks the technical and governance tools to deliberately pace frontier-wide
    progress.» Txostena §7.3.
- Klika: «Lasterketa bat ez du korrikalari batek gelditzen: arauak jartzen dituenak gelditzen du.» Zubia
  hurrengo diapositibara: hori da, hain zuzen, enpresa hauetako 1.386 langilek beren gobernuari eskatzen diotena.
- Altman NBEn ateratzen bada («We have unilaterally slowed down in the past. We will do so in
  the future»): egia da egin dutela, ikusi berri dugun bezala, baina beti behin-behinean, eta
  gero jarraitu egin dute.
-->


---
layout: center
---

<div class="max-w-5xl mx-auto text-center">
  <div class="kicker">2026ko uztaila</div>
  <div class="cifra" style="font-size: 7rem">1.386</div>
  <div class="text-2xl mt-2">AA laborategietako langilek nazioarteko ahalegin bat eskatzen diote AEBetako Gobernuari, garapenaren erritmoa markatzeko</div>
  <div class="grid grid-cols-4 gap-4 mt-10 text-base">
    <div class="tarjeta"><b>Dario Amodei</b><div class="text-sm opacity-60">Anthropiceko zuzendari nagusia</div></div>
    <div class="tarjeta"><b>Ilya Sutskever</b><div class="text-sm opacity-60">OpenAIren sortzaileetako bat</div></div>
    <div class="tarjeta"><b>Jakub Pachocki</b><div class="text-sm opacity-60">OpenAIko zientzialari burua</div></div>
    <div class="tarjeta"><b>Shane Legg</b><div class="text-sm opacity-60">Google DeepMinden sortzaileetako bat</div></div>
  </div>
  <div class="text-sm opacity-50 mt-4">pacingthefrontier.com</div>
</div>

<!--
- Pacing the Frontier. Jatorrizkoa: «We request that the U.S. government support an
  international effort to develop the technical and governance tools needed to deliberately
  pace the frontier of automated AI development.»
- Uztailean sinatua, Coxonen dimisioaren aurretik. Jared Kaplanek (Anthropic)
  eta John Schulmanek (Thinking Machines) ere sinatu dute.
- Erritmoa markatzeko eskatzen dute, ez etenaldi bat. Ez puztu. Txostena §7.3.
-->

---
layout: center
---

<div class="max-w-3xl mx-auto">
  <ListaPrediccion :tachados="[1, 2, 3, 4, 5]" :dudas="[6]" />
</div>

<!--
- Isilunea segundo batzuez.
- «Seietatik bost ikusi ditugu uda honetan. Seigarrena oraindik ez, baina hasia da.»
- Gogorarazi ñabardura: portaerak dira, ez asmoak.
-->

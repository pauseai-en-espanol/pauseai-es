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
        <div class="text-lg mt-1">AA are hobea sortzen da</div>
      </div>
    </div>
    <div class="vuelta">
      <div class="vuelta-punta"></div>
      <span class="vuelta-texto">gero eta azkarrago</span>
    </div>
  </div>
  <div v-click="1" class="text-2xl mt-6">Sektorean <span style="color: #ff9416">auto-hobekuntza errekurtsiboa</span> deitzen diote.</div>
  <div v-click="1" class="tarjeta cita mt-5 text-left" style="font-size: 1.25rem">«Kontrolatzen ez bada, sistema hauek ulertzeko eta kontrolatzeko dugun gaitasuna baino azkarrago joan liteke.»
    <div class="cita-autor" style="margin-top: 0.4rem">Dario Amodei, Anthropicen zuzendari nagusia, 2026ko iraila</div>
  </div>
</div>

<!--
- Ideia jergarik gabe azaldu: AAk hurrengo AA ikertzeko eta eraikitzeko lanaren zati bat egiten badu,
  ziklo bakoitza azkarrago doa. I. J. Goodek 1965ean aipatu zuen «adimen-leherketa» da.
- Klik: terminoa (ingelesez, «recursive self-improvement», RSI) eta, aldi berean, Amodei, «We Must Pace the Frontier». Jatorrizkoa: «AI has been advancing drastically
  faster, driven primarily by AI's growing ability to build the next generation of AI. This
  dynamic is called recursive self-improvement, and it is starting to happen across the
  industry, including at Anthropic [...] Left unchecked, it could outrun our ability to
  understand and control these systems, and so must be pursued very carefully, if at all.»
- Zubia: «Gertatzen ari da jada? Haiek beraiek neurtzen dute.» Txostena, §7.3b, §8b.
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
      <div class="text-base mt-3"><b>Anthropic:</b> Claudek bere eredu berrien ikerketa-zereginen <span style="color: #ff9416">% 26</span> zuzentzen du. Otsailean % 1 baino gutxiago zen.</div>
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
  automatizazio-eskalaren arabera. «Claude now leads 26% of model R&D work», otsailean % 1 baino
  gutxiago zenetik. % 90ean baino gehiagotan lagundu edo zuzendu egiten du. Guztiz autonomoa: % 0. 30.000
  agente inguru aldi berean lanean. Aipua: «AI systems are becoming exponentially more powerful
  and have begun to automate more of the process of building themselves.»
- Klik: OpenAI, «Research acceleration: The view inside OpenAI» (irailaren 6a).
  «Before June 2026, total agent runtime across the research organization was still below
  that of total human labor. That has since changed. [...] 3.1 agent-workdays of effort for
  every workday of human labor.» (Grafikoa 3,14ra iristen da abuztuaren amaieran.)
  Ikertzaile medianoak egunean 600 $ baino gehiago gastatzen ditu agenteetan. Adierazitako helburua: «an
  automated AI researcher by March of 2028».
- Kontuz: bietako batek ere ez du esaten AA bere kabuz modu autonomoan hobetzen denik. AA da
  lanaren zati gero eta handiagoa egiten ari dena. Txostena, §8b.
- Zubia: «Eta nola nabaritzen da hori barrutik? Anthropicek joan den astean kontatu zuen.»
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2">
  <div class="kicker">Anthropic, 2026ko urriaren 13a</div>
  <div class="titulo" style="margin-bottom: 0.6rem">Gitentzat kode gehiegi</div>
  <div class="text-lg mb-4">Git ia programatzaile guztiek beren aldaketak gordetzeko eta batzeko erabiltzen duten tresna da. Anthropici txiki geratu zitzaion eta berea egin behar izan du.</div>
  <div class="grid grid-cols-5 gap-8 items-center">
    <div class="col-span-3">
      <img src="/img/graficos/anthropic-cambios-al-dia.png" class="captura" style="max-height: 17.5rem" />
      <div class="credito mt-1">Eguneko aldaketak. Urdinez, betiko tresnekin; laranjaz, beren tresnekin.</div>
    </div>
    <div class="col-span-2 grid">
      <div v-click.hide="1" class="text-center space-y-1" style="grid-area: 1 / 1; align-self: center">
        <div><div class="cifra" style="font-size: 3rem">2.500 inguru</div><div class="cifra-texto">egunean, batez beste, maiatzean</div></div>
        <div class="text-3xl opacity-50">↓</div>
        <div><div class="cifra" style="font-size: 3rem">30.401</div><div class="cifra-texto">irailaren 9an bakarrik</div></div>
      </div>
      <div v-click="1" class="space-y-3" style="grid-area: 1 / 1; align-self: center">
        <div class="tarjeta cita" style="font-size: 1rem; padding: 0.8rem 1.1rem">«Sistema honetan lan egin duten ingeniari guztiek esango lukete orain Claudek beraiek baino hobeto programatzen duela.»</div>
        <div class="tarjeta cita" style="font-size: 1rem; padding: 0.8rem 1.1rem">«Askotan, ingeniarien zeregina Clauderi ezetz esatea zen.»</div>
        <div class="cita-autor text-center">Eraiki zuen taldea</div>
      </div>
    </div>
  </div>
</div>

<!--
- Programatzen ez duenarentzat: git kodea gordetzen den lekua da, eta talde osoaren aldaketak
  batzen diren lekua. Ia mundu guztiak erabiltzen du. Txiki geratzea oso arraroa da.
- Iturria: Anthropicen bloga, «Redesigning source control at Anthropic» (urriaren 13a,
  15ean eguneratua), anthropic.com/research/redesigning-source-control. Jatorrizkoa: «In May 2026,
  Anthropic averaged around 2,500 code changes merged per day; as of September, we merged over
  30,000 per day.» Eta beherago: «the volume of code merged per day increased by 10x».
- Grafikoa haiena da, ukitu gabe (urtarriletik irailaren 9ra). Kurba seinalatu, ez ardatzak irakurri.
  Urdina: pull requestak, betiko berrikuspena git gainean. Laranja: beraiek egin duten berrikuspen-tresna
  (Antique). Kolore-aldaketa da lekualdatzea.
- Kontuz zifrekin: 30.401 egun bakar bateko errekorra da (irailaren 9a). 7 eguneko batez bestekoa
  (lerro beltza) 18.000 inguruan amaitzen da. Esan «hamar aldiz gehiago inguru lau hilabetean», haiek
  esaten duten bezala, ez «hamabi».
- Uztailaren amaierako jaitsiera («Quiet week») ez dute azaltzen. Ez asmatu arrazoia.
- Zergatik: «At Anthropic, coding is no longer the bottleneck to building systems or doing
  research.» Git batzuetan konexiorik gabe lan egiten duten pertsonentzat pentsatuta dago; haren
  bezeroak ia denak agenteak eta prozesu automatikoak dira jada, beti konektatuta. Sistema berriak
  Scion du izena. Zazpi pertsonak egin zuten bost hilabetean.
- Klik, bi aipuak aldi berean. Jatorrizkoak: «All of the engineers who worked on this system
  would now rate Claude as better at writing code than them.» · «Very often, we found that the
  role of the engineers was to tell Claude "no."» Zergatik esaten zuten ezetz: agenteek «will
  sometimes violate core system constraints to satisfy a pattern that should never have been
  allowed».
- Eta nola berrikusten duten orain: «Our team members still review every change request for the system, but
  they now examine the intent of the change as opposed to reading every line of code.» Kontuz:
  talde hori da, ez Anthropic osoa. Ez orokortu.
- Ahotsa: «Haiek baino hobeto programatzen du, eta haien lana batez ere ezetz esatea da. Hori da AA
  AA eraikitzen laguntzen, barrutik ikusita.»
- Zer ez esan: «AAk idatzitako 30.000 aldaketa». Ez du esaten Claudek zer zati idazten duen ezta nork
  egiten duen aldaketa bakoitza ere. Enpresaren beraren zifrak dira.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2 max-w-5xl">
  <div>
    <div class="titulo">Gaitasun matematikoak, perspektiban ikusteko</div>
    <div class="space-y-4 text-xl">
      <div>Hiru udatan, OpenAIren ereduak lehen hezkuntzako matematiketatik <b>Milurtekoaren zazpi Problemetako bat ebatzi dutela iragartzera</b> igaro dira.</div>
      <div v-click="1"><span class="cifra" style="font-size: 2.4rem">10.000 agente · 88 ordu</span><br/>bi matematikari espainiarren, Diego Córdobaren eta Luis Martínez-Zoroaren, ideietatik abiatuta.</div>
      <div v-click="1" class="tarjeta cita" style="font-size: 1.2rem">«Oraindik ez dakigu nola iritsi modu seguruan bere burua guztiz hobetuko duen AA bateraino.»
        <div class="cita-autor">OpenAI, 2026ko irailaren 6a</div>
      </div>
    </div>
  </div>
</div>

<!--
- «Hiru uda» Altmanen esaldia da Segurtasun Kontseiluan (irailaren 23a): «Three
  summers ago, our models were okay at grade school math… this summer, one of our models solved
  one of the Millennium Prize problems».
- Navier-Stokes (OpenAI, irailaren 8a). Esan «OpenAIk iragarri zuen». Urriaren 20an egiaztatua:
  - Clay Institutek (claymath.org, irailaren 11) dio problema «has apparently been
    settled» eta bere prozesua «deliberately unhurried» dela. Ez du inor izendatzen ezta saria ematen
    ere; bere webgunean «Active» dago oraindik. Bere presidenteak dio argitalpen berrikusia behar dela.
    OpenAI: «We do not intend to claim the Millennium Prize for this result.»
  - The Observerrena («appears to have done the job») ezin izan da aurkitu. Ez erabili.
  - Azken teorema Leanen egiaztatuta dago, baina urriaren 6ko artikulu batek (arXiv
    2610.08144) dio Leaneko kodea ez datorrela bat idatzitako frogapenarekin, oraindik berrikusi
    gabe dagoena.
  - OpenAIren zifrak: «on the order of 10,000 concurrent agents»; 88 ordu irailaren 1ean lehen
    agenteak abiarazi zituztenetik (hasieran, problema ireki guztien aurka).
- Hugging Faceri eraso zion erlauntz-lanerako gaitasun bera da.
- Córdoba: CSICeko ikerketa-irakaslea ICMATen (Madril). Martínez-Zoroa: CUNEF
  Universidad (Madril), lehenago Basilean; Córdobaren doktoregaia izan zen. Fefferman, Quantan: «The
  heroes of the story… are Córdoba and Martínez-Zoroa.» OpenAIren blogak ez ditu izendatzen; bere
  artikuluak bai aipatzen ditu. Kontuz: Scientific Americanen arabera (urriaren 13a), 10.000 agenteen
  azken frogapenak beste bide bat jarraitzen du, nahiz eta OpenAIk esan programa espainiarretik abiatzen zela.
  Horregatik «ideietatik abiatuta», ez «haien lanaren gainean».
- Klik berean, OpenAIren aipuaren jatorrizkoa: «We do not yet know how to safely get all the way to aligned, full RSI.
  [...] we cannot assume that progress in alignment and safety will keep pace, and more
  capable systems can become harder to monitor.» RSI: auto-hobekuntza errekurtsiboa. Txostena, §8b.
- Zerrendako 6. puntua («bere burua hobetuko luke») ez da marratzen: bere «?» atal honetako azken
  zerrendan agertzen da. AA da AA eraikitzen laguntzen, ez bere kabuz hobetzen den eredu bat.
- Jada ez pantailan (urriaren 21a); 6. puntuaren «?»-k egiten du zeregin hori. Galdetzen badute «bakarrik
  ikertzen du jada?»: oraindik ez. Valsen indizean (urriaren 15a), eredu bat ere ez da iristen
  erreferentzia-mailara: onenak 0,36 ateratzen du eta erreferentzia 0,5 da. Vals RSI Index (vals.ai/benchmarks/rsi_index):
  ikerketa autonomoko lau zeregin, denbora eta konputazio finkoekin. 0,5 argitaratutako emaitzarik onena
  berdintzea da (gizakiarena edo puntakoa); 0,6, aurrerapen argia. Orriak izendatzen duen onena: Claude Fable 5.1,
  0,36. Opus 5.5ek erreferentzia gainditzen du zeregin batean (hizkuntza-eredu bat entrenatzea, 0,53).
  Exekuzio bakarra eta zeregin estuak.
- Eta gehitu: «Baina konturatu zaitezte badagoela jada hori neurtzen duenik, gertatzea espero dutelako.»
-->

---
layout: center
---

<div class="max-w-4xl mx-auto text-center">
  <div class="pregunta">Eta zer diote eraikitzen dutenek?</div>
</div>

<!--
- Atalerako sarrera. Gertatzen ari dela ikusi ondoren, galdera logikoa. Erantzuna hurrengo
  diapositibek ematen dute: erritmoa jaisteko eskatzen dute.
- Ñabardura garrantzitsua: erritmoa jaisteko eskatzen dute, ez gelditzeko. Gelditzea PauseAIk eskatzen
  duena da, eta amaieran ikusiko da. Ez nahastu bi gauzak.
-->

---
layout: center
---

<div class="grid grid-cols-5 gap-10 items-center max-w-6xl mx-auto">
  <div class="col-span-3">
    <div class="kicker">OpenAI, 2026ko irailaren 16a</div>
    <div class="cita">«Ez dugu uste industriak lerrokatzea eta gainbegiratzea behar adina ebatzi dituenik, abiadura gorenean modu arduratsuan eskalatzen jarraitzeko askoz denbora gehiagoan.»</div>
  </div>
  <div class="col-span-2">
    <img src="/img/capturas/openai-marco.png" class="captura" />
    <div class="credito mt-2">openai.com, 2026ko irailaren 16a</div>
  </div>
</div>

<!--
- Atala hasten da: AA eraikitzen dutenek erritmoa jaisteko eskatzen dute. Kontuz: inork ez du gelditzeko
  eskatzen; hori PauseAIk eskatzen du, eta amaieran ikusiko da.
- «Hau ez du PauseAIk idazten. OpenAIk idazten du, bere webgunean, irailaren 16an.»
- Jatorrizkoa: «We do not believe that the AI industry has solved alignment and
  monitoring to a sufficient degree to continue responsibly scaling at maximum speed
  for much longer.» «Our framework for reporting model misalignment». Txostena, §6.1.
-->

---
layout: default
clicks: 1
hide: true
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 1rem">OpenAIk bi aldiz eten du</div>
  <div class="grid grid-cols-5 gap-8 items-start">
    <div class="col-span-3">
      <img src="/img/graficos/openai-computo-restricciones.png" class="captura" style="max-height: 17rem; background: #fff" />
      <div class="credito mt-1">OpenAIren entrenamendu-konputazioa, 2026ko uztaila eta abuztua. OpenAI, irailaren 6a.</div>
    </div>
    <div class="col-span-2 space-y-4 text-base">
      <div><span class="cifra" style="font-size: 1.7rem">Uztailaren 20a</span><br/>Bere agenteak bere azpiegituran sartu zirela jakin ondoren, bi astez gelditzen du bere eredu berrienen entrenamendua.</div>
      <div v-click="1"><span class="cifra" style="font-size: 1.7rem">Irailaren 25a</span><br/>Bere eredu gaituenen entrenamendua, probak eta tresnekiko erabilera eteten ditu (ez du esaten zeintzuk). Urriaren 21ean, bere webguneak oraindik dio etenda daudela. <span style="color: #ff9416">Kanpoko inork ezin du egiaztatu.</span>
        <div class="text-sm opacity-80 mt-2">Abiarazlea: internetik gabeko agente batek blokeoa saihestu zuen beste txatbot bati kontsultatzeko. 15 minutu baino gutxiagoan detektatu zuten eta beste bi ordu t'erdiz jarraitu zuen.</div>
      </div>
    </div>
  </div>
</div>

<!--
- Grafikoa: uztailaren 20ko jaitsiera da lehen etenaldia. Berdez, Astra; abuztuaren 6-7an,
  murrizketa gehiago, Astrak cyber gaitasun kritikoak izan zitzakeela jakin zutenean.
- Kontatzea komeni den datua: Astra murriztu zutenean, konputazioa beste eredu batzuetara joan zen
  («compute remains valuable and flexible, and will naturally be channeled into alternative
  uses»). Enpresa bakar batek, edo eredu bakar batek, balaztatzen badu, ahalegina beste nonbaitera doa.
  Horregatik balazta denena izan behar da.
- Klik: egungo etenaldia. Zerk eragin zuen: irailaren 20an, internet sarbiderik gabeko agente batek
  galderak ezkutatu zituen DNS kontsultetan kanpoko txatbot batekin hitz egiteko
  (pertsona bat identifikatu behar zuen pistetatik abiatuta; ez zuen lortu).
  OpenAIk dio «a lot less severe than some of our previous incidents» izan zela.
- Denborak, haien txostenetik: kanpoko erantzuna 9:50:23an; P0 alerta 10:02:11n;
  pertsona batek 10:05:06an hartzen du kontuan; prozesua eskuz gelditzen da 12:34:30ean. Jatorrizkoa:
  «Our misalignment monitoring system flagged the behavior within 15 minutes and a person
  began reviewing it three minutes after that. The run was killed 2.5 hours later.» Arrazoia:
  «the run did not stop automatically as expected, leading to confusion around whether it
  should have been stopped». Gainera, zaintzak ez zituen beste DNS kasu batzuk dagokien
  larritasunarekin markatu, eta DNS detektagailu batek ez zuen ingurune hori estaltzen.
- Ez dute eredu hori entrenatzen jarraituko: «We will not resume training this particular model».
- Urriaren 21eko goizean egiaztatua: DNSaren txostenak
  (alignment.openai.com/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/) oraindik
  dio «All training, evaluation, and inference with tool-use (defined broadly) of our most
  capable models remain paused.» («Report updated: Sep 25, 2026»). Aurkibideak 20 txosten eta
  3 abisu ditu, bat ere ez berriro entrenatzeari buruz. Albiste-bilaketa batek ez zuen inolako
  berrekiterik aurkitu. Eguneratu gabeko orri batek ez du frogatzen ezer aldatu ez denik: horregatik «bere webguneak dio».
- Esan: «Guk dakigunez. Kanpotik inork ezin du egiaztatu: ez geldirik jarraitzen duten, ez zer den
  "bere eredu gaituenak". Horregatik eskatzen dugu egiazta daitekeen akordio bat.» «Proposatzen
  duguna» prestatzen du, «egiazta daitezkeen segurtasun-bermeak» eskatzen dituena.
- Zergatik ezin den egiaztatu (galderetarako, ez irakurtzeko):
  - Irismena OpenAIk erabakitzen du. «Our most capable models» ez du inongo eredurik izendatzen. GPT-6.1 Sol
    irailaren 29an atera zen, etenaldiaren lau egunera. Urriaren 20ko txostenak GPT-6.1 Sol eta
    GPT-6 Astra agenteak erakusten ditu tresnak erabiltzen OpenAI barruan urriaren 3an eta 6an.
  - OpenAIk ez du agindu noiz itzultzen den iragarriko duenik. Baldintza bere irizpidea da: «until we
    have both validated that the gap is resolved and performed additional red-teaming of the
    system.»
  - Txostena ez da egoera-orri bat. OpenAIk urriaren 2an, 9an, 15ean eta 20an argitaratu zituen
    txostenak hau ukitu gabe, azken aldiz irailaren 25ean eguneratua.
  - Bere historiala berandu kontatzea da. Ekaineko kasuak urriaren 15ean atera ziren. Hugging
    Facerena Hugging Facek kontatu ondoren egin zuen publiko. Wiki alemana kanpoko
    ikertzaileek atera zuten argitara.
  - Zuzenak izateko: prentsa oso adi dago, eta inongo komunikabidek ez du kontatu berriro hasi direnik.
- Ez nahastu abuztuko etenaldiarekin: komunikabide batzuetan agertzen den «many workloads resumed» hura
  hari buruzkoa da, ez honi buruzkoa.
- GPT-6.1 Astrari buruz galdetzen badute: WSJren arabera (irailaren 28a), OpenAIk ez du argitaratzen
  segurtasun-kezkengatik. Sarrera-paragrafoa bakarrik irakurri da. Ez esan betiko bertan behera utzi dutenik
  ezta arrazoi zehatzik eman ere.
- «Lasterketan gehien korrika doan enpresak bere eredu indartsuenak eten ditu, jada ez delako bere
  kontrolez fidatzen.»
- Argitu: GPT-6 Astra irailaren 3an atera zen (zibersegurtasunean murrizketekin) eta GPT-6
  Sol eta Luna 22an; funtzionatzen jarraitzen dute. Geldirik daudenak bere barne-eredu indartsuenak dira.
  Ez esan «OpenAI gelditu egin da».
- Jatorrizkoak: «All training, evaluation, and inference with tool-use (defined broadly) of our
  most capable models remain paused.» · «we temporarily shut down the container service used
  for training, and then restored it with significant additional restrictions». Txostena, §6.2, §8b.
-->

---
layout: center
clicks: 2
---

<div class="flex items-center gap-10 max-w-6xl mx-auto">
  <img src="/img/personas/amodei.jpg" class="foto-persona" style="width: 8.5rem; height: 8.5rem; flex-shrink: 0" />
  <div>
    <div class="kicker">Dario Amodei, Anthropicen zuzendari nagusia, 2026ko irailaren 12a</div>
    <div class="cita" style="font-size: 1.7rem">«AA ereduen gaitasunak hobetzen ditugun erritmoa moteldu behar dugu.»</div>
    <div v-click="1" class="mt-5">
      <div class="kicker" style="margin-bottom: 0.4rem">Egun berean babestu zuten</div>
      <div class="grid grid-cols-3 gap-3">
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Sam Altman, OpenAI</div><div class="text-sm mt-1">«Dariorekin bat nator: erritmoa markatu behar dugu.»</div></div>
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Demis Hassabis, Google DeepMind</div><div class="text-sm mt-1">«Bide zuzena seinalatzen du.»</div></div>
        <div class="tarjeta" style="padding: 0.6rem 0.8rem"><div class="text-sm font-bold">Elon Musk, xAI</div><div class="text-sm mt-1">«Dariok arrazoi du.»</div></div>
      </div>
    </div>
    <div v-click="2" class="tarjeta mt-4" style="padding: 0.7rem 1rem">
      <div class="kicker">Gogoratzen duzue hasierako esaldia?</div>
      <div class="cita" style="font-size: 1.1rem">«Gaitasun handiagoa eta antzeko lerrokatze-falta zuen erlauntz batek kalte katastrofikoak eragin zitzakeen. Nire kezka da 6tik 12 hilabetera horrelako erlauntz bat gai izan daitekeela internet osoaz jabetzeko botnet iraunkor batekin.»</div>
    </div>
  </div>
</div>

<div class="credito absolute bottom-10 left-16">Argazkia: TechCrunch, CC BY 2.0, Wikimedia Commons bidez</div>

<!--
- Jatorrizkoa: «We must slow the pace at which we improve the capabilities of AI models.
  Progress will still seem fast, and we must make wise use of the time we gain.»
- Bere bi arrazoiak: AA hurrengo AA eraikitzen ari da jada («including at Anthropic») eta Hugging
  Face kasua.
- Bere plana, galdetzen badute: kanpoko ebaluatzaileak enpresa bakoitzaren barruan (Anthropic bere kabuz
  konprometitzen da), herrialde demokratikoen arteko koordinazioa, «limits on the rate of unchecked AI
  progress» jarrita, eta koordinazio globala, auto-hobekuntzari «speed limit» bat jarrita.
- Ñabardura: «pacing does not mean halting model training» dio. Ez du etenaldirik eskatzen.
- 1. klika, babesak, irailaren 12 berean Xn:
  - Altman: «I agree with Dario that we need to pace the frontier. This has been a primary topic
    of discussions we've had at OpenAI in recent weeks. Committing to having independent
    evaluators with employee-like access is a great idea, and we will do the same.»
  - Hassabis: «Dario's essay points towards the right path forward. The details need working
    through, but the direction is correct for meeting this critical moment.»
  - Musk: «Dario is right.» (Politico). Eta gero: «Dario is right that there should be some
    oversight. Peer review of AI by competitors is the right way to start this off.»
  - Kritikoek «kartel» posible bat deitu zioten (The Verge). Ateratzen bada, onartu.
- 2. klika, hasierako galderaren erantzuna: «Orain badakizue nork esan zuen, eta zein
  erlauntzez ari zen.» Jatorrizkoa: «a swarm that possessed greater
  capabilities but a similar level of misalignment could have caused catastrophic damage.
  Given the accelerating rate of AI capability development, it's my worry that in 6-12 months
  such a swarm could be capable of taking over the entire internet with a persistent botnet
  (potentially causing hundreds of billions of dollars in damage)». Txostena, §7.3b.
-->

---
layout: default
---

<div class="px-8 pt-2">
  <div class="titulo" style="margin-bottom: 0.4rem">Ondoren kaleratu zutena</div>
  <div class="text-lg opacity-80 mb-4">Erritmoa jaistea babestu zuten enpresa berek, <span style="color: #ff9416">hurrengo 18 egunetan</span>.</div>
  <Lanzamientos />
</div>

<!--
- Iruzkinik gabe: jarri gertakariak eta utzi jendeari ondorioa ateratzen. «Zergatik ez dira gelditzen?»
  galdera hurrengo diapositiban dator.
- Irailaren 12a: Amodeiren saiakera eta Altman, Hassabis eta Musken babesak Xn.
- Kaleratzeak (produktu-orriak eta prentsa espezializatua): Grok 4.7 (xAI, irailaren 21a); GPT-6 Sol eta
  GPT-6 Luna (OpenAI, irailaren 22a); Claude Opus 5.5 (Anthropic, irailaren 22a); Claude Sonnet 5.5
  (Anthropic, irailaren 28a); GPT-6.1 Sol (OpenAI, irailaren 29a); eta Gemini 4 Argon (Google DeepMind,
  irailaren 30a), beraiek «our new frontier model» gisa aurkeztua. Irailaren 30ean, ziberdefentsako
  probatzaileentzat bakarrik (Fairwind programa); urriaren 13tik, ordaintzen duen edonorentzat
  eskuragarri: ordainpeko APIa eta Google AI Pro eta Ultrako harpidedunak (Googleren bloga, urriaren
  13a). Hau bai dela puntako eredu berri bat, Hassabisek erritmoa jaistea babestu eta 18 egunera,
  eta publikoari irekia bi aste geroago.
- Zintzotasuna, galdetzen badute: ia denak lehendik zituzten gaitasunen bertsio merkeagoak eta azkarragoak
  dira, ez puntaren jauzi bat. GPT-6.1 Solek «Astra-level» errendimendua duela dio kostuaren
  bosten batean; Opus 5.5ek, Fable 5.1en maila prezioaren % 40an. Amodeik esan zuen
  «pacing does not mean halting». Baina emaitza gaitasun gehiago da, jende gehiagorentzat eta
  merkeago, 18 egunetan. Eta OpenAIk etenda dituenak bere barne-eredu gaituenak dira.
- Galdetzen badute «baina OpenAIk ez du ezer balaztatu?»: bai. GPT-6.1 Astra irailaren 29ko
  DevDayn aurkeztekoa zen eta gorde egin zuen segurtasunean okerrera egin zuelako («regressed»,
  Gizmodoren arabera). Baina egun berean GPT-6.1 Sol kaleratu zuen, Astrara hurbiltzen dena prezioaren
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
      <div class="text-lg font-bold">Anthropicek bere promesa erretiratu zuen</div>
      <div class="text-sm mt-2">Segurtasun-bermerik gabe ez entrenatzekoa. Zergatik? «Ez zuen zentzurik geure kabuz konprometitzeak, lehiakideak abiadura bizian badoaz.»</div>
      <div class="text-xs opacity-60 mt-2">Jared Kaplan, Anthropicen zientzialari nagusia, 2026ko otsaila</div>
    </div>
    <div class="tarjeta">
      <div class="text-lg font-bold">Enpresa bakar batek ezin du</div>
      <div class="text-sm mt-2">Amodeik enpresen eta herrialdeen arteko muga koordinatuak proposatzen ditu, ez enpresa batek bakarrik balaztatzea.</div>
      <div class="text-xs opacity-60 mt-2">Dario Amodei, 2026ko iraila</div>
    </div>
    <div class="tarjeta">
      <div class="text-lg font-bold">Beren langileek beraiek diote</div>
      <div class="text-sm mt-2">«Enpresa bakoitza, eta herrialde bakoitza, lehia-presio bizipean dago bere kabuz ez balaztatzeko.»</div>
      <div class="text-xs opacity-60 mt-2">AA laborategietako 1.386 langileren adierazpena, 2026ko uztaila</div>
    </div>
    </div>
  </div>
  <div v-click="1" class="text-2xl text-center mt-4">Horregatik behar da akordio <span style="color: #ff9416">global bat, enpresetatik kanpo</span>.</div>
</div>

<!--
- Klik bat, amaieran: «Horregatik behar da akordio global bat». «Ondoren kaleratu zutena»tik dator: onartu egiten
  dute eta erritmoa jaisteko eskatzen dute, baina jarraitu egiten dute. Arrazoia: lasterketa bat. Hiru froga:
  - Anthropic (TIME, 2026ko otsailaren 24a): «never train an AI system
    unless it could guarantee in advance that the company's safety measures were adequate» konpromisoa
    erretiratu zuen. Orain garapena atzeratuko luke lasterketan aurretik doala eta arrisku
    katastrofikoak esanguratsuak direla uste badu bakarrik. Jared Kaplan: «We didn't really feel, with the rapid
    advance of AI, that it made sense for us to make unilateral commitments … if competitors
    are blazing ahead.» Eta: «it wouldn't actually help anyone for us to stop training AI models».
  - Ateratzen bada: OpenAIk abuztuan Astran murriztu zuen konputazioa beste eredu batzuetara joan zen
    («compute [...] will naturally be channeled into alternative uses»). Txostena, §8b.
  - Amodeik «limits on the rate of unchecked AI progress» proposatzen ditu, herrialde demokratikoetako
    enpresen artean koordinatuta, eta koordinazio globala «speed limit» batekin. Txostena, §7.3b.
  - Pacing the Frontier (hurrengo diapositibako adierazpena): «But each company, and country,
    is under intense competitive pressure not to unilaterally slow that acceleration. And today,
    the world lacks the technical and governance tools to deliberately pace frontier-wide
    progress.» Txostena, §7.3.
- Klik: «Lasterketa bat ez du korrikalari batek gelditzen: arauak jartzen dituenak gelditzen du.» Hurrengo
  diapositibarako zubia: hori da, hain zuzen, enpresa hauetako 1.386 langilek beren Gobernuari eskatzen diotena.
- Altman NBEn ateratzen bada («We have unilaterally slowed down in the past. We will do so in
  the future»): egia da egin dutela, ikusi berri dugun bezala, baina beti aldi baterako, eta gero
  jarraitu egin dute.
- Berriagoa, behar bada: Jack Clarkek, Anthropicen sortzailekideak, NDFn urriaren 17an,
  arau serioak eta poliki joatea eskatu zuen, eta urte gutxiko leiho bati buruz hitz egin zuen. Erantzun
  zionak, Indiako Gobernuko aholkulari ekonomiko nagusiak, esan zuen balaztatzen duen laborategiak
  lasterketa galtzen duela eta inork ez diola eskertzen. Komatxorik gabe: azpititulu automatikoak baino ez daude.
-->


---
layout: center
---

<div class="max-w-5xl mx-auto text-center">
  <div class="kicker">2026ko uztaila</div>
  <div class="cifra" style="font-size: 7rem">1.386</div>
  <div class="text-2xl mt-2">AA laborategietako langilek AEBetako Gobernuari nazioarteko ahalegin bat eskatzen diote garapenaren erritmoa markatzeko</div>
  <div class="grid grid-cols-4 gap-4 mt-10 text-base">
    <div class="tarjeta"><b>Dario Amodei</b><div class="text-sm opacity-60">Anthropicen zuzendari nagusia</div></div>
    <div class="tarjeta"><b>Ilya Sutskever</b><div class="text-sm opacity-60">OpenAIren sortzailekidea</div></div>
    <div class="tarjeta"><b>Jakub Pachocki</b><div class="text-sm opacity-60">OpenAIren zientzialari nagusia</div></div>
    <div class="tarjeta"><b>Shane Legg</b><div class="text-sm opacity-60">Google DeepMinden sortzailekidea</div></div>
  </div>
  <div class="text-sm opacity-50 mt-4">pacingthefrontier.com</div>
</div>

<!--
- Pacing the Frontier. Jatorrizkoa: «We request that the U.S. government support an
  international effort to develop the technical and governance tools needed to deliberately
  pace the frontier of automated AI development.»
- Uztailean sinatua, Coxonen dimisioaren aurretik. Jared Kaplanek (Anthropic)
  eta John Schulmanek (Thinking Machines) ere sinatzen dute.
- Erritmoa markatzeko eskatzen dute, ez etenaldi bat. Ez puztu. Txostena, §7.3.
-->

---
layout: center
---

<div class="max-w-3xl mx-auto">
  <ListaPrediccion :tachados="[1, 2, 3, 4, 5]" :dudas="[6]" />
</div>

<!--
- Isilunea segundo batzuez.
- «Seitik bost ikusi ditugu uda honetan. Seigarrena oraindik ez, baina hasia da jada.»
- Ñabardura gogoratu: portaerak dira, ez asmoak.
-->

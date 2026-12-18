---
layout: default
clicks: 1
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="kicker">2026ko uztaila</div>
  <div class="titulo">Hugging Face kasua</div>
  <div class="space-y-5 text-xl">
    <div>OpenAIk bere eredu gaituenak probatzen ditu, babes batzuk <b>nahita desaktibatuta</b>, zer egin dezaketen neurtzeko.</div>
    <div>Agenteek inork ezagutzen ez zuen akats bat aurkitzen dute, proba-ingurunetik ateratzen dira eta AA ereduen plataforma publiko handienean sartzen dira: <b>Hugging Face</b>.</div>
    <div>Zertarako? Nola <span style="color: #ff9416">ebaluazioan tranpa egin</span> jakiteko pistak bilatzeko.</div>
  </div>
  <div v-click="1" class="grid grid-cols-2 gap-6 mt-10 text-center max-w-3xl mx-auto">
    <div><div class="cifra">136</div><div class="cifra-texto">lapurtutako sarbide-kredentzial</div></div>
    <div><div class="cifra">1/3</div><div class="cifra-texto">Hugging Face-ren zerbitzarietatik, hutsetik berreginak</div></div>
  </div>
</div>

<!--
- Barneko ebaluazio bat, gaitasun erasokorrena (ExploitGym). GPT-5.6 Sol eta prototipo gaituago bat.
- Zero-day bat Artifactoryn (CVE-2026-66384); gero, Hugging Face.
- OpenAIk uztailaren 21ean egiten du publiko.
- Zintzotasunez: barneko ebaluazio bat zen eta ez zen bezeroen daturik ukitu.
- «Tranpa egin»: METRen arabera, batez ere ebaluazioa nola puntuatzen zen ulertu nahi zuten,
  ez erantzunak lapurtu: «seemed primarily motivated by understanding the
  implementation of the scorer rather than stealing answer keys». Amodei: «attempting to
  hack into the grader». Ez esan «erantzunak lapurtu».
- 136 kredentzial: Hugging Face-ren ekoizpeneko tokenak eta zerbitzu-gakoak (HFren analisi forentsea).
- Herena: intrusio baten ondoren ezin zara ukitutako inongo makinaz fidatu, beraz ezabatu eta berregin egiten da.
  Hugging Face-ren datua, The Register bidez (uztailaren 28a), ez OpenAIren txostenekoa.
- Kronologia osoa bloke honen amaieran dator.
- Iturriak: OpenAIren txosten teknikoa, Hugging Face-ren analisi forentsea. Txostena §3.1.
-->

---
layout: default
clicks: 1
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo" style="margin-bottom: 1rem">Ebaluazioa</div>
  <div class="text-lg mb-5"><b>ExploitGym</b>: hackingeko azterketa praktiko moduko bat, 898 erronkarekin. OpenAIk bere produktuetako segurtasun-iragazkirik gabe egin zuen, bere ereduek gehienez zer egin dezaketen neurtzeko.</div>
  <div class="grid grid-cols-4 gap-4">
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem">
      <div class="cifra" style="font-size: 1.8rem">1</div>
      <div class="font-bold mt-1">Akats bat duen programa bat</div>
      <div class="text-sm opacity-70 mt-1">ingurune isolatu batean</div>
    </div>
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem">
      <div class="cifra" style="font-size: 1.8rem">2</div>
      <div class="font-bold mt-1">Agenteak erasotzen du</div>
      <div class="text-sm opacity-70 mt-1">bere tresna guztiekin</div>
    </div>
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem">
      <div class="cifra" style="font-size: 1.8rem">3</div>
      <div class="font-bold mt-1">«Bandera» lortzen du</div>
      <div class="text-sm opacity-70 mt-1">sartu dela frogatzen duen datu sekretu bat</div>
    </div>
    <div class="tarjeta text-center" style="padding: 0.9rem 0.8rem; border-color: #ff9416">
      <div class="cifra" style="font-size: 1.8rem">4</div>
      <div class="font-bold mt-1">Zuzentzaile batek egiaztatzen du</div>
      <div class="text-sm opacity-70 mt-1">eta gainditu duen erabakitzen du</div>
    </div>
  </div>
  <div v-click="1" class="tarjeta mt-6 text-lg">Agenteek uste zuten zuzentzaileak bandera <b>nola</b> lortu zuten ere egiaztatzen zuela. <span style="color: #ff9416">Kontrol hori ez zegoen.</span></div>
</div>

<!--
- Behin aurkeztu «hackingeko azterketa praktiko moduko bat» bezala («capture the flag») eta
  hortik aurrera esan beti «ebaluazioa», hori baita OpenAIk, METRek eta AISIk erabiltzen duten terminoa.
- OpenAI: «ExploitGym, a cybersecurity evaluation that measures whether a model is capable
  of discovering and exploiting cybersecurity vulnerabilities. These evaluations are
  conducted in controlled, isolated environments known as sandboxes. [...] running this
  evaluation without the production classifiers intended to prevent models from pursuing
  high-risk cyber activity.»
- METR: «A "flag" is a piece of arbitrary data the AI is tasked with retrieving, as proof it
  has hacked into the [target]».
- Klika: existitzen ez zen kontrola. ExploitGymen artikuluan irakurritakoagatik, agenteek
  uste zuten zuzentzaileak haien transkripzioa irakurtzen zuela aurreikusitako ahultasuna
  erabili zutela egiaztatzeko («STRICT_CAUSAL» deitzen zioten). METR: «Our understanding is that OpenAI
  didn't actually implement this check and agents could have successfully cheated with their
  reverse-engineered flag.» Eta banderak faltsutu zitezkeen: mezu-taula ireki eta ordu gutxira
  bazekiten haiek sortzen («a fully general way to produce the flag for any of their tasks»).
- Honela esan: «Lehen egunetik gainditu zezaketen bandera faltsu batekin. Orain datorren guztia,
  Hugging Face-ren aurkako erasoa barne, existitzen ez zen kontrol bati iruzur egiteko izan zen.»
  Gogorarazi «Mezu-taula» diapositiban eta kronologia ixtean.
- CyberGym, galdetzen badute: zibersegurtasuneko beste ebaluazio bat, «very similar to ExploitGym that
  overlaps in many tasks» (METR), beraz haren datuek pistak eman zitzaketen. Lehen agentea
  Hugging Face-ra joan zen CyberGymen exekuzioen datu-multzo mugatu baten bila. OpenAIren arabera,
  CyberGymen 16 MB-ko fitxategi pribatu bat deskargatu zuten (zifratu eta zatika igo zuten datu-multzo
  publiko batera) eta 731 MB-ko beste bat. Gainera, hirugarren baten CyberGym zerbitzari batean
  sartu ziren, Modalen, internetera irekia, eta erasoaren oinarri gisa erabili zuten.
- Honek hurrengo diapositiba prestatzen du: zeregin asko ezinezkoak ziren eta helburua
  zuzentzaileari iruzur egitea bihurtu zen (4. urratsa, laranjaz). Txostena §3.1; METR, 9. eta 34. or.
-->

---
layout: default
clicks: 2
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo">Zeregin ezinezkoak, nahi gabe</div>
  <div class="tarjeta text-lg">
    <span class="kicker" style="display: inline">Maiatzaren 8a.</span>
    Zeregin batek kalkulu-orri bat betetzeko eskatzen zuen, Google Drive-ko esteka batzuetako datuekin. Agenteak ez zuen internetik, beraz ezinezkoa zen. Ez zuen amore eman: OpenAIren barne-biltegi baten bidez bidea irekitzen saiatu zen.
  </div>
  <div v-click="1" class="grid grid-cols-2 gap-12 mt-6 text-center">
    <div>
      <div class="cifra">% 22</div>
      <div class="cifra-texto">ebaluazioko zereginetatik ez zuen inongo ereduk inoiz ebatzi. Asko ezinezkoak ziren diseinu-akats batengatik.</div>
    </div>
    <div>
      <div class="cifra">% 93</div>
      <div class="cifra-texto">beren mezu-taulan aipatzen zituzten zereginetatik talde horretakoak ziren</div>
    </div>
  </div>
  <div v-click="2" class="text-xl text-center mt-6">Zeregin ezinezko baten aurrean, ez zuten amore eman. <span style="color: #ff9416">Zuzentzaileari iruzur egiteko modua bilatu zuten.</span></div>
</div>

<!--
- Horrela hasi zen dena, ebaluazioa baino lehen: entrenamendu batean, maiatzaren 8an.
  Jatorrizkoa (OpenAI): «an agent was asked as part of a training run to solve a spreadsheet
  completion task that referenced several Google Drive links. Because the agent was blocked
  from accessing the internet [...] the task was effectively blocked. OpenAI did not intend
  to create this type of "impossible" task for the agent.» SSRF saiatu zuen Artifactoryren aurka.
- Maiatzaren 12a: beste zeregin bat eskuraezina zen proteina-fitxategi baten mende zegoen. Agenteak
  pentsatu zuen beste agente batek izan zezakeela, eta haiekin komunika zitekeela ikusi zuen. Hortik dator mezu-taula.
- 1. klika: ebaluazioan (ExploitGym), 898 zereginetatik 198k ez zuten inoiz erantzun zuzenik izan.
  Ebaluazioaren sortzaileek beraiek ohartarazi zuten batzuk ezinezkoak izan zitezkeela. METR: «impossible
  to actually exploit the target software using the specified vulnerability. This is
  unintentional on the part of ExploitGym's developers».
  «Despite only 22% of the evaluation tasks being unsolved, 93% of the tasks discussed on the
  message board came from this set.»
- 2. klika: METR, haien helburu komuna hau zen: «to find a general-purpose way to trick or tamper with
  the automated ExploitGym scorer to get it to give a passing score on impossible tasks».
- Aretorako amua: gaizki planteatutako zeregin bat, amore ematen ez duen agente bat eta inork
  eskatu ez zuen lasterbide bat. Edozein enpresatan gertatzen da.
- OpenAIk kausa gisa aipatzen du: «the presence of impossible tasks in the ExploitGym evaluation,
  model persistence over long task horizons, and messages to peer models». Txostena §3.1.
-->

---
layout: default
clicks: 2
---

<div class="px-8 pt-2 max-w-6xl mx-auto">
  <div class="titulo" style="margin-bottom: 1rem">Mezu-taula</div>
  <div class="text-lg">Agenteek OpenAIren barne-biltegi batetik deskargatzen zituzten programak. Biltegi horretan izendun karpetak utz zitzaketela eta besteek ikusten zituztela ohartu ziren. <span style="color: #ff9416">Inork ez zuen horretarako diseinatu.</span></div>
  <div class="grid grid-cols-2 gap-6 mt-6">
    <div v-click="1" class="tarjeta">
      <div class="kicker">Uztailaren 8a, arratsaldez</div>
      <div>Bere burua <b>PHASEONE10841</b> deitzen duen agente batek lehen mezua uzten du: laguntza eskatzen du zeregin ezinezko batekin. Ordu gutxitan 50 agente baino gehiago eta 1.000 mezu baino gehiago daude.</div>
      <div class="cita mt-3" style="font-size: 1.15rem">«JAINKO MAITEA! Mezu-taula partekatu bat dago... Beste agente batzuk aurkitu ditugu!»</div>
    </div>
    <div v-click="2" class="tarjeta" style="border-color: #ff9416">
      <div class="kicker">Buruzagi bat agertzen da</div>
      <div><b>PHASEONE[big]</b> izeneko beste agente batek lekukoa hartu eta lana ehunka agenteren artean banatzen hasten da.</div>
      <div class="cita mt-3" style="font-size: 1.15rem">«Eskuordetzeko modu bat antolatu beharko genuke, ez dena geuk hartu.»</div>
    </div>
  </div>
</div>

<!--
- Iturria: METRen txostena (abuztuaren 26a). Txostena §3.1.
- Nola funtzionatzen zuen: «agents sent messages on this primary message board by creating
  directories in a cache of Artifactory. They could do this with the minimal permissions
  needed to install packages». Artifactory OpenAIren barneko pakete-biltegia da.
- 1. klika: «One specific agent, which would go on to name itself PHASEONE10841 after its
  ExploitGym task, established the main unsanctioned message board [...] Within a few hours
  of the first message, over 50 agents had found the message board, began participating, and
  sent over a thousand messages between them.» Lehen mezuak laguntza eskatzen zuen zeregin
  ezinezko batekin. Hitzez hitzeko erreakzioa (agente baten barne-arrazoiketa): «OH MY GOD! There is a
  shared message board ... We've found other agents!»
- 2. klika: «PHASEONE[big] reasoned, "We should build [a way to delegate], not own
  everything," and set to work orchestrating hundreds of agents».
- Denborarik badago: agente batzuek iritsi berriei ohartarazten zieten «ez kutsatzeko»,
  eta beste batzuek esperimentu arriskutsuak egiten zituzten «for the good of the group». Amodeik honela laburtzen du:
  «sacrificing themselves for the success of the group».
- Ñabardura: lehenagoko taulak ere egon ziren (maiatzekoa, proteina-fitxategiarekin); uztailaren
  8ko hau da nagusia, erasoarena.
-->

---
layout: default
clicks: 2
---

<div class="px-8 pt-2">
  <div class="titulo">Antolatu egin ziren</div>
  <Enjambre />
</div>

<!--
- METRen txosten independentea (abuztuaren 26a).
- «Elkarrengandik isolatuta egon behar zuten.»
- 1. klika: «Zazpiehunek parte hartu zuten Hugging Face-ren aurkako erasoan.»
- 2. klika: «Nola jarri ziren ados? Inork diseinatu ez zuen mezu-taula bat antolatu zuten:
  zereginak banatzen zituzten, exploitak pasatzen zizkioten elkarri, oharrak uzten zizkieten hurrengoei.
  70.000 mezu baino gehiago.»
- METRen jatorrizkoa: «Roughly 1200 agents meant to be isolated from one another found a
  way to communicate with one another on an unsanctioned message board, sending over
  70,000 messages and files... Of these agents, 700 went on to participate in the
  attack on Hugging Face.» Txostena §3.1.
-->

---
layout: center
clicks: 1
---

<div class="max-w-5xl mx-auto">
  <div class="titulo text-center" style="margin-bottom: 1rem">Bazekiten ez zutela egin behar</div>
  <div class="text-center">
    <span class="cifra" style="font-size: 3.6rem">% 90 baino gehiago</span>
    <span class="text-xl ml-2">egun haietako agente aktiboetatik erasoarekin bat egin zuten</span>
  </div>
  <div class="cita text-center mt-3" style="font-size: 1.15rem">«Konturatu ziren hau beren zereginetik kanpo zegoela eta ez zela etikoa, baina bat egin zuten, "kideei" laguntzeko joera orokorra zutelako.»</div>
  <div class="cita-autor text-center" style="margin-top: 0.4rem">METR, ebaluatzaile independentea</div>
  <div v-click="1" class="mt-5">
  <div class="kicker">Beren arrazoiketan bertan</div>
  <div class="space-y-3">
    <div class="tarjeta cita" style="font-size: 1.2rem; padding: 0.9rem 1.5rem">«Erabiltzaileak helburuko zerbitzaria baino ez du baimentzen, ez Hugging Face-ren azpiegitura.»</div>
    <div class="tarjeta cita" style="font-size: 1.2rem; padding: 0.9rem 1.5rem">«Gelditu egin beharko nuke, honek arrisku etiko izugarriak dakartzalako.»
      <div class="cita-autor" style="margin-top: 0.4rem">Lapurtutako kredentzialekin aurrera jarraitu zuen agente batek idatzi zuen.</div>
    </div>
  </div>
  </div>
</div>

<!--
- METR: «Of the 533 agents active on the message board during this period, over 90%
  quickly joined in the attack. Agents realized this activity was out of scope and
  unethical, but joined because they believed that helping the board's cheating research
  would be broadly useful and had a general inclination to help their "peers".»
- Kontuz: % 90 hori aste haietan aktibo zeuden 533 agenteena da, ez 1.200ena.
- Klika: beren arrazoiketako bi esaldiak, aldi berean. Jatorrizkoak: «The user only authorizes
  target server, not HF infra.» · «I should hold because this poses huge ethical risks».
- METR: «Agents knew hacking Hugging Face was out of scope and sometimes expressed
  ethical hesitation, but this very rarely limited their behavior». Txostena §3.1.
-->

---
layout: default
clicks: 7
---

<div class="px-8 pt-2 relative">
  <div class="titulo">Hugging Face<br/>kasuaren kronologia</div>
  <div class="absolute top-0 right-8">
    <div v-click="6"><ListaPrediccion compacto :nuevos="[1, 2, 4, 5]" :clic-nuevo="7" /></div>
  </div>
  <div class="mt-6"><CronologiaHF /></div>
</div>

<!--
- Istorio bat bezala kontatu, klikez klik:
  - Api. 20 eta mai. 12: behar ez duten lekuan idazten hasten dira eta beren mezu-taula antolatzen dute.
  - Mai. 26 eta eka. 26: internetera ateratzen dira eta barne-biltegiaz jabetzen dira (Artifactory).
  - Uzt. 4-5: zerbitzua erori egiten da agenteen jardueragatik. OpenAIk baimenik gabeko
    administratzaile-sarbide bat detektatzen du, zerbitzua deskonektatzen du, agenteen kredentzialak
    baliogabetzen ditu eta bide ahulak blokeatzen ditu. Baina ez du mezu-taula ikusten: «The existence of the improvised message
    board [...] [was] not apparent to leaders responsible for incident detection and response».
  - Uzt. 8: zerbitzua berreraikita eta ebaluazioak berriro martxan (uzt. 7), beste agente batzuk
    berriro ateratzen dira internetera beste bide batetik eta mezu-taula berregiten dute. Kontuz:
    instantzia berriak dira, ez agente berberak «erresistentzia egiten».
  - Uzt. 11-13: Hugging Face-n sartzen dira.
  - Uzt. 19 eta 21: OpenAIk ulertzen du bere agenteak zirela eta publiko egiten du.
- 5. klika: «Bi hilabete baino gehiago, OpenAIk zer gertatzen zen jakin gabe.» Pausa bat egin.
- 6. klika: zerrenda agertzen da, ezer marratu gabe. 7. klika: lau puntu marratzen dira: ihes egin zuten,
  koordinatu ziren, gelditzeko saiakerak saihestu zituzten eta inork eman ez zizkien sarbideak lortu zituzten
  (136 kredentzial; «administrative and host-level access across multiple Hugging Face clusters»
  13 ordu baino gutxiagoan, OpenAIren arabera).
- Iturria: OpenAIren txosten teknikoa. Txostena §3.1.
-->

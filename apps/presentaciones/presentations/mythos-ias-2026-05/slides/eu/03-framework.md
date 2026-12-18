---
layout: section
class: text-center
---

<!--
Beat 3, Aldatu zen framework-a (7 min). Egiturazko jakin-mina.
Aretoa eredu bat ikusten hasten da. EZ editorializatu, aipatu eta utzi.
"Nik ez dizuet esaten horretaz zer pentsatu. Datuak erakusten dizkizuet."
-->

# 2. geruza
## Aldatu zen framework-a

<!--
AHOTSA:
"Bigarren geruza. Anthropicek framework bat du bere ereduen arriskua sailkatzeko.
Responsible Scaling Policy deitzen dio, RSP. Eskalatze Arduratsuaren Politika.

Kontatuko dizuet zer gertatu zen framework horrekin Mythosen aurretik."

OHARRAK:
- Goiburu-diapositiba. ~10 s.
- Beat 2 baino tonu analitikoagoa. Ikertzaile modua.
-->

---
layout: default
---

<div class="max-w-5xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-1" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Jarraitu aurretik, zer da ASL bat
  </div>
  <div class="text-3xl font-bold mb-2" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    AI Safety Level
  </div>
  <div class="text-sm opacity-70 mb-4" style="font-family: 'Roboto Slab', serif; font-style: italic">
    Anthropicek bere ereduen arriskua sailkatzeko erabiltzen dituen bost mailak.
  </div>
  <div class="space-y-2 text-sm" style="font-family: 'Montserrat', sans-serif">
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-1</div>
      <div class="opacity-90">Arrisku neurgarririk gabe. <span class="opacity-60">Egungo mugaren aurreko sistemak.</span></div>
    </div>
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-2</div>
      <div class="opacity-90">Mugako gaitasunak, arrisku mugatua. <span class="opacity-60">Claude 3.5 edo GPT-4 bezalako ereduak: oso gaitasun handikoak, baina tresna onak dituen giza aditu baten aldean abantaila erabakigarririk gabe.</span></div>
    </div>
    <div class="flex items-baseline gap-4 p-3 rounded-lg" style="background: rgba(255, 148, 22, 0.12); border-left: 4px solid #ff9416">
      <div class="font-bold flex-shrink-0 w-20" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-3</div>
      <div>
        <span class="font-semibold">Laguntza esanguratsua prestakuntza teknikorik gabeko pertsonei</span>
        <span class="opacity-80"> arma kimikoak, biologikoak, erradiologikoak edo nuklearrak (CBRN) sortzeko. Edo zibereraso autonomoak egiteko.</span>
        <div class="text-xs opacity-70 mt-1 italic">Opus 4.6 maila honetan hedatu zen.</div>
      </div>
    </div>
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-4</div>
      <div class="opacity-90">Laguntza esanguratsua estatuei beren CBRN programetan. <span class="opacity-60">Edo AAren ikerketa automatizatzeko gaitasuna: eredua bere burua hobetzen, gizakirik gabe begiztan.</span></div>
    </div>
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-5</div>
      <div class="opacity-90">Gizakienak baino nabarmen handiagoak diren gaitasunak. <span class="opacity-60">Sistemaren gaineko giza kontrola galtzea hipotetikoa izateari uzten dion atalasea.</span></div>
    </div>
  </div>
  <div class="mt-3 text-xs opacity-50 text-center" style="font-family: 'Montserrat', sans-serif">
    Anthropicek definitu eta bere buruari esleitutako framework-a. Ez da inongo erregulatzaileren estandarra.
  </div>
</div>

<!--
AHOTSA:
"Jarraitu aurretik, ohar azkar bat. Zer da ASL bat?

ASL AI Safety Level-en siglak dira, AAren Segurtasun Maila. Anthropicek, duela gutxi arte,
bere ereduen arriskua sailkatzeko erabiltzen zuen framework-a da.
Bost maila. Azkar irakurriko ditut; batez ere hirugarrena gogoratzea merezi du."

[Diapositibaren irakurketa, poliki, barneratu dadin]

"Lehen maila: arrisku neurgarririk gabe. Egungo mugaren aurreko sistemak.

Bigarren maila: mugako gaitasunak, arrisku mugatua. Hemen bizi izan dira
Claude 3.5 edo GPT-4 bezalako ereduak. Oso gaitasun handikoak, bai, baina tresna onak
dituen giza aditu baten aldean abantaila erabakigarririk gabe.

Hirugarren maila, gogoratu beharrekoa: laguntza esanguratsua prestakuntza teknikorik
gabeko pertsonei arma kimikoak, biologikoak, erradiologikoak edo nuklearrak sortzeko. CBRN.
Edo zibereraso autonomoak egiteko. Opus 4.6, Mythosen aurreko eredua,
maila honetan hedatu zen. Horrek esan nahi du Anthropicek onartzen duela bere ereduak,
produkzioan, uplift-a eman diezaiokeela prestakuntza zientifikorik gabeko norbaiti
suntsipen handiko arma bat fabrikatzeko.

Laugarren maila: laguntza esanguratsua estatuei beren CBRN programetan. Edo AAren
ikerketa automatizatzeko gaitasuna. Azken hori da eredua bere burua hobetzen duen
eszenatokia, gizakirik gabe begiztan.

Bosgarren maila: gizakienak baino nabarmen handiagoak diren gaitasunak. Anthropicek
sistemaren gaineko giza kontrola galtzea hipotetikoa izateari uzten dion atalase
gisa definitzen du."

[Etena]

"Beste gauza bat, behe-behean. Framework hau Anthropicek definitzen du. Anthropicek
esleitzen du. Ez da inongo erregulatzaileren estandarra. Enpresak bere burua
aztertzen du.

Kontuan izan batez ere ASL-3, Anthropicek Opus 4.6ri esleitu ziona.
Goazen hurrengo diapositibara."

OHARRAK:
- Diapositiba pedagogikoa, ~90 segundo. Aretoak behar du datorrena ulertzeko.
- Gizarte zibilarentzat sinplifikatutako definizioak, baina daturik
  kezkagarrienera seinalatuz: CBRN esplizitua ASL-3n, ereduaren autohobekuntza ASL-4n,
  kontrol-galera ASL-5en.
- Nabarmendu ASL-3 bisualki, hurrengo diapositibetan agertzen den erreferentzia
  delako (Opus 4.6 vs Mythos).
- Itxiera-esaldi gakoa: autoerregulazio-framework-a, ez araudi-estandarra.
  Botere-asimetria lurreratzen du.
- Q&A-n norbaitek xehetasuna galdetzen badu: hauek RSP v2.x-en definizioak dira.
  RSP v3.0n (hurrengo diapositiban datorrena), Anthropicek
  terminologia erretiratu du, baina bereizketa kontzeptualak hor jarraitzen dute.
-->

---
layout: center
class: text-center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-12" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    "AI Safety Level" terminoaren aipamenak
  </div>
  <div class="grid grid-cols-2 gap-12 items-center">
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        Opus 4.6ren system card-a
      </div>
      <div class="text-xs opacity-40 mb-3" style="font-family: 'Montserrat', sans-serif">
        2026ko otsaila
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        61
      </div>
    </div>
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        Mythosen system card-a
      </div>
      <div class="text-xs opacity-40 mb-3" style="font-family: 'Montserrat', sans-serif">
        2026ko apirila
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        3
      </div>
    </div>
  </div>
  <div class="mt-12 text-base opacity-50 italic" style="font-family: 'Roboto Slab', serif">
    Enpresa bera. Dokumentu mota bera. Bi hilabeteko aldea.
  </div>
</div>

<!--
AHOTSA:
"Opus 4.6ren system card-a irekitzen baduzue, aurreko eredua, otsailean kaleratua,
eta 'AI Safety Level' terminoa bilatzen baduzue, hirurogeita bat aipamen aurkituko dituzue.

Mythosen system card-a irekitzen baduzue, hiru aurkituko dituzue."

[2 segundoko etena]

"Enpresa bera. Dokumentu mota bera. Bi hilabeteko aldea. Hiru agerraldi
hirurogeita baten ordez."

OHARRAK:
- Zifra kuantifikagarria eta erreproduzigarria (nik grep-ekin egiaztatu nuen).
- Ez editorializatu. Aretoak atera dezala bere ondorioa.
- ~1 minutu.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-1">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    System card bakoitzaren abstract-a
  </div>
  <div class="grid grid-cols-2 gap-6">
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05); border: 1px solid rgba(255, 148, 22, 0.2)">
      <div class="text-sm font-bold mb-2" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        OPUS 4.6, 2026KO OTSAILA
      </div>
      <blockquote class="text-sm leading-relaxed" style="font-family: 'Roboto Slab', serif">
        Hemen deskribatutako probetan oinarrituta,
        Claude Opus 4.6 hedatu dugu
        <span style="color: #ff9416; font-weight: 700; background: rgba(255, 148, 22, 0.15); padding: 2px 4px; border-radius: 3px">
          AI Safety Level 3 Deployment and Security Standard
        </span> delakoaren pean.
      </blockquote>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.05); border: 1px solid rgba(148, 163, 184, 0.2)">
      <div class="text-sm font-bold mb-2" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        MYTHOS, 2026KO APIRILA
      </div>
      <blockquote class="text-sm leading-relaxed" style="font-family: 'Roboto Slab', serif">
        Claude Mythos Preview-ren gaitasunen hazkunde handiak
        publiko orokorrarentzat eskuragarri ez jartzea erabakitzera eraman gaitu.
        Horren ordez, partner talde mugatu batekin zibersegurtasun
        defentsiboko programa baten barruan erabiltzen ari gara.
      </blockquote>
      <div class="mt-2 text-xs opacity-50 italic" style="font-family: 'Montserrat', sans-serif">
        Ez dago AI Safety Level-i buruzko esaldi paralelorik.
      </div>
    </div>
  </div>
  <div v-click class="mt-6">
    <div class="text-xs uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
      Mythosen system card-ak berak azaltzen du
    </div>
    <blockquote class="text-base leading-relaxed pl-5" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
      Gure RSPren aurreko bertsioetan, zehaztu behar genuen ea eredu bakoitzak
      mehatxu-eredu jakin baterako
      <span class="opacity-60 line-through">"AI Safety Level"</span>
      jakin bati lotutako arintzeak behar zituen.
      <span class="font-semibold" style="color: #ff9416">
        RSP v3.0 bertsioan, jada ez dugu "AI Safety Levels" terminoa erabiltzen
        atalase horietarako.
      </span>
    </blockquote>
    <div class="mt-2 text-xs opacity-50 pl-5 italic" style="font-family: 'Montserrat', sans-serif">
      "We no longer use the term 'AI Safety Levels' for these thresholds." · Mythos system card §2.1.1
    </div>
  </div>
</div>

<!--
AHOTSA (klik bidezko agerpenarekin):

[Hasieratik ikusgai: bi abstract-ak, side by side]

"Hau hobeto ikusten da bi dokumentuen abstract-etan.

Opus 4.6ren abstract-ean, esaldi literala: 'Claude Opus 4.6 hedatu dugu
AI Safety Level 3 Deployment and Security Standard delakoaren pean'. Sailkapen bat
markoaren barruan. ASL-3.

Mythosen abstract-ean, esaldi paraleloa: 'gaitasunen hazkunde handiak publiko
orokorrarentzat eskuragarri ez jartzea erabakitzera eraman gaitu'. Erabaki bat, ez
sailkapen bat. Markoaren barruko sailkapena ez da agertzen."

[2 segundoko etena]

"Zergatik desagertzen da?"

[KLIK, azalpen-aipua agertzen da behean]

"Mythosen system card-ak berak azaltzen du. Hamabosgarren orrialdea, bi puntu bat atala.
Hitzez hitz aipatzen dut:

'Gure RSPren aurreko bertsioetan, zehaztu behar genuen ea eredu bakoitzak mehatxu-eredu
jakin baterako AI Safety Level jakin bati lotutako arintzeak behar zituen. RSP v3.0
bertsioan, jada ez dugu AI Safety Levels terminoa erabiltzen atalase horietarako.'"

[2 segundoko etena]

"Anthropicek erretiratu egin du, bere hitza, bere ereduak sailkatzeko erabiltzen
zuen terminologia. Berak dio."

OHARRAK:
- Klik bidezko agerpena: setup-a (abstract paraleloak) + "zergatik?" galdera ahoz +
  erantzuna system card-etik bertatik zuzenean ematen duen klika.
- "AI Safety Level" marratuta beheko blokean, terminoaren erretiratzearen irudia.
- Side-by-side bisual indartsua abstract-entzat; hitzez hitzeko aipua ixteko.
- ~2 min guztira.
-->


---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-6" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Noiz aldatu zen framework-a
  </div>
  <div class="space-y-1">
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        2026KO OTSAILA
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        Anthropicek <span class="font-semibold">RSP v3.0</span> hartzen du; framework-ak "AI Safety Levels" terminoa uzten du.
      </div>
    </div>
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        2026KO OTSAILA
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        <span class="font-semibold">Opus 4.6</span> kaleratzen da, aurreko markoaren arabera sailkatuta: ASL-3.
      </div>
    </div>
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(255, 148, 22, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        2026KO APIRILA
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        Anthropicek <span class="font-semibold">RSP v3.1</span> bertsiora eguneratzen du.
      </div>
    </div>
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(255, 148, 22, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        2026KO APIRILA
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        <span class="font-semibold">Mythos</span> kaleratzen da: RSP berriarekin argitaratutako lehen system card-a.
      </div>
    </div>
  </div>
  <blockquote class="mt-8 text-lg italic pl-6" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
    "This determination involves judgment calls."
    <div class="text-sm opacity-70 mt-2 not-italic">
      Zehaztapen honek irizpidezko erabakiak dakartza.
    </div>
  </blockquote>
</div>

<!--
AHOTSA:
"Kronologia osoa.

2026ko otsaila: Anthropicek bere Responsible Scaling Policy-ren 3.0 bertsioa hartzen du.
Hilabete berean, Opus 4.6 kaleratzen dute, oraindik aurreko markoaren arabera sailkatuta, ASL-3 gisa.

2026ko apirila: Anthropicek framework-a 3.1 bertsiora eguneratzen du. Hilabete berean,
Mythos kaleratzen dute, RSP berriarekin argitaratutako lehen system card-a. Eta bertan, ASL
jada ez da atalaseetarako erabiltzen.

Eta RSP berriak berak beste zerbait dio. Arriskuaren zehaztapena bitarra izateari uzten dio,
'atalasea gurutzatzen duzu ala ez', eta bihurtzen da, Anthropicen esaldia hitzez hitz, 'irizpidezko
erabaki bat'."

[2 segundoko etena]

OHARRAK:
- Kronologia bisuala. Denborazko kointzidentzia dokumentatuta dago.
- "Judgment calls" ingelesez, itzulpena azpian; aldaketaren esaldi gakoa.
- ~1,5 minutu.
-->

---
layout: center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-6" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Eta RSP berriak honela definitzen du "arrisku katastrofikoa"
  </div>
  <blockquote class="text-xl leading-relaxed pl-6 mb-6" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
    Eredu aurreratuenetatik datozen eskala handiko kalteen arrisku aurreikusgarri
    eta materialak, honako hauek barne, baina ez horietara mugatuta:
  </blockquote>
  <div class="grid grid-cols-2 gap-6 mt-6">
    <div class="text-center p-6 rounded-lg" style="background: rgba(255, 148, 22, 0.1); border: 1px solid rgba(255, 148, 22, 0.3)">
      <div style="font-size: 5rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        50+
      </div>
      <div class="text-base mt-2 opacity-90" style="font-family: 'Montserrat', sans-serif">
        heriotza gertakari bakar batean
      </div>
    </div>
    <div class="text-center p-6 rounded-lg" style="background: rgba(255, 148, 22, 0.1); border: 1px solid rgba(255, 148, 22, 0.3)">
      <div style="font-size: 5rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        $1B+
      </div>
      <div class="text-base mt-2 opacity-90" style="font-family: 'Montserrat', sans-serif">
        finantza-kalteetan
      </div>
    </div>
  </div>
  <div class="mt-8 text-sm opacity-50 italic" style="font-family: 'Roboto Slab', serif">
    Atalase horien azpitik, ez da "catastrophic risk" kategorian sartzen.
  </div>
</div>

<!--
AHOTSA:
"Eta RSP berriak honela definitzen du 'arrisku katastrofikoa'. Bere definizioa aipatzen dut:
'eredu aurreratuenetatik datozen eskala handiko kalteen arrisku aurreikusgarri eta
materialak, honako hauek barne, baina ez horietara mugatuta: berrogeita hamar heriotza
baino gehiago gertakari bakar batean, edo mila milioi dolar finantza-kalteetan'.

Berrogeita hamar heriotza. Edo mila milioi dolar.

Atalase horien azpitik, ez da arrisku katastrofikoaren kategorian sartzen
bere framework berrian."

[2 segundoko etena]

OHARRAK:
- Datu deigarria. Aretoa prozesatzen geratzen da: "itxaron, 49 heriotza ez da
  ofizialki katastrofikoa?".
- "Honako hauek barne, baina ez horietara mugatuta": Anthropicek atea irekita uzten du
  beste irizpide batzuetarako. Ez editorializatu.
- ~1,5 minutu.
-->

---
layout: center
class: text-center
---

<div class="max-w-3xl mx-auto px-8">
  <div class="text-2xl leading-relaxed font-light" style="font-family: 'Roboto Slab', serif">
    Badugu
    <div class="my-3"><span style="color: #ff9416; font-weight: 700">kualitatiboki berria den eredu bat</span>,</div>
    <div class="my-3">Anthropicek aitortutako <span style="color: #ff9416; font-weight: 700">lerrokatze-paradoxa</span> bat,</div>
    <div class="my-3">eta justu garaiz <span style="color: #ff9416; font-weight: 700">aldatzen den neurketa-framework</span> bat.</div>
  </div>
  <div class="mt-12 text-2xl font-semibold" style="font-family: 'Montserrat', sans-serif">
    Nola kudeatzen dute hedapena?
  </div>
</div>

<!--
AHOTSA:
"Egin dezagun balantzea.

Badugu kualitatiboki berria den eredu bat, ahultasunak aurkitu eta ustiatzeko gai,
egungo ebaluazioek jada neurtzen ez duten abiaduran.

Badugu Anthropicek berak aitortutako lerrokatze-paradoxa bat: eredurik ondoen
lerrokatua eta, aldi berean, arriskutsuena, haiek diotenez, gaitasunen erritmoagatik.

Eta badugu justu garaiz aldatzen den neurketa-framework bat: arrisku mota hau
sailkatzeko erabiltzen zen terminologia erretiratu egin da, eta haren ordez
datozen atalaseak 'irizpidezko erabakiak' dira orain.

Hiru geruza. Hurrengo galdera logikoa hau da:

Nola kudeatzen dute eredu honen hedapena?"

[Zuzeneko trantsizioa Beat 4ra]

OHARRAK:
- Laburpena + Beat 4rako zubia.
- "Justu garaiz", nahita aukeratutako esaldia; susmoa planteatzen du baieztatu gabe.
  Aretoak osatzen du.
- ~1 minutu.
-->

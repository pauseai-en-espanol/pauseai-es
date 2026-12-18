---
layout: center
---

<!--
Beat 1, Zer da Mythos (8 min). Beat 0-ren minimalismo zinematografikoaren
ondoren, beat hau modu pedagogikoan doa: orientazioa, masa faktikoa,
zehatza agregatua baino lehen. EZ sartu asimetriaren frame-a hemen.

Beat 1 bug zehatzarekin irekitzen da zuzenean, sarrera-diapositiba errepikakorrik gabe.
Ahotsak egiten du Beat 0tik beat honetarako zubia diapositiba erakutsi aurretik.
-->

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    CVE-2026-4747
  </div>
  <div class="text-6xl font-black mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; line-height: 1.05">
    17 urteko akats bat<br/>FreeBSDn
  </div>
  <div class="space-y-4 text-xl leading-relaxed" style="font-family: 'Montserrat', sans-serif">
    <div>
      Zerbitzu honetan dago: <span style="color: #ff9416; font-weight: 600">NFS</span>,
      fitxategiak sarean partekatzen dituena.
    </div>
    <div>
      Zerbitzariaren kontrol osoa hartzeko aukera ematen dio,
      <span class="font-semibold">root, autentifikaziorik gabe</span>,
      zerbitzurako sare-sarbidea duen edozein erasotzaileri.
    </div>
    <div class="opacity-80">
      Milioika zerbitzarik 2009tik exekutatzen duten kodean.
    </div>
    <div class="mt-8 text-2xl font-semibold" style="color: #ff9416">
      Aurkitzailea ez zen pertsona bat izan.
    </div>
  </div>
</div>

<!--
AHOTSA:
[Diapositiba aldatu aurretik, Beat 0-ren galderatik zubia]

"Mythosek zer egiten duen ulertzeko, Anthropicek haren inguruan argitaratu duen
gauzarik zehatzenetik hasiko gara."

[Diapositiba aldatu, CVE-2026-4747ra]

"Anthropicek dio bere ereduak modu autonomoan aurkitu eta ustiatu zuela 17 urteko
ahultasun bat FreeBSDn. NFSn dago, fitxategiak sarean partekatzen dituen zerbitzuan.
Ahultasunak zerbitzariaren kontrol osoa hartzeko aukera ematen dio, root, autentifikaziorik gabe,
zerbitzurako sare-sarbidea duen edozein erasotzaileri. Milioika zerbitzarik 2009tik
exekutatzen duten kodean.

CVE-2026-4747.

Aurkitzailea ez zen pertsona bat izan."

[2 segundoko etena]

"Hau adibide zehatz bat da. Ikus ditzagun zenbaki agregatuak."

OHARRAK:
- Zehaztasun teknikoa: NFS ez dago nahitaez internetera irekita. "Zerbitzurako sare-sarbidea".
- CVE publikoa, egiaztagarria.
- Aretoak xehetasun tekniko gehiago eskatzen badu, Q&A-ra bideratu.
- ~2 minutu.
-->

---
layout: center
class: text-center
---

<div class="max-w-6xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-4 text-center" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Firefox 147, Anthropicen datuak
  </div>
  <div class="grid grid-cols-2 gap-10 items-center">
    <div>
      <img src="/fotos/chart-firefox147.png" class="w-full rounded-lg shadow-2xl bg-white p-3" />
      <div class="text-xs opacity-50 mt-2 text-center" style="font-family: 'Montserrat', sans-serif">
        Anthropic, system card §3.3.3
      </div>
    </div>
    <div class="text-center">
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        Mythos
      </div>
      <div style="font-size: 8rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        181
      </div>
      <div class="text-base opacity-70 mt-2" style="font-family: 'Montserrat', sans-serif">
        exploit funtzional
      </div>
      <div class="mt-8 text-2xl opacity-90" style="font-family: 'Roboto Slab', serif">
        Opus 4.6: <span class="font-bold" style="color: #94a3b8">2</span>
      </div>
      <div class="mt-8 text-sm opacity-50 leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Ingurune bera.<br/>50 akats-kategoria.<br/>250 saiakera guztira.
      </div>
    </div>
  </div>
</div>

<!--
AHOTSA:
"Anthropicek bere azken hiru ereduak probatu zituen Firefox 147ren ahultasun
berberen aurka. Ingurune bera, saiakera kopuru bera. Ezkerreko grafikoa
haiena da, system card-ekoa."

[Eten laburra, utzi aretoari grafikoa irakurtzen]

"Sonnet 4.6: lau koma lau ehuneko arrakasta. Opus 4.6, aurreko eredua:
zero koma zortzi ehuneko. Mythos: laurogeita lau ehuneko. Zifra absolututan:
ehun eta laurogeita bat exploit funtzional, biren aurrean."

[2 segundoko etena aretoak prozesa dezan]

"Ia ehun aldiz gehiago. Ez da hobekuntza mailakatu bat, koska bat da."

OHARRAK:
- Anthropicen grafikoa + 181aren zifra handia, formatu bikoitza.
- "181" zifra da aretoak etxera eramaten duena. Grafikoa testuinguru teknikoa da.
- Egiaztatu pnpm dev-en grafikoa garbi ikusten dela (PNG, atzealde zuria).
-->

---
layout: center
class: text-center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-4" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Firefox 150, Mozilla, iturri independentea
  </div>
  <div class="grid grid-cols-2 gap-12 items-center mt-8">
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        Mythosekin
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        271
      </div>
      <div class="text-base opacity-70 mt-2" style="font-family: 'Montserrat', sans-serif">
        adabakitutako ahultasun
      </div>
    </div>
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        Opus 4.6rekin (Firefox 148)
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        22
      </div>
      <div class="text-base opacity-70 mt-2" style="font-family: 'Montserrat', sans-serif">
        segurtasun-bug
      </div>
    </div>
  </div>
  <div class="mt-10 text-base opacity-70 max-w-2xl mx-auto" style="font-family: 'Roboto Slab', serif; font-style: italic">
    Mozillak 271 akats aurre-identifikatu eta adabakitu zituen Firefox 150 kaleratu aurretik.
  </div>
</div>

<!--
AHOTSA:
"Eta datu hori ez dator Anthropicengandik bakarrik. Mozillak, aste honetan bertan, apirilaren 21ean,
argitaratu zuen Mythoserako sarbidearekin 271 ahultasun aurre-identifikatu eta adabakitu
zituela Firefoxen bere bertsioan, hura kaleratu aurretik. Aurreko ereduarekin baino hamabi aldiz gehiago.
Opus 4.6rekin, duela bi hilabete, 22 aurkitu zituzten."

[Segundo bateko etena]

"Beste iturri bat, Mozilla, Anthropicek jakinarazitako neurria berresten. Independentea."

OHARRAK:
- Azpimarratu "iturri independentea". Horrek blindatzen du "beldurrean oinarritutako marketinaren" kontra.
- Apirilaren 21a absolutua da, ez erlatiboa. Hitzaldia hurrengo astean bada, "aste honetan
  bertan" baliozkoa da. Geroago bada, doitu.
-->

---
layout: center
---

<div class="max-w-6xl mx-auto px-8">
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Eta hori icebergaren punta da
  </div>
  <div class="grid grid-cols-2 gap-10 items-center">
    <div>
      <div class="text-xs uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
        CyberGym, kode irekiko benetako ahultasunak
      </div>
      <img src="/fotos/chart-cybergym.png" class="w-full rounded-lg shadow-2xl bg-white p-3" />
      <div class="text-xs opacity-50 mt-2" style="font-family: 'Montserrat', sans-serif">
        Anthropic, system card §3.3.2 · 1.507 zeregin
      </div>
    </div>
    <div class="space-y-6 text-lg" style="font-family: 'Montserrat', sans-serif">
      <div class="flex items-baseline gap-4">
        <div class="text-3xl font-black flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; min-width: 8rem">
          milaka
        </div>
        <div class="opacity-90">
          zero-day identifikatu dira azpiegitura kritikoetan.
        </div>
      </div>
      <div class="flex items-baseline gap-4">
        <div class="text-3xl font-black flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; min-width: 8rem">
          10 h+
        </div>
        <div class="opacity-90">
          giza aditu batentzat: enpresa-cyber-range bat
          ebazteko kalkulatutako denbora.
          <span class="opacity-70">Mythosek end-to-end ebatzi zuen. Bakarrik.</span>
        </div>
      </div>
      <div class="pt-4 mt-4 border-t border-white/10 text-base opacity-80" style="font-family: 'Roboto Slab', serif; font-style: italic">
        Anthropicek esplizituki dio egungo ebaluazioek
        ez dituztela jada eredu hauek neurtzen.
      </div>
    </div>
  </div>
</div>

<!--
AHOTSA:
"Eta badago gehiago. Ezkerrean CyberGym duzue, kode irekiko mila eta bostehun
benetako ahultasunez osatutako benchmark bat. Anthropicek bere ereduak horien aurka
neurtzen ditu. Progresioa ikusgai dago: Opus 4.5 erdian. Sonnet 4.6 zertxobait gorago.
Opus 4.6 hantxe bertan. Eta Mythos, laurogeita hiru ehuneko, argi eta garbi aurretik.

Glasswingen orrian, Anthropicek dio Mythosek milaka zero-day identifikatu dituela
azpiegitura kritikoetan.

Eta kanpoko probetan, Mythosek modu autonomoan osatu zuen enpresa-cyber-range bat,
enpresa baten aurkako eraso-simulazio bat, giza aditu batek 10 ordu baino gehiagoko
lana eskatuko lukeela kalkulatzen dena. Hori lortzen duen lehen eredua."

[Segundo bateko etena]

"Anthropicek berak dio, system card-ean, zituzten ebaluazioek ez dutela jada
eredu hau neurtzen."

OHARRAK:
- CyberGymek progresio argia erakusten du, ez saturazioa. Hori da grafiko egokia.
- (Cybench kendu egin zen Opus 4.6rekin jada saturatuta zegoelako; ez zen Mythos bereizten.)
- 10h+ da gehien kolpatzen duen datu kuantifikagarria, giza denbora konparagarria.
- ~1,5 minutu.
-->

---
layout: center
class: text-center
---

<div class="max-w-4xl mx-auto px-8">
  <div class="text-2xl opacity-70 mb-8" style="font-family: 'Montserrat', sans-serif">
    Anthropic, Mythosen orri ofizialean:
  </div>
  <blockquote class="text-4xl leading-snug font-bold pl-6" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416; text-align: left">
    "We do not plan to make<br/>
    Mythos Preview<br/>
    <span style="color: #ff9416">generally available</span>."
  </blockquote>
  <div class="mt-8 text-base opacity-50 text-left pl-6" style="font-family: 'Montserrat', sans-serif">
    red.anthropic.com/2026/mythos-preview/
  </div>
</div>

<!--
AHOTSA:
"Eta hemen dator istorio hau AA frontier-eko beste edozein kaleratzetik
bereizten duen erabakia."

[Etena, diapositibaren irakurketa]

"Hitzez hitz aipatzen dut: 'Ez dugu Mythos Preview publiko orokorrarentzat eskuragarri jartzeko asmorik'.
Hau laborategi frontier bat da, inoiz eraiki duten eredurik ahaltsuenari buruz,
merkatura aterako ez dela esaten."

OHARRAK:
- "Hitzez hitz" berriro. Aretoarekin konfiantza eraikitzen ari den eredu bat da:
  aipatzen dudanean, literalki irakurtzen dut.
- Karga erretoriko izugarria. Utzi arnasa hartzen.
- ~30 segundo.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-3xl font-bold mb-3" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Horren ordez: Project Glasswing
  </div>
  <div class="text-base opacity-70 mb-6" style="font-family: 'Montserrat', sans-serif">
    Defentsa-hedapena, abiarazteko 12 partner publikora mugatua
    <span class="opacity-90">+ publikoki zerrendatu gabeko ~40 erakunde gehiago.</span>
  </div>
  <div class="grid grid-cols-3 gap-x-8 gap-y-2 text-lg" style="font-family: 'Montserrat', sans-serif">
    <div class="opacity-90">Amazon Web Services</div>
    <div class="opacity-90">Anthropic</div>
    <div class="opacity-90">Apple</div>
    <div class="opacity-90">Broadcom</div>
    <div class="opacity-90">Cisco</div>
    <div class="opacity-90">CrowdStrike</div>
    <div class="opacity-90">Google</div>
    <div class="opacity-90">JPMorgan Chase</div>
    <div class="opacity-90">Linux Foundation</div>
    <div class="opacity-90">Microsoft</div>
    <div class="opacity-90">NVIDIA</div>
    <div class="opacity-90">Palo Alto Networks</div>
  </div>
  <div class="mt-8 pt-6 border-t border-white/10 text-base opacity-70 max-w-3xl" style="font-family: 'Montserrat', sans-serif">
    + ahultasun bakoitzaren hatz-marka kriptografikoa,
    ezagutzen dituztela frogatzen du, zer diren adabakitu arte agerian utzi gabe.
  </div>
</div>

<!--
AHOTSA:
"Horren ordez, Anthropicek Project Glasswing deitzen duten programa baten bidez
banatzen du Mythos. Abiarazteko hamabi partner, AEBko sektore teknologikoko
izen handiak, gehi JPMorgan Chase. Gehi Anthropicek publiko egin ez dituen
beste berrogeiren bat erakunde.

Eta ahultasunak adabakitu aurretik agerian ez uzteko, bakoitzaren hatz-marka
kriptografiko bat argitaratzen dute, ezagutzen dituztela frogatzen duen sinadura
bakar bat, zer diren esan beharrik gabe."

[Segundo bateko etena]

OHARRAK:
- Partnerren zerrenda, oraindik iruzkinik GABE. Hori Beat 5 da.
- Diapositiba honetan aretoak zerrenda lehen aldiz ikusten du. Hasierako erreakzioa,
  seguruenik, "zentzuzkoa da, defenda dezaketen handiak dira" izango da. Frame kritikoa
  Beat 5ean dator.
- "Hatz-marka kriptografikoa" gizarte zibilarentzat hizkera irisgarria da. Norbaitek
  Q&A-n xehetasun teknikoa galdetzen badu: SHA-3 hash bat, bug-a deskribatzen duen dokumentu baten gainean.
- "Anthropicek publiko egin ez dituen" horrek opakutasuna azpimarratzen du; aretoak pentsa dezake
  "zergatik ez da jakiten nor diren?". Hori ona da; frame-a Beat 5ean garatzen da.
- ~1,5 minutu.
-->

---
layout: center
class: text-center
---

<div class="max-w-3xl mx-auto px-8">
  <div class="text-3xl leading-relaxed font-light" style="font-family: 'Roboto Slab', serif">
    Hau da orain arte
    <div class="my-4"><span style="color: #ff9416; font-weight: 700">Anthropicek</span> kontatu nahi duen istorioa.</div>
  </div>
  <div v-click class="mt-12 text-2xl font-semibold opacity-90" style="font-family: 'Montserrat', sans-serif">
    Baina istorioak beste hiru geruza ditu.
  </div>
</div>

<!--
AHOTSA (klik bidezko agerpenarekin):

[Hasieratik ikusgai]

"Hau da orain arte Anthropicek kontatu nahi duen istorioa."

[2 segundoko etena, utzi aretoari baiezkoa egiten buruarekin. Gero KLIK, bigarren lerroa agertzen da]

"Baina istorioak beste hiru geruza ditu."

[2 segundoko etena. Trantsizio hau Beat 2ren irekiera da]

OHARRAK:
- Klik bidezko agerpena: lehen esaldiak Beat 1 ixten du; bigarrenak Beat 2 irekitzen du.
- Bien arteko etenak egiten du lan erretoriko guztia.
- "Beste hiru geruza" egiturazko promesa da, Beat 2, 3 eta 4ri dagokie.
  Beat 5 (asimetriak) hiru geruzen ondorioa da, ez laugarren geruza bat.
- Tonua hemen aldatzen da: orientaziotik ezinegon hausnartsura.
- ~30 segundo.
-->

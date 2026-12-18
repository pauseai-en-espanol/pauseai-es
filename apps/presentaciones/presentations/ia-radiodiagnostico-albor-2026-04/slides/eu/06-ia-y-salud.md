---
layout: section
---

# AA irudian: zuei dagokizuena

<div class="text-xl opacity-70 mt-2">Zer egiten duen ondo, zer gaizki, zer geratzen den zuentzat</div>

<!--
- "Ikusi dugu AAk nola huts egiten duen irudian. Orain: non funtzionatzen du? Eta non ez da oraindik iristen?"
- Bloke hau zuzenean lotzen da haien eguneroko lanarekin
- Hintonengana itzuliko gara: bere iragarpena sinplista zen. Errealitatea interesgarriagoa da.
-->

---
layout: default
---

# Itzul gaitezen Hintonengana: zertan zuen arrazoia?

<div class="mt-4 grid grid-cols-2 gap-6">
  <div>
    <div class="text-lg mb-3 font-bold text-green-700">Hemen bai, AAk funtzionatzen du...</div>
    <div class="space-y-2 text-sm">
      <div class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Mamografia bidezko baheketa</div>
        <div class="opacity-80">Bularreko minbiziko lesioen detekzioa. Ikerketa batzuetan erradiologo ertainaren parekoa edo hobea da.</div>
      </div>
      <div v-click class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Iktusaren triajea TCan</div>
        <div class="opacity-80">Viz.ai, RapidAI: hodi handien oklusioa segundotan detektatzen dute, eta neurologoari abisatzen diote.</div>
      </div>
      <div v-click class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Biriketako noduluak</div>
        <div class="opacity-80">Toraxeko TCa. Neurketa eta jarraipen automatikoak.</div>
      </div>
      <div v-click class="p-3 bg-green-50 rounded-lg border border-green-200">
        <div class="font-bold">Erretinopatia diabetikoa</div>
        <div class="opacity-80">IDx-DR: FDAk 2018an onartutako lehen AA autonomoa.</div>
      </div>
    </div>
  </div>

  <div v-click="4" class="flex items-center justify-center">
    <div class="p-5 bg-orange-50 rounded-lg border border-orange-200 max-w-sm">
      <div class="text-3xl font-bold text-orange-600">+800</div>
      <div class="text-sm mt-2 opacity-80">AA produktu onartu ditu FDAk erabilera klinikorako.</div>
      <div class="text-sm mt-2 opacity-80"><span class="font-bold">Gehienak erradiologiakoak dira.</span></div>
      <div class="text-xs opacity-60 mt-3 italic">2025eko datuak</div>
    </div>
  </div>
</div>

<!--
- Hinton ez zen guztiz erratu: AA BAI sartu zen irudi medikoan.
- Arloak banan-banan errepasatu
- Mamografia: DeepMind 2020, emaitza nahasiak baina itxaropentsuak dituzten hainbat ikerketa
- Viz.ai / RapidAI: iktusaren triajea, ehunka ospitaletan erabiltzen da
- Noduluak: oso finkatuta dauden CAD tresnak
- IDx-DR: FDAk onartutako AA autonomoko lehen gailua (2018), erretinopatia diabetikoa
- Azken klika: 800+ tresna FDA-approved. Gehienak erradiologiakoak. AAk gehien "inbaditu" duen espezialitatea da.
- "Ez da AAk balio ez duela. Hintonek uste zuena ez duela egiten baizik."
- TODO source: FDA list of AI/ML-enabled medical devices (data eta zifra eguneratu)
-->

---
layout: default
---

# AAk ikusten ez duena... eta zuek bai

<div class="mt-4">
  <div class="p-5 bg-gray-50 rounded-lg border-l-4 border-orange-500">
    <div class="text-base italic opacity-90">
      Irudi-teknikaria da <span class="font-bold">pazientea sartzen ikusten</span> duena,
      makinak ikus dezan gorputza <span class="font-bold">kokatzen</span> duena,
      irudia hartzean zerbait ondo ez doanean <span class="font-bold">detektatzen</span> duena,
      eta protokolotik kanpoko zerbait sumatzen duenean <span class="font-bold">abisatzen</span> duena.
    </div>
  </div>

  <div v-click class="mt-6 grid grid-cols-2 gap-4">
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">Irudiaren aurretik</div>
      <div class="text-xs opacity-80 mt-1">
        Pazientearen prestaketa, kontrasteak, segurtasun erradiologikoa, kokapen zuzena, kasu klinikora egokitutako protokoloa
      </div>
    </div>
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">Bitartean</div>
      <div class="text-xs opacity-80 mt-1">
        Pazientearen monitorizazioa, artefaktuen detekzioa, irudiaren kalitatea, segurtasuna, komunikazioa
      </div>
    </div>
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">Ondoren</div>
      <div class="text-xs opacity-80 mt-1">
        Postprozesatzea, berreraikuntzak, PACSera bidaltzea, gorabeheren detekzioa, erradiologoarekiko komunikazioa
      </div>
    </div>
    <div class="p-3 bg-white rounded-lg border border-gray-300">
      <div class="text-sm font-bold text-orange-600">Beti</div>
      <div class="text-xs opacity-80 mt-1">
        Giza tratua. Begietara begiratzea. Zerbait ondo ez doala sumatzea. Laguntza eskatzea. Zalantza egitea.
      </div>
    </div>
  </div>
</div>

<!--
- Zuen lana "botoiak sakatzea" baino askoz gehiago da
- Prozesuaren ibilbide kronologikoa: aurretik / bitartean / ondoren / beti
- Gauza horietako bakoitza AAk ez daki egiten (edo gaizki egiten du)
- "Norbaitek 'AAk ordeztu egingo zaituzte' esaten dizuenean, galdetu: pazientea kokatzen ordeztuko nau? artefaktu bat sumatzen? klaustrofobia duen norbait lasaitzen? erradiologoarekin hitz egiten?"
-->

---
layout: center
---

# Azken iragazkia zu zara

<div class="mt-6 space-y-4 text-left max-w-2xl mx-auto">

- 🏥 AA **dagoeneko hor dago**: PACSetan, mamografoetan, larrialdietako TCetan. Egunero biziko zarete harekin.

- ⚠️ Baina AAk **ez du zalantzarik egiten**. Ez daki zer ez dakien. Ez du zuen pazientea ezagutzen.

- 🧑‍⚕️ **Zuek bai.** Gaur ikusi duzuena dakien teknikari bat da ondo erabilitako makina baten eta akats isil baten arteko aldea.

</div>

<!--
- Blokearen itxiera: mezu ahalduntzailea, lasaitasun faltsurik gabe
- AA dagoeneko bizi da haiekin. Kitto.
- Garrantzitsuena da jakitea ZER egiten duen ondo eta ZER gaizki. Gaur badakite.
- 7. blokerako trantsizioa: "Zer egin dezakezue?"
-->

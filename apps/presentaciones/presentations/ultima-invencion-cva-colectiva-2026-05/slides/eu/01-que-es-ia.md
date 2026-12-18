---
layout: section
---

# Zer da AA gaur egun?

<!--
Beat 1 · 12 min.
Egoera emozionala: orientazioa → gero eta harridura handiagoa.
Hasiera: "AA eraikitzen dutenek esku artean zer duten ulertzeko, zehatzenetik hasiko gara."

ORDENA (2026-05-05ean berrikusia):
  1. SAT/HSE 2058
  2. METR esponentziala
  3. Tresna vs agentea
  4. Jaggedness (Stanford + ARC-AGI-3)
  5. Kutxa beltza (introspection %20)
  6. Muturrekoa eta otsoa (RLHF)
  7. Mythos aingura-kasu gisa, aurreko guztia ekintzan (beat-aren itxiera)
-->

---
layout: center
---

<div class="text-center">
  <div class="text-6xl font-bold">
    <span class="line-through opacity-40">2058</span>
    <span class="mx-4 text-orange-400">→</span>
    <span class="text-orange-400">2023</span>
  </div>
  <div class="text-2xl mt-8 opacity-80">
    Aurreikusitakoa baino 35 urte lehenago
  </div>
  <div class="text-lg mt-4 opacity-50 max-w-2xl mx-auto">
    2016an, AAko adituek iragarri zuten eredu batek<br/>
    institutuko idazlan bat idatzi ahal izango zuela <span class="font-bold">2058an</span>.
  </div>
  <div class="text-xs mt-6 opacity-30 max-w-3xl mx-auto">
    Iturria: Grace et al. 2017, ikasketa automatikoko 352 ikertzaileri egindako inkesta · arXiv 1705.08807 · GPT-4k institutuko AP idazlanak idazten ditu 2023tik (OpenAI Technical Report)
  </div>
</div>

<!--
- Grace et al. 2017 paperreko "High School Essay" mugarria.
- 2016an 352 ML ikertzaileri egindako inkestaren mediana: 42 urte gaitasunera arte → 2058.
- GPT-4k 2023tik egiten du. Aurreikusitakoa baino 35 urte lehenago.
- AHOTSA: "2016an, AAko hirurehun ikertzaile baino gehiagori egindako inkesta batek galdetu zuen noiz uste zuten eredu batek institutuko idazlan bat idatzi ahal izango zuela. Mediana: 2058. GPT-4k 2023tik egiten du. Aurreikusitakoa baino hogeita hamabost urte lehenago."
- "AAri buruzko iragarpenak beti geratzen dira labur. Eta ez dira bi urtean geratzen labur, hamarkadatan baizik."
-->

---

# AA esponentzialki hobetzen da

<div class="flex gap-6 mt-4 items-start">
  <a href="https://metr.org/time-horizons/" target="_blank" class="flex-1">
    <img src="/screenshots/metr-time-horizons.png" class="w-full rounded-lg shadow-lg border border-white/10" />
    <div class="text-xs opacity-40 mt-1 text-center">Iturria: METR.org · Time Horizon 1.1 (%50eko arrakasta)</div>
  </a>
  <div class="w-72 space-y-4">
    <div class="p-4 rounded-lg bg-white/5">
      <div class="text-orange-400 font-bold text-sm">2023 · GPT-4</div>
      <div class="opacity-70 text-sm mt-1"><span class="font-bold">Minutuetako</span> atazak</div>
    </div>
    <div class="p-4 rounded-lg bg-white/5">
      <div class="text-orange-400 font-bold text-sm">2026 · Claude Opus 4.6</div>
      <div class="opacity-70 text-sm mt-1">Aditu baten <span class="font-bold">12 ordu</span> arteko lana</div>
    </div>
    <div class="p-4 rounded-lg bg-orange-900/30 border border-orange-700/50">
      <div class="text-orange-400 font-bold text-sm">Erritmoa</div>
      <div class="opacity-70 text-sm mt-1"><span class="font-bold">4-6 hilabetez</span> behin bikoizten da</div>
    </div>
  </div>
</div>

<!--
- METR independentea da. Y ardatza: ereduak %50eko arrakastaz osatzen duen atazarik luzeenak giza aditu bati eskatuko liokeen denbora.
- 2023 GPT-4 minutuak → 2026 Opus 4.6 12 ordu arte. 4-6 hilabetez behin bikoizten da.
- AHOTSA: "METRek neurtzen du zenbat denbora beharko lukeen giza aditu batek eredu batek egin dezakeen atazarik luzeena egiteko. 2023an, GPT-4, minutuak. 2026an, Claude Opus 4.6, aditu baten HAMABI ORDU arteko lana. Eta lau edo sei hilabetez behin bikoizten da."
-->

---

# Tresnatik agentera

<div class="grid grid-cols-2 gap-12 mt-12">
  <div class="p-8 rounded-xl bg-green-900/30 border border-green-700/50">
    <div class="text-3xl mb-4">🧮</div>
    <div class="text-xl font-bold mb-2">Tresna</div>
    <div class="opacity-70">Zuk galdetu, berak erantzun</div>
    <div class="opacity-50 mt-2 text-sm">Kalkulagailu oso indartsu bat bezala</div>
  </div>
  <div class="p-8 rounded-xl bg-red-900/30 border border-red-700/50">
    <div class="text-3xl mb-4">🤖</div>
    <div class="text-xl font-bold mb-2">Agentea</div>
    <div class="opacity-70">Bere kabuz erabaki eta jarduten du</div>
    <div class="opacity-50 mt-2 text-sm">Nabigatu, mezuak bidali, erosi, aztertu</div>
  </div>
</div>

<div v-click class="mt-8 text-center text-xl opacity-80">
  24 orduz lan egiten duen langilea: ez du lorik egiten, ez du kobratzen<br/>
  <span class="text-orange-400 font-bold">eta inork gainbegiratzen ez dituen akatsak egin ditzake</span>
</div>

<!--
- Tresna: zuk galdetu, berak erantzun (kalkulagailua).
- Agentea: bakarrik erabaki eta jarduten du. Begizta: helburua → ekintza → behatu.
- LAND trantsizioa: "Eta aurrera jarraitu aurretik, hemendik aurrera asko entzungo dugun hitz bat aurkeztu nahi dizuet: AGI. Agertzen denean zentzua izan dezan, marko bat."
-->

---

<div class="text-center mb-2">
  <div class="text-2xl font-bold" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; text-transform: uppercase; letter-spacing: 0.02em">
    Arriskutsua ez da AA oro har.
  </div>
  <div class="text-base mt-1 opacity-90">
    <span class="font-bold">Konbinazio zehatz hau</span> da.
  </div>
</div>
<div class="relative mx-auto" style="width: 460px; height: 360px">
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 30px; left: 50px; background: #3b82f6; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 30px; left: 190px; background: #ef4444; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute rounded-full" style="width: 220px; height: 220px; top: 130px; left: 120px; background: #10b981; opacity: 0.55; mix-blend-mode: screen"></div>
  <div class="absolute" style="top: 0; left: 0; color: #93c5fd">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">A</div>
    <div class="text-[11px] font-semibold mt-0.5">Autonomia handia</div>
    <div class="text-[10px] italic opacity-70 leading-tight">jarduteko independentzia</div>
  </div>
  <div class="absolute text-right" style="top: 0; right: 0; color: #fca5a5">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">G</div>
    <div class="text-[11px] font-semibold mt-0.5">Orokortasun handia</div>
    <div class="text-[10px] italic opacity-70 leading-tight">atazen zabalera</div>
  </div>
  <div class="absolute text-center" style="bottom: 0; left: 50%; transform: translateX(-50%); color: #6ee7b7">
    <div class="text-2xl font-bold leading-none" style="font-family: 'Saira Condensed', sans-serif">I</div>
    <div class="text-[11px] font-semibold mt-0.5">Adimen handia</div>
    <div class="text-[10px] italic opacity-70 leading-tight">atazetako gaitasuna</div>
  </div>
  <div class="absolute text-center" style="top: 50%; left: 50%; transform: translate(-50%, -50%); color: #ff9416">
    <div class="text-3xl font-black leading-none" style="font-family: 'Saira Condensed', sans-serif">AGI</div>
    <div class="text-[11px] font-bold mt-1 whitespace-nowrap">arrisku-eremua</div>
  </div>
</div>
<div class="text-center text-xs opacity-50 italic mt-2">
  Future of Life Institutek proposatutako markoa · Anthony Aguirre, <em>Keep the Future Human</em> (2025)
</div>

<!--
Beat 1 · AGI Venn diapositiba, definizio operatiboa jaggedness-aren aurretik.

AHOTSA:
"Imajinatu hiru ardatz."
"Autonomia handia: AAk bere kabuz erabaki eta jarduten du."
"Orokortasun handia: AAk gauza desberdin asko egiten ditu."
"Adimen handia: AA oso ona da egiten duen horretan."

[Etena]

"Bakoitza bere aldetik, bat ere ez da arriskutsua. Kalkulu-orri bat oso autonomoa da, eta beldurrik gabe erabiltzen dugu. Kalkulagailu bat oso orokorra da, eta beldurrik gabe erabiltzen dugu. Xake-motor bat oso adimentsua da bere nitxoan, arriskurik gabe."

[Etena]

"Arriskutsua KONBINAZIO hau da. Sistema bat oso autonomoa, oso orokorra eta oso adimentsua denean, horri AGI deitzen diogu. Eta hori da arrisku-eremua."

[Eten laburra]

"Hau ez du PauseAIk esaten. Future of Life Institutek esaten du, institutu akademiko batek, Anthony Aguirreren 'Keep the Future Human' dokumentuan, 2025ean argitaratua."

OHARRAK:
- Tonua: markoa ezartzen duen pedagogoa. AGI hitza irakasten da jaggedness-ean agertu aurretik.
- "Kalkulu-orria / kalkulagailua / xake-motorra" adibideak aukeratu dira aretoak ikus dezan ardatz bakoitza bere aldetik EZ dela arriskutsua. Aretoak "kalkulu-orri oso autonomoa"rekin barre egiten badu, aprobetxatu.
- Aguirre / FLI markoa funtsezkoa da, "PauseAI = ludismoa" desaktibatzen duelako susmo gisa agertu aurretik.
- LAND muga koskadunera: "Eta non gaude gaur Venn honetan? Hori da hurrengo galdera. Eta erantzunak ingelesezko hitz bat du: jagged. Koskaduna."
- "Keep the Future Human"-eko irudian inspiratua (Aguirre, FLI, 2025). Bertsio sinplifikatua; risk tiers eta liability harbors kendu dira areto ez-teknikoarentzat.
-->

---
layout: center
---

<div class="text-center mb-6">
  <div class="text-4xl font-bold" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; text-transform: uppercase; letter-spacing: 0.02em">
    Muga <span style="text-decoration: underline; text-decoration-color: #ff9416; text-decoration-thickness: 3px; text-underline-offset: 6px">koskaduna</span> da.
  </div>
  <div class="text-xs opacity-50 mt-3 italic" style="font-family: 'Roboto Slab', serif">
    "The frontier is jagged." <span class="opacity-70 not-italic ml-2"> Stanford AI Index 2026</span>
  </div>
</div>
<div class="flex items-end justify-center gap-2 mt-4">
  <div v-click="1" class="text-center" style="width: 140px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"AA jostailu dibertigarri bat da."</div>
    <svg viewBox="0 0 120 120" class="w-24 h-24 mx-auto">
      <circle cx="60" cy="60" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="53,58 56,52 58,56 60,49 62,55 65,52 66,60 63,64 60,61 57,66 53,60" fill="#dc2626" opacity="0.85"/>
    </svg>
    <div class="text-[10px] opacity-50 mt-2 leading-tight">Giza lanpostu<br/>baten atazak</div>
  </div>
  <div v-click="1" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="2" class="text-center" style="width: 140px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"AAk zenbait atazatan laguntzen dit."</div>
    <svg viewBox="0 0 120 120" class="w-24 h-24 mx-auto">
      <circle cx="60" cy="60" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="40,55 44,42 48,50 52,40 56,48 60,38 64,46 70,42 68,55 66,64 60,58 56,72 50,60 44,70 40,62" fill="#dc2626" opacity="0.85"/>
    </svg>
  </div>
  <div v-click="2" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="3" class="text-center relative" style="width: 160px">
    <div class="text-xs italic opacity-90 mb-2 h-10 leading-tight" style="color: #ff9416">"AAk muga koskaduna du: batzuetan harrigarria, besteetan tontoa."</div>
    <svg viewBox="-20 -20 170 170" class="w-32 h-32 mx-auto">
      <circle cx="65" cy="65" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="22,58 30,30 44,52 52,12 62,40 72,-15 88,30 100,52 118,40 145,58 115,72 132,95 102,80 92,128 72,88 60,145 48,95 30,118 -10,80 -15,68 22,62" fill="#dc2626" opacity="0.85"/>
    </svg>
    <div class="text-orange-400 text-2xl absolute" style="bottom: 22px; left: 50%; transform: translateX(-50%)">★</div>
    <div class="text-[11px] text-orange-400 font-bold mt-1">Hemen gaude</div>
  </div>
  <div v-click="4" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="4" class="text-center" style="width: 160px">
    <div class="text-xs italic opacity-70 mb-2 h-10 leading-tight">"AA izugarri adimentsua da, baina arrazoiren batengatik X-n huts egiten du."</div>
    <svg viewBox="-10 -10 150 150" class="w-32 h-32 mx-auto">
      <circle cx="65" cy="65" r="48" fill="#94a3b8" opacity="0.25" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.4"/>
      <polygon points="5,40 18,5 35,28 50,4 70,15 88,2 105,32 128,28 120,52 138,72 108,72 122,108 90,82 82,128 60,108 38,128 18,98 -2,72 6,52" fill="#dc2626" opacity="0.85"/>
    </svg>
  </div>
  <div v-click="5" class="text-xl opacity-30 mb-12">→</div>
  <div v-click="5" class="text-center" style="width: 160px">
    <div class="text-xs italic opacity-70 mb-2 h-10"></div>
    <svg viewBox="-30 -30 180 180" class="w-32 h-32 mx-auto">
      <polygon points="-22,55 -8,15 18,32 32,-12 50,18 68,-25 90,12 115,-8 142,22 152,55 138,72 150,98 132,128 142,152 110,135 92,158 68,138 48,158 22,140 -2,148 -25,118 -10,92 -28,72" fill="#dc2626" opacity="0.85"/>
      <circle cx="60" cy="60" r="38" fill="#94a3b8" opacity="0.2" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.3"/>
    </svg>
    <div class="text-lg font-bold text-red-400 mt-2">AGI</div>
  </div>
</div>
<div v-click="5" class="mt-10 text-center text-lg">
  Matematikan doktorea. Erloju baten aurrean itsu.<br/>
  <span class="text-orange-400 font-bold text-xl">Gizakiarenaz bestelako profila duen adimena.</span>
</div>
<div class="text-[10px] opacity-30 text-center mt-4 italic">
  Bisualizazioaren inspirazioa: Colin Fraser / Ethan Mollick · oneusefulthing.org
</div>

<!--
1. gauza bitxia · Jaggedness, Colin Fraser / Ethan Mollicken bisualizazioa (oneusefulthing.org).
ANIMAZIOA: 5 v-click (4 etapa + AGI, laburpen-esaldiarekin batera agertzen dira azken klikean).
Zirkulu grisa = giza lanpostu baten atazak. Blob gorria = AAk egin ditzakeen atazak.

AHOTSA:
"1. gauza bitxia: muga KOSKADUNA da. Stanfordek dio, AI Index 2026an."
[Diapositiba, izenburua bakarrik goian]

[1. klika, 1. etapa, "jostailua"]
"AA aspalditik erabiltzen dugunok bost fasetatik igaro gara. Lehena: 'AA jostailu dibertigarri bat da', blob txiki bat, gizaki batek bere lanean egiten dituen atazen zirkuluaren barruan."

[2. klika, 2. etapa, "atazetan laguntzen dit"]
"Bigarren fasea: 'zenbait atazatan laguntzen dit'. Bloba hazi egiten da, oraindik giza zirkuluaren barruan."

[3. klika, 3. etapa, "jagged · hemen gaude"]
"Eta hemen gaude gaur. Bloba jada ez da sartzen. AAk inongo gizakik egin ezin dituen gauzak egiten ditu: 17 urteko kodean 271 segurtasun-ahultasun aurkitzen ditu, Nazioarteko Matematika Olinpiadan urrezko domina irabazten du. Eta aldi berean, EZ ditu egiten haur batek bakarrik egiten dituen gauzak: erloju analogiko bat irakurri, 'strawberry'-n zenbat R dauden zenbatu."

[4. klika, 4. etapa, ia-AGI hutsuneekin]
"Hurrengo fasea, eta hori da Anthropic, OpenAI eta Google une honetan eraikitzen ari direna: AA izugarri adimentsua da, ia giza zirkulu osoa estaltzen du. Baina arrazoiren batengatik huts egiten du gauza bitxietan. Hutsuneak daude oraindik."

[5. klika. AGI + laburpen-esaldia batera agertzen dira]
"Eta azken fasea: bloba DENA estaltzen duenean. Horri AGI deitzen diote, adimen artifizial orokorra."

[Eten laburra, aretoak bi elementuak ikus ditzan]

"Matematikan doktorea. Erloju baten aurrean itsu. Gizakiarenaz bestelako profila duen adimena."

OHARRAK:
- "Strawberry R", 2024ko kasu birala, GPT-4k huts egiten zuen. Aretoak ezagutzen ez badu, aipatu bidenabar 3. klikean.
- "Matematikan doktorea, erloju baten aurrean itsu" da gogoan geratzen den esaldia; entseatu kadentzia.
- LAND kutxa beltzera: "Eta 2. gauza bitxia, hau zergatik gertatzen den azaltzen duena, hau nola eraikitzen den horretatik dator."
-->



---

# Kutxa beltza

<div class="max-w-4xl mx-auto">
  <blockquote class="text-lg italic leading-relaxed p-4 pl-5 border-l-4 border-orange-400" style="font-family: 'Roboto Slab', serif">
    "GPT-5.1etik aurrera, gure ereduek ohitura bitxi bat garatu zuten: gero eta maizago aipatzen zituzten <span style="color: #ff9416; font-weight: 700">goblinak, gremlinak eta beste izaki batzuk</span> beren metaforetan."
  </blockquote>
  <div class="text-[10px] opacity-40 mt-1 pl-5 italic" style="font-family: 'Roboto Slab', serif">
    "Starting with GPT-5.1, our models began developing a strange habit: they increasingly mentioned goblins, gremlins, and other creatures in their metaphors."
  </div>
  <div class="text-xs opacity-50 mt-1 text-right pr-2">
    OpenAI · <a href="https://openai.com/index/where-the-goblins-came-from/" target="_blank" class="underline"><em>Where the Goblins Came From</em></a> · 2026ko apirilaren 30a
  </div>
  <div class="mt-5 text-base opacity-90 text-center">
    OpenAIk ikertu zuen zerk eragiten zuen.
    <span class="text-orange-400 font-bold">Ez zuten aurkitu nola sortu zen.</span>
  </div>
  <div class="mt-4 p-4 rounded-xl bg-white/5">
    <div class="text-sm opacity-70 mb-2">Konponbidea: sistemari jarraibide hau gehitzea </div>
    <div class="text-sm italic opacity-90 leading-snug" style="font-family: 'Roboto Slab', serif">
      "Ez aipatu inoiz goblinik, gremlinik, mapatxerik, trollik, ogrorik, usorik edo beste animalia edo izakirik, erabiltzailearen kontsultarako erabat eta zalantzarik gabe garrantzitsua ez bada."
    </div>
    <div class="text-[10px] opacity-40 mt-1 italic leading-snug" style="font-family: 'Roboto Slab', serif">
      "Never talk about goblins, gremlins, raccoons, trolls, ogres, pigeons or other animals or creatures unless it is absolutely and unambiguously relevant to the user's query."
    </div>
  </div>
  <div v-click class="mt-6 text-center">
    <div class="text-sm opacity-80">Ez dakite nola sortu zen.</div>
    <div class="text-sm opacity-80">Ez dakite zer gehiago ari den sortzen.</div>
    <div class="text-xl font-bold text-orange-400 mt-3">"Adabakia" ez da ulertzea: mesedez eskatzea da.</div>
  </div>
</div>

<!--
2. gauza bitxia · Kutxa beltza · Goblinen adibidea (OpenAI, 2026ko apirilaren 30a).

AHOTSA:
"2. gauza bitxia. Nola egiten da AA bat? Ez da programatzen. Entrenatu egiten da. Datu pila bat eta helburu bat ematen dizkiozu, eta berak aurkitzen du bidea. Amaitzen denean, funtzionatzen duen eredu bat dago, eta inork, ezta entrenatu duen enpresak ere, ez daki zehazki nola."

[Etena]

"Adibiderik berriena jarriko dizuet. Duela bost egun, OpenAIk blog-sarrera bat argitaratu zuen, 'Where the Goblins Came From' izenekoa. Hitzez hitz irakurriko dizuet:"

[Diapositiba agertzen da, OpenAIren testu literala]

"'GPT-5.1etik aurrera, gure ereduek ohitura bitxi bat garatu zuten: gero eta maizago aipatzen zituzten goblinak, gremlinak eta beste izaki batzuk beren metaforetan.'"

[Etena aretoak prozesa dezan; batzuek barre egiten dute]

"Hau OpenAI da bere eredu propioaz hitz egiten. Erabiltzaileei emandako erantzunetan goblinak sartzen hasi zen, inork eskatu gabe, inork zergatik zekien gabe."

[Diapositiba osoa batera agertzen da, azken LAND-a izan ezik]

"OpenAIk ikertu zuen. Eta ez zuten zehazki aurkitu nola sortu zen. Entrenamenduari buruzko hipotesi bat dute, baina mekanismo zehatzak ihes egiten die."

"Eta konponbidea? Jarraibide bat gehitu zioten sistemari. Hitzez hitz irakurriko dizuet, blogean dago:"

"'Never talk about goblins, gremlins, raccoons, trolls, ogres, pigeons or other animals or creatures unless it is absolutely and unambiguously relevant to the user's query.'"

[Etena]

[Klik, LAND-a agertzen da]
"Ez dakite nola sortu zen. Ez dakite zer gehiago ari den sortzen. Adabakia ez da ulertzea: mesedez eskatzea da."

OHARRAK:
- Goblinek barrea eragiten dute, baina aretoak LAND-a prozesatu behar du. Itxaron barreari, eta gero lurreratu gogor.
- System prompt bidezko "adabakia" da puntu pedagogiko indartsuena: erakusten du eredua EZ dela kontrolatzen, erregutu egiten zaiola.
- Gogoan geratzeko esaldia: "Adabakia ez da ulertzea: mesedez eskatzea da."
- Jatorrizko testu literala beti ingelesez (system promptak EZ dira itzultzen, testu zehatza funtsezkoa da).
- LAND muturrekora/otsora: "Eta 'mesedez eskatze' hori zein biguna den ikus dezazuen, 3. gauza bitxia."
-->


---

# Muturrekoa eta otsoa

<div class="grid grid-cols-2 gap-8 mt-8">
  <div class="p-6 rounded-xl bg-white/5">
    <div class="text-xl font-bold mb-3">RLHF: "muturrekoa"</div>
    <div class="opacity-70">AAk ez du ulertzen kalte egitea gaizki dagoenik. Ikasten du "ezin dizut horretan lagundu" esaten badu saria jasotzen duela.</div>
    <div class="mt-3 text-orange-400">Otsoak otso izaten jarraitzen du.</div>
  </div>
  <div class="p-6 rounded-xl bg-white/5">
    <div class="text-xl font-bold mb-3">Open-weight: muturrekorik gabe</div>
    <div class="opacity-70">Metak bere ereduak pisu irekiekin argitaratzen ditu. Edonork deskargatu eta minutu gutxitan kentzen die segurtasuna.</div>
    <div class="mt-3 text-orange-400">"Zentsurarik gabeko" bertsioak doan interneten.</div>
  </div>
</div>

<div v-click class="mt-8 text-center text-lg opacity-80">
  Badakigu zer egiten duen.<br/>
  <span class="text-orange-400 font-bold">Ez dakigu nola. Ez dakigu zerk utziko dion funtzionatzeari.</span>
</div>

<!--
3. gauza bitxia · RLHF.
AHOTSA: "3. gauza bitxia. Enpresek AA entrenatzen dute erantzun adeitsuak emateko. RLHF. 'Ezin dizut horretan lagundu' saritzen dute, erantzun arriskutsuak zigortzen. Baina ereduak ez du ulertzen kalte egitea gaizki dagoenik; ikasten du esaldi jakin batzuek saria ematen dutela. Otso bati muturrekoa jartzea bezala da. Otsoak otso izaten jarraitzen du."
[Etena]
"Eta Metaren open-weight ereduei minutu gutxitan kentzen zaie muturrekoa. 'Zentsurarik gabeko' bertsioak daude doan interneten."
[Etena]
[Klik]
"Badakigu zer egiten duen. Ez dakigu nola. Ez dakigu zerk utziko dion funtzionatzeari."
- LAND Beat 2rako trantsizioa: "Badakigu zer egiten duen. Ez dakigu nola. Ez dakigu zerk utziko dion funtzionatzeari. Eta hala ere, teknologia hau kalte egiten ari zaio jada benetako jendeari. Ikus dezagun."
- OHARRA 2026-05-05: Mythosen diapositibak (apirilaren 7a, 271 ahultasun, 1. eguna) Beat 2ra eraman ziren, "Boterearen kontzentrazioa · asimetria" baino lehentxeago. Kasu biziak asimetriaren ideia lurreratzen du, Glasswing zerrenda pieza zehatz gisa hartuta.
-->

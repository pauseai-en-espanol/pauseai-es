---
layout: center
---

<!--
Beat 1, Què és Mythos (8 min). Després del minimalisme cinematogràfic
del Beat 0, aquest beat és mode pedagògic: orientació, massa factual,
el concret abans que l'agregat. NO introduir aquí el marc de l'asimetria.

El Beat 1 obre directament amb l'error concret, sense diapositiva d'introducció repetitiva.
La veu fa el pont del Beat 0 a aquest beat abans de mostrar la diapositiva.
-->

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    CVE-2026-4747
  </div>
  <div class="text-6xl font-black mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; line-height: 1.05">
    Un error de 17 anys<br/>a FreeBSD
  </div>
  <div class="space-y-4 text-xl leading-relaxed" style="font-family: 'Montserrat', sans-serif">
    <div>
      És a <span style="color: #ff9416; font-weight: 600">NFS</span>,
      el servei que comparteix fitxers per la xarxa.
    </div>
    <div>
      Permet prendre el control complet del servidor,
      <span class="font-semibold">root, sense autenticació</span>,
      a qualsevol atacant amb accés de xarxa al servei.
    </div>
    <div class="opacity-80">
      En codi que milions de servidors executen des del 2009.
    </div>
    <div class="mt-8 text-2xl font-semibold" style="color: #ff9416">
      El descobridor no va ser una persona.
    </div>
  </div>
</div>

<!--
VEU:
[Abans de canviar de diapositiva, pont des de la pregunta del Beat 0]

"Per entendre què fa Mythos, començarem per allò més concret que Anthropic
n'ha publicat."

[Canvi de diapositiva al CVE-2026-4747]

"Anthropic diu que el seu model va trobar i explotar de manera autònoma una vulnerabilitat
de 17 anys a FreeBSD. És a NFS, el servei que comparteix fitxers per la xarxa.
La vulnerabilitat permet prendre el control complet del servidor, root, sense autenticació,
a qualsevol atacant amb accés de xarxa al servei. En codi que milions de servidors
executen des del 2009.

CVE-2026-4747.

El descobridor no va ser una persona."

[Pausa de 2 segons]

"Això és un exemple concret. Vegem-ne les xifres agregades."

NOTES:
- Precisió tècnica: NFS no està necessàriament exposat a internet. "Accés de xarxa al servei".
- CVE públic, verificable.
- Si la sala demana més detall tècnic, derivar-ho al torn de preguntes.
- ~2 minuts.
-->

---
layout: center
class: text-center
---

<div class="max-w-6xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-4 text-center" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Firefox 147, dades d'Anthropic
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
        exploits funcionals
      </div>
      <div class="mt-8 text-2xl opacity-90" style="font-family: 'Roboto Slab', serif">
        Opus 4.6: <span class="font-bold" style="color: #94a3b8">2</span>
      </div>
      <div class="mt-8 text-sm opacity-50 leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Mateix entorn.<br/>50 categories d'error.<br/>250 intents en total.
      </div>
    </div>
  </div>
</div>

<!--
VEU:
"Anthropic va provar els seus tres darrers models contra les mateixes vulnerabilitats de
Firefox 147. Mateix entorn, mateix nombre d'intents. La gràfica de l'esquerra
és la seva, del system card."

[Pausa breu, deixar que la sala llegeixi la gràfica]

"Sonnet 4.6: quatre coma quatre per cent d'èxit. Opus 4.6, el model anterior:
zero coma vuit per cent. Mythos: vuitanta-quatre per cent. En xifres absolutes:
cent vuitanta-un exploits funcionals contra dos."

[Pausa de 2 segons perquè la sala ho processi]

"Gairebé cent vegades més. No és una millora gradual, és un salt."

NOTES:
- Gràfica d'Anthropic + la xifra gran del 181, format dual.
- La xifra "181" és el que la sala s'emporta a casa. La gràfica és context tècnic.
- Comprovar amb pnpm dev que la gràfica es veu nítida (PNG amb fons blanc).
-->

---
layout: center
class: text-center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-4" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Firefox 150, Mozilla, font independent
  </div>
  <div class="grid grid-cols-2 gap-12 items-center mt-8">
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        Amb Mythos
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        271
      </div>
      <div class="text-base opacity-70 mt-2" style="font-family: 'Montserrat', sans-serif">
        vulnerabilitats corregides
      </div>
    </div>
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        Amb Opus 4.6 (Firefox 148)
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        22
      </div>
      <div class="text-base opacity-70 mt-2" style="font-family: 'Montserrat', sans-serif">
        bugs de seguretat
      </div>
    </div>
  </div>
  <div class="mt-10 text-base opacity-70 max-w-2xl mx-auto" style="font-family: 'Roboto Slab', serif; font-style: italic">
    Mozilla va preidentificar i corregir 271 errors abans del llançament de Firefox 150.
  </div>
</div>

<!--
VEU:
"I aquesta dada no ve només d'Anthropic. Mozilla, aquesta mateixa setmana, el 21 d'abril,
va publicar que, amb accés a Mythos, havia preidentificat i corregit 271 vulnerabilitats
a la seva versió de Firefox abans de llançar-la. Dotze vegades més que amb el model anterior.
Amb Opus 4.6, fa dos mesos, en van trobar 22."

[Pausa d'1 segon]

"La mateixa font, Mozilla, confirmant la magnitud que va reportar Anthropic. Independent."

NOTES:
- Èmfasi en "font independent". Això és el que blinda contra el "fear-based marketing".
- El 21 d'abril és absolut, no relatiu. Si la xerrada és la setmana següent, "aquesta mateixa
  setmana" continua sent vàlid. Si és més tard, ajustar-ho.
-->

---
layout: center
---

<div class="max-w-6xl mx-auto px-8">
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    I això és la punta de l'iceberg
  </div>
  <div class="grid grid-cols-2 gap-10 items-center">
    <div>
      <div class="text-xs uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
        CyberGym, vulnerabilitats reals en codi obert
      </div>
      <img src="/fotos/chart-cybergym.png" class="w-full rounded-lg shadow-2xl bg-white p-3" />
      <div class="text-xs opacity-50 mt-2" style="font-family: 'Montserrat', sans-serif">
        Anthropic, system card §3.3.2 · 1.507 tasques
      </div>
    </div>
    <div class="space-y-6 text-lg" style="font-family: 'Montserrat', sans-serif">
      <div class="flex items-baseline gap-4">
        <div class="text-3xl font-black flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; min-width: 8rem">
          milers
        </div>
        <div class="opacity-90">
          de zero-days identificats en infraestructura crítica.
        </div>
      </div>
      <div class="flex items-baseline gap-4">
        <div class="text-3xl font-black flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; min-width: 8rem">
          10 h+
        </div>
        <div class="opacity-90">
          d'un expert humà: temps estimat
          per resoldre un cyber-range corporatiu.
          <span class="opacity-70">Mythos el va resoldre end-to-end. Sol.</span>
        </div>
      </div>
      <div class="pt-4 mt-4 border-t border-white/10 text-base opacity-80" style="font-family: 'Roboto Slab', serif; font-style: italic">
        Anthropic diu explícitament que les avaluacions existents
        ja no mesuren aquests models.
      </div>
    </div>
  </div>
</div>

<!--
VEU:
"I n'hi ha més. A l'esquerra teniu CyberGym, un benchmark de mil cinc-centes
vulnerabilitats reals en codi obert. Anthropic hi mesura els seus models.
La progressió és visible: Opus 4.5 al mig. Sonnet 4.6, una mica més. Opus 4.6,
just aquí. I Mythos, vuitanta-tres per cent, clarament al davant.

A la pàgina de Glasswing, Anthropic diu que Mythos ha identificat milers de
zero-days en infraestructura crítica.

I en proves externes, Mythos va completar de manera autònoma un cyber-range corporatiu,
una simulació d'atac a una empresa, que s'estima en més de 10 hores
de feina d'un expert humà. El primer model que ho aconsegueix."

[Pausa d'1 segon]

"La mateixa Anthropic diu, al system card, que les avaluacions que tenien ja no
mesuren aquest model."

NOTES:
- CyberGym mostra una progressió clara, no saturació. És la gràfica correcta.
- (Cybench es va treure perquè ja estava saturat amb Opus 4.6 i no s'hi distingia Mythos.)
- 10 h+ és la dada quantificable que més impacta: temps humà comparable.
- ~1,5 minuts.
-->

---
layout: center
class: text-center
---

<div class="max-w-4xl mx-auto px-8">
  <div class="text-2xl opacity-70 mb-8" style="font-family: 'Montserrat', sans-serif">
    Anthropic, a la pàgina oficial de Mythos:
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
VEU:
"I aquí arriba la decisió que fa aquesta història diferent de qualsevol altre
llançament d'IA frontier."

[Pausa, lectura de la diapositiva]

"Cito textualment: 'No tenim previst fer Mythos Preview de disponibilitat general'.
Això és un laboratori frontier que diu, sobre el model més capaç que ha construït,
que no surt al mercat."

NOTES:
- "Textualment" un altre cop. És un patró que construeix confiança amb la sala:
  quan cito, llegeixo literalment.
- Càrrega retòrica enorme. Deixar-la respirar.
- ~30 segons.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-3xl font-bold mb-3" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    En lloc d'això: Project Glasswing
  </div>
  <div class="text-base opacity-70 mb-6" style="font-family: 'Montserrat', sans-serif">
    Desplegament defensiu restringit a 12 partners de llançament públics
    <span class="opacity-90">+ ~40 organitzacions addicionals no llistades públicament.</span>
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
    + empremta digital criptogràfica de cada vulnerabilitat,
    prova que les coneixen sense haver de revelar quines són fins que es corregeixin.
  </div>
</div>

<!--
VEU:
"En lloc d'això, Anthropic distribueix Mythos a través d'un programa que anomenen
Project Glasswing. Dotze partners de llançament, els grans noms del sector
tecnològic nord-americà més JPMorgan Chase. I unes quaranta organitzacions
addicionals que Anthropic no ha fet públiques.

I per no revelar les vulnerabilitats abans de corregir-les, publiquen una empremta
digital criptogràfica de cadascuna, una signatura única que prova que les coneixen
sense haver de dir quines són."

[Pausa d'1 segon]

NOTES:
- Llista de partners SENSE comentar encara. Això és el Beat 5.
- En aquesta diapositiva la sala veu la llista per primer cop. La seva reacció inicial probablement
  serà "té sentit, són grans que poden defensar". El marc crític arriba al Beat 5.
- "Empremta digital criptogràfica" és llenguatge accessible per a la societat civil. Si algú
  pregunta detall tècnic al torn de preguntes: hash SHA-3 sobre un document que descriu l'error.
- "Anthropic no ha fet públiques" emfatitza l'opacitat: la sala podrà pensar
  "per què no se sap qui són?". Això és bo; el marc es desenvolupa al Beat 5.
- ~1,5 minuts.
-->

---
layout: center
class: text-center
---

<div class="max-w-3xl mx-auto px-8">
  <div class="text-3xl leading-relaxed font-light" style="font-family: 'Roboto Slab', serif">
    Fins aquí, aquesta és la història
    <div class="my-4">que <span style="color: #ff9416; font-weight: 700">Anthropic</span> vol explicar.</div>
  </div>
  <div v-click class="mt-12 text-2xl font-semibold opacity-90" style="font-family: 'Montserrat', sans-serif">
    Però la història té tres capes més.
  </div>
</div>

<!--
VEU (amb revelació amb clic):

[Visible des del principi]

"Fins aquí, aquesta és la història que Anthropic vol explicar."

[Pausa de 2 segons, deixar que la sala assenteixi. Després CLIC, apareix la segona línia]

"Però la història té tres capes més."

[Pausa de 2 segons. Aquesta transició és l'obertura del Beat 2]

NOTES:
- Revelació amb clic: la primera frase tanca el Beat 1; la segona obre el Beat 2.
- La pausa entre totes dues fa tota la feina retòrica.
- "Tres capes més" és una promesa estructural: correspon als beats 2, 3 i 4.
  El Beat 5 (asimetries) és la conseqüència de les tres capes, no una quarta capa.
- El to canvia aquí: de l'orientació a la inquietud reflexiva.
- ~30 segons.
-->

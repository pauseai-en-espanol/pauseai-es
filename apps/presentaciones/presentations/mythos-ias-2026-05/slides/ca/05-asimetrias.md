---
layout: section
class: text-center
---

<!--
Beat 5, Les asimetries que això produeix (12 min). El més llarg.
Tres sub-beats: el teu router · el teu banc · el teu mercat.
Aquí aterra tot. La sala ha de sentir que l'asimetria és a la seva butxaca.
NO operatiu, educatiu. Patró i bretxa, no receptes.
-->

# Les asimetries
## Tres mapes, l'un damunt de l'altre

<div class="text-base opacity-70 mt-8" style="font-family: 'Roboto Slab', serif; font-style: italic">
  La teva casa. El teu banc. El teu mercat.
</div>

<!--
VEU:
"Fins aquí, aquesta és la història d'un laboratori i un model. Els propers dotze minuts
són d'una altra cosa. Són de tres asimetries que produeix això que hem vist.

Us poso tres mapes, l'un damunt de l'altre. El primer és casa vostra.
El segon, el vostre banc. El tercer, el vostre mercat de treball.

En cap dels tres el ciutadà espanyol típic no és al costat correcte."

NOTES:
- Diapositiva de capçalera. Gir al mode personal.
- ~30 segons.
-->

---
layout: default
---

<!-- ===== 5a, EL TEU ROUTER ===== -->

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Mapa 1 · El teu router
  </div>
  <div class="grid grid-cols-2 gap-8 mt-8">
    <div>
      <div class="text-base font-bold mb-3" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">
        QUI ÉS A GLASSWING
      </div>
      <div class="space-y-1 text-sm" style="font-family: 'Montserrat', sans-serif">
        <div class="opacity-90">Amazon Web Services</div>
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
        <div class="opacity-50 italic mt-2">+ ~40 organitzacions addicionals no llistades</div>
      </div>
    </div>
    <div>
      <div class="text-base font-bold mb-3" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">
        QUI FA EL ROUTER DE CASA TEVA
      </div>
      <div class="space-y-2 text-sm" style="font-family: 'Montserrat', sans-serif">
        <div><span class="font-semibold">Movistar / O2</span> <span class="opacity-70">, MitraStar · Askey</span></div>
        <div><span class="font-semibold">Vodafone</span> <span class="opacity-70">, Sercomm · ZTE</span></div>
        <div><span class="font-semibold">Orange</span> <span class="opacity-70">, Sagemcom · Arcadyan · ZTE</span></div>
        <div><span class="font-semibold">Digi</span> <span class="opacity-70">, ZTE</span></div>
        <div><span class="font-semibold">MásMóvil</span> <span class="opacity-70">, ZTE</span></div>
      </div>
      <div class="mt-6 text-base font-bold" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        Intersecció amb Glasswing: cap.
      </div>
    </div>
  </div>
</div>

<!--
VEU:
"Mapa u. El teu router.

A l'esquerra, els dotze partners de llançament de Glasswing. I unes quaranta
organitzacions addicionals no llistades públicament.

A la dreta, els fabricants dels routers que els principals operadors
espanyols instal·len a les cases. Movistar i O2: MitraStar i Askey. Vodafone:
Sercomm i ZTE. Orange: Sagemcom, Arcadyan, ZTE. Digi i MásMóvil: ZTE.

[Pausa]

Intersecció entre tots dos costats: cap. Cap fabricant del router que
teniu a casa no apareix a la llista de partners de Glasswing."

NOTES:
- Dades verificades (C57). Si algú ho pregunta, fonts a banda ampla.
- "Intersecció": paraula tècnica però accessible. Fa el punt matemàticament.
- ~1,5 minuts.
-->

---
layout: center
class: text-center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-12" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    El patró estructural
  </div>
  <div class="grid grid-cols-3 gap-4 items-center">
    <div class="p-6 rounded-lg" style="background: rgba(255, 148, 22, 0.08); border: 1px solid rgba(255, 148, 22, 0.3)">
      <div class="text-base font-bold mb-2" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">PAS 1</div>
      <div class="text-sm leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Un model tipus Mythos troba
        un error al firmware
        d'un router domèstic.
      </div>
    </div>
    <div v-click="1" class="text-center text-3xl" style="color: #ff9416">→</div>
    <div v-click="1" class="p-6 rounded-lg" style="background: rgba(255, 148, 22, 0.08); border: 1px solid rgba(255, 148, 22, 0.3)">
      <div class="text-base font-bold mb-2" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">PAS 2</div>
      <div class="text-sm leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        L'atacant l'explota.
        El router li dona el control
        de la xarxa local.
      </div>
    </div>
  </div>
  <div v-click="2" class="mt-4 text-3xl text-center" style="color: #ff9416">↓</div>
  <div v-click="2" class="mt-4">
    <div class="p-6 rounded-lg max-w-2xl mx-auto" style="background: rgba(255, 148, 22, 0.08); border: 1px solid rgba(255, 148, 22, 0.3)">
      <div class="text-base font-bold mb-2" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">PAS 3</div>
      <div class="text-sm leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Des de la xarxa local: redirecció de trànsit, captura de credencials,
        enverinament d'actualitzacions, vector cap als ordinadors i mòbils de la casa.
      </div>
    </div>
  </div>
  <div v-click="3" class="mt-10 text-base opacity-70 italic max-w-3xl mx-auto" style="font-family: 'Roboto Slab', serif">
    El fabricant NO és a Glasswing. No va rebre cap anàlisi defensiva prèvia.
  </div>
</div>

<!--
VEU (amb revelació amb clic en tres passos):

[PAS 1 visible des del principi]

"El patró és simple, i deliberadament abstracte: no us vull donar la recepta.

Pas u: un model de la categoria de Mythos troba un error al firmware
del router. Que és exactament el que Mythos va fer amb FreeBSD-NFS."

[CLIC 1, apareix la fletxa → + PAS 2]

"Pas dos: un atacant amb accés a aquesta capacitat l'explota. Pren el control del
router."

[CLIC 2, apareix la fletxa ↓ + PAS 3]

"Pas tres: des del router, controla la xarxa local. I des d'aquí, redirecció
de trànsit, captura de credencials, enverinament d'actualitzacions: té
un vector cap als ordinadors i els mòbils que hi ha en aquesta xarxa. Casa teva."

[Pausa, després CLIC 3, apareix la frase final]

"El fabricant del teu router no és a Glasswing. No va rebre cap anàlisi defensiva
prèvia. El que passi, passarà."

NOTES:
- Revelació amb clic en 3 passos: PAS 1 visible, clic 1 = PAS 2 + fletxa,
  clic 2 = PAS 3 + fletxa, clic 3 = la frase final sobre Glasswing.
- "Deliberadament abstracte": explicitar la disciplina pedagògica.
- Cada clic acompanya una frase concreta. La sala processa cada pas.
- ~1 minut.
-->


---
layout: default
---

<div class="max-w-5xl mx-auto px-8 pt-4">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Tres detalls operatius de l'usuari espanyol típic
  </div>
  <div class="space-y-4 mt-6">
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05); border-left: 4px solid #ff9416">
      <div class="text-base font-bold mb-1" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">No tries el router</div>
      <div class="text-base opacity-90" style="font-family: 'Montserrat', sans-serif">
        El dona l'ISP. La majoria d'usuaris ni tan sols saben qui el fabrica.
      </div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05); border-left: 4px solid #ff9416">
      <div class="text-base font-bold mb-1" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">EOL silenciós</div>
      <div class="text-base opacity-90" style="font-family: 'Montserrat', sans-serif">
        Quan un dispositiu deixa de tenir suport del fabricant, continua desplegat en milers de llars.
        Ningú t'avisa.
      </div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05); border-left: 4px solid #ff9416">
      <div class="text-base font-bold mb-1" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">Les actualitzacions les controla l'ISP</div>
      <div class="text-base opacity-90" style="font-family: 'Montserrat', sans-serif">
        Quan hi ha un pedaç disponible, si n'hi ha, l'ISP decideix quan el desplega. Tu no.
      </div>
    </div>
  </div>
  <div class="mt-8 text-base font-semibold" style="font-family: 'Roboto Slab', serif">
    AWS, Apple, Google, Microsoft protegeixen els seus serveis amb Mythos.
    <span style="color: #ff9416">El teu router domèstic no es beneficia de cap d'aquestes anàlisis.</span>
  </div>
</div>

<!--
VEU:
"I per acabar aquest primer mapa, tres realitats operatives de l'usuari espanyol
típic que convé tenir presents.

Una: no tries el router. El dona l'ISP. La majoria de la gent ni tan sols sap qui
el fabrica.

Dues: el final de vida és silenciós. Quan un dispositiu deixa de rebre suport
del fabricant, continua desplegat en milers de llars. Ningú t'avisa.

Tres: les actualitzacions les controla l'ISP. Quan hi ha un pedaç, si n'hi ha,
l'ISP decideix quan el desplega. Tu no.

[Pausa]

AWS, Apple, Google, Microsoft protegeixen els seus serveis amb Mythos,
corregint vulnerabilitats abans que els atacants les trobin. El teu router
domèstic no es beneficia de cap d'aquestes anàlisis."

NOTES:
- Reflexió. La sala es queda processant "un moment, el meu router...".
- ~1 minut.
- Tanca el Mapa 1.
-->

---
layout: default
---

<!-- ===== 5b, EL TEU BANC ===== -->

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Mapa 2 · El teu banc
  </div>
  <div class="text-3xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    A un costat de l'Atlàntic
  </div>
  <div class="grid grid-cols-2 gap-6">
    <div class="p-5 rounded-lg" style="background: rgba(74, 222, 128, 0.06); border-left: 4px solid #4ade80">
      <div class="text-base font-bold mb-3" style="color: #4ade80; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">
        ESTATS UNITS · ACCÉS ACTIU
      </div>
      <div class="space-y-2 text-base" style="font-family: 'Montserrat', sans-serif">
        <div>· <span class="font-semibold">JPMorgan Chase</span>, partner de llançament de Glasswing.</div>
        <div>· <span class="font-semibold">Goldman Sachs, Citigroup, Bank of America, Morgan Stanley</span>, provant Mythos.</div>
        <div>· El <span class="font-semibold">secretari del Tresor</span> va convocar banquers a l'abril per promoure'n l'ús defensiu.</div>
      </div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.06); border-left: 4px solid #ff9416">
      <div class="text-base font-bold mb-3" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">
        ZONA EURO · SENSE ACCÉS
      </div>
      <div class="space-y-2 text-base" style="font-family: 'Montserrat', sans-serif">
        <div>· El <span class="font-semibold">BCE va convocar fa dues setmanes</span> els responsables de riscos dels principals bancs de l'eurozona, inclosos els <span class="font-semibold">quatre espanyols considerats entitats significatives</span>.</div>
        <div>· Va demanar <span class="font-semibold">plans de contingència</span>.</div>
        <div>· Els bancs europeus <span class="font-semibold">no hi tenen accés</span>. Lagarde ho ha reclamat. El Regne Unit el tindrà de manera "imminent".</div>
        <div>· El <span class="font-semibold">Banc d'Espanya</span> ja ha demanat a les entitats plans d'adopció.</div>
      </div>
    </div>
  </div>
  <div class="mt-6 text-sm opacity-60 italic text-center" style="font-family: 'Roboto Slab', serif">
    Fonts: anunci de Glasswing · Bloomberg · El País 29-04-2026
  </div>
</div>

<!--
VEU:
"Mapa dos. El teu banc. A un costat de l'Atlàntic.

Costat nord-americà, accés actiu: JPMorgan Chase és partner de llançament de
Glasswing. Goldman Sachs, Citigroup, Bank of America i Morgan Stanley estan
provant Mythos. I el secretari del Tresor va convocar banquers nord-americans
a l'abril per promoure'n l'ús defensiu.

[Pausa]

Costat europeu, sense accés: el Banc Central Europeu va convocar fa dues setmanes
els responsables de riscos dels principals bancs de l'eurozona, i entre
ells hi ha els quatre espanyols considerats entitats significatives. Per
a què els va convocar? Per demanar-los plans de contingència davant de Mythos.

Però els bancs europeus no tenen accés al model. Lagarde ho ha reclamat.
Anthropic diu que l'obrirà a empreses britàniques de manera imminent, sense data
per a la zona euro. El Banc d'Espanya ja ha demanat a les entitats espanyoles plans
d'adopció de la tecnologia.

[Pausa]

Tres setmanes en què el costat nord-americà fa servir l'eina defensivament.
Tres setmanes que el costat europeu no té."

NOTES:
- Verd per als EUA (accés, "guanyadors temporals"), taronja per a la UE/ES (sense accés).
- "Fa dues setmanes" es refereix a la convocatòria del BCE; la data exacta no és pública.
- ~2 minuts.
-->

---
layout: center
---

<div class="max-w-6xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-6 text-center" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    I la valoració pública europea de tot això
  </div>
  <div class="grid grid-cols-2 gap-8 items-center">
    <div>
      <img src="/fotos/lagarde.jpg" class="w-full h-auto rounded-lg shadow-2xl border border-white/10" />
      <div class="mt-2 text-xs opacity-40 text-right" style="font-family: 'Montserrat', sans-serif">
        © MEDEF · CC BY-SA 2.0
      </div>
    </div>
    <div>
      <blockquote class="text-xl leading-relaxed pl-6" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
        És un bon exemple
        d'<span style="color: #ff9416; font-weight: 700">una empresa responsable</span>
        que de sobte pensa: "Això podria ser realment bo, però si cau en males mans, podria ser realment dolent".
      </blockquote>
      <div class="mt-4 text-sm opacity-70 pl-6" style="font-family: 'Montserrat', sans-serif">
        Christine Lagarde, BCE, 29 d'abril de 2026
      </div>
      <div class="mt-8 pl-6 text-base font-semibold leading-relaxed" style="font-family: 'Roboto Slab', serif">
        La pregunta de l'obertura.
      </div>
      <div class="pl-6 text-base opacity-90" style="font-family: 'Roboto Slab', serif; font-style: italic">
        Ara amb tres capes de dades damunt la taula.
      </div>
    </div>
  </div>
</div>

<!--
VEU:
"I aquí, al final del segon mapa, recuperem la cita amb què hem obert
aquesta xerrada.

[Lectura de la diapositiva, lenta]

'És un bon exemple d'una empresa responsable que de sobte pensa: això podria
ser realment bo, però si cau en males mans, podria ser realment
dolent.'

Christine Lagarde. Vint-i-nou d'abril.

[Pausa de 3 segons]

Ara vosaltres teniu les tres capes que la presidenta del BCE tenia damunt la
taula quan va dir això. La paradoxa d'alineament confessada per Anthropic. El
framework retirat just a temps. La filtració del dia u.

[Pausa]

Empresa responsable? Ho decideix la sala."

NOTES:
- Retorn al Beat 0. Tancament de l'arc emocional iniciat al principi.
- La foto de Lagarde reapareix; la sala la recorda.
- "Ho decideix la sala": explícit que NO se'ls diu què han de pensar.
- Aquesta és probablement la diapositiva més carregada de la xerrada.
- ~2 minuts.
-->

---
layout: default
---

<div class="max-w-5xl mx-auto px-8 pt-4">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    I entre el teu compte i l'atacant
  </div>
  <div class="text-3xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    No hi ha només el teu banc
  </div>
  <div class="space-y-4 text-base" style="font-family: 'Montserrat', sans-serif">
    <div>
      Amb la PSD2, la regulació europea, la doble autenticació és obligatòria des del 2019.
      Combina dos factors de tres categories:
      <span class="opacity-80">una cosa que saps (PIN, contrasenya), una cosa que tens (mòbil, SMS, push), una cosa que ets (empremta, cara).</span>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.06); border-left: 4px solid #ff9416">
      <div class="text-sm font-semibold mb-2" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">
        EL PUNT ESTRUCTURAL
      </div>
      <div class="text-base leading-relaxed">
        Qualsevol 2FA depèn de la
        <span class="font-semibold">integritat del dispositiu</span>
        on reps el segon factor.
      </div>
      <div class="mt-3 text-base leading-relaxed opacity-90">
        Si l'atacant controla el dispositiu
        <span class="opacity-70">(router → xarxa → dispositiu, Mapa 1)</span>,
        tota la cadena cau. Tant se val si el banc fa servir SMS, push o biometria.
      </div>
    </div>
    <div class="mt-4 text-base font-semibold" style="font-family: 'Roboto Slab', serif">
      El teu banc fa bé la seva part. Però la seva part no és l'única.
      <span style="color: #ff9416">Mythos opera sobre tota la cadena.</span>
    </div>
  </div>
</div>

<!--
VEU:
"Una nota tècnica abans de tancar aquest mapa. Entre el vostre compte del banc i un
possible atacant no hi ha només el vostre banc.

Amb la regulació europea PSD2, la doble autenticació és obligatòria des del 2019.
Combina dos factors de tres categories: una cosa que sabeu, una cosa que teniu, una cosa
que sou. PIN, mòbil, empremta.

[Pausa]

I aquí arriba el punt estructural. Qualsevol doble autenticació, sigui SMS, sigui
push a una app, sigui biometria, depèn de la integritat del dispositiu on
rebeu el segon factor.

Si l'atacant controla el dispositiu, i aquí tornem al primer mapa, router,
xarxa, dispositiu, tota la cadena cau. Tant se val si el vostre banc fa servir SMS, push o
biometria. La part del banc s'evapora quan el dispositiu està compromès.

[Pausa]

El vostre banc fa bé la seva part. Però la seva part no és l'única. I Mythos opera
sobre tota la cadena."

NOTES:
- Tancament tècnic del Mapa 2.
- Argument estructural sense anomenar bancs concrets. La validesa no depèn de
  quin mètode faci servir cada entitat: el punt és que TOT 2FA depèn del dispositiu.
- Connexió explícita amb el Mapa 1: la cadena es compon, el dispositiu és la
  baula compartida.
- ~1,5 minuts.
-->

---
layout: section
class: text-center
---

<!-- ===== 5c, EL TEU MERCAT ===== -->

<div class="max-w-4xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-4" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Mapa 3 · El teu mercat
  </div>
  <div class="text-5xl font-bold leading-tight" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    I aquí deixem<br/>la ciberseguretat.
  </div>
</div>

<!--
VEU:
"Mapa tres. I aquí deixem la ciberseguretat."

[Pausa]

NOTES:
- Capçalera del sub-beat 5c. ~10 segons.
- "Deixem la ciberseguretat": gir conceptual. La sala para atenció.
-->

---
layout: center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-6" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Però abans, llegiu això, de la pàgina oficial de Glasswing
  </div>
  <blockquote class="text-2xl leading-relaxed pl-6" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
    Claude Mythos Preview és un
    <span style="color: #ff9416; font-weight: 700">model frontier de propòsit general</span>
    d'Anthropic, el més capaç que hem construït per a tasques de
    <span style="color: #ff9416; font-weight: 700">programació i agents</span>.
  </blockquote>
  <div class="mt-6 text-xs opacity-50 pl-6 italic" style="font-family: 'Montserrat', sans-serif">
    "Claude Mythos Preview is a general-purpose frontier model from Anthropic, our most capable yet for coding and agentic tasks."
  </div>
  <div class="mt-10 text-xl font-semibold leading-relaxed text-center" style="font-family: 'Roboto Slab', serif">
    Mythos no és només una eina cyber.
    <div class="mt-2" style="color: #ff9416">És el Claude més capaç per a tot.</div>
  </div>
</div>

<!--
VEU:
"A la pàgina oficial de Project Glasswing, Anthropic descriu Mythos així.
Cito textualment:

'Claude Mythos Preview és un model frontier de propòsit general d'Anthropic,
el més capaç que hem construït per a tasques de programació i agents.'

[Pausa de 2 segons]

Model frontier de propòsit general. El més capaç que han construït. Per a
programació i agents, que és el que són pràcticament totes les tasques professionals
d'avui quan en grates la superfície.

Mythos no és només una eina cyber. És el Claude més capaç que existeix.
Per a qualsevol cosa que un Claude faci bé."

NOTES:
- Gir conceptual. La sala ho processa: "un moment, no és només cyber...?"
- ~1 minut.
-->

---
layout: center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-6" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    I l'efecte sobre el mercat, segons un CISO a El País
  </div>
  <blockquote class="text-xl leading-relaxed pl-6 mb-6" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
    Les grans empreses es veuran obligades a disparar les seves inversions contra el cibercrim,
    amb la necessitat d'actuar molt més de pressa que fins ara.
    <div class="mt-4">
      Això farà
      <span style="color: #ff9416; font-weight: 700">guanyadores les entitats més grans
      i amb més capacitat inversora</span>,
      <span style="color: #ff9416; font-weight: 700">mentre que farà patir les de mida mitjana</span>.
    </div>
  </blockquote>
  <div class="text-sm opacity-70 pl-6" style="font-family: 'Montserrat', sans-serif">
    <span class="font-semibold">Miguel Ángel Thomas</span>, CISO de NTT DATA.
    <span class="opacity-60 italic"> En una entrevista a El País, 29 d'abril de 2026.</span>
  </div>
</div>

<!--
VEU:
"I això no ho dic jo. Ho diu Miguel Ángel Thomas, cap de
ciberseguretat de NTT DATA, en l'entrevista d'El País del vint-i-nou d'abril.

Cito:

'Les grans empreses es veuran obligades a disparar les seves inversions contra
el cibercrim, amb la necessitat d'actuar molt més de pressa que fins ara.
Això farà guanyadores les entitats més grans i amb més capacitat
inversora, mentre que farà patir les de mida mitjana.'

[Pausa]

Veu tècnica espanyola. Predicció concreta. L'asimetria competitiva no és una
afirmació de PauseAI: és el que un CISO explica a un diari de referència."

NOTES:
- Veu espanyola independent. Blinda contra l'acusació d'activisme.
- ~1 minut.
-->

---
layout: center
class: text-center
---

<div class="max-w-3xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-12" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    La pregunta oberta
  </div>
  <div class="space-y-5 text-2xl leading-relaxed" style="font-family: 'Roboto Slab', serif">
    <div>Quina empresa espanyola treballa amb aquesta eina?</div>
    <div>Quin hospital?</div>
    <div>Quina universitat?</div>
    <div>Quin mitjà?</div>
    <div>Quina administració?</div>
  </div>
  <div class="mt-12 text-lg opacity-70 italic" style="font-family: 'Roboto Slab', serif">
    La barrera no és el preu.<br/>
    Hi ha una tarifa pública:&nbsp;<span class="opacity-90">$25 per milió de tokens d'entrada.</span>
  </div>
  <div class="mt-4 text-xl font-semibold" style="font-family: 'Roboto Slab', serif; color: #ff9416">
    La barrera és la llista.
  </div>
</div>

<!--
VEU:
"I aquí hi ha les preguntes obertes, les que tanquen aquest mapa.

Quina empresa espanyola treballa amb aquesta eina?

[Pausa]

Quin hospital?

[Pausa]

Quina universitat?

[Pausa]

Quin mitjà?

[Pausa]

Quina administració?

[Pausa de 3 segons]

I una dada important: la barrera per accedir a Mythos no és el preu. Anthropic
publica la tarifa: vint-i-cinc dòlars per milió de tokens d'entrada. Hi ha
una tarifa.

La barrera és la llista. Una llista decidida a Califòrnia, sense participació
europea documentada. Si la teva empresa espanyola tingués el pressupost, no tindria
l'opció de pagar-ho. Perquè no se li ofereix."

NOTES:
- Les preguntes SENSE resposta a la pantalla. Lectura lenta. Les completa la sala.
- Pauses marcades: són la mateixa interrogació.
- "La barrera és la llista": frase clau del beat 5c.
- ~1,5 minuts.
-->

---
layout: default
---

<div class="max-w-5xl mx-auto px-8 pt-2">
<div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">I mentre parlem</div>
<div class="text-3xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">La llista no es decideix només a Califòrnia</div>
<div class="space-y-3 text-base" style="font-family: 'Montserrat', sans-serif">
<div class="flex gap-4 p-3 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
<div class="flex-shrink-0 w-20 font-bold" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">30 abr.</div>
<div class="opacity-90">Anthropic proposa ampliar Mythos de 50 a <span class="font-semibold">120 organitzacions</span>. La <span class="font-semibold">Casa Blanca bloqueja l'ampliació</span> per motius de seguretat. <span class="opacity-60 italic text-sm">NY Post / WSJ.</span></div>
</div>
<div class="flex gap-4 p-3 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
<div class="flex-shrink-0 w-20 font-bold" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">4 maig</div>
<div class="opacity-90">Trump considera una <span class="font-semibold">revisió governamental prèvia al llançament</span> dels models d'IA. Gir directe respecte al hands-off, motivat per Mythos. L'NSA ja fa servir Mythos per auditar el programari del govern dels EUA. <span class="opacity-60 italic text-sm">NYT.</span></div>
</div>
</div>
<div class="mt-6 p-4 rounded-lg" style="background: rgba(255, 148, 22, 0.08); border-left: 4px solid #ff9416">
<div class="text-base leading-relaxed" style="font-family: 'Roboto Slab', serif">
La negociació passa de ser <span class="font-semibold">unilateral a Califòrnia</span> a ser <span class="font-semibold">bilateral entre Califòrnia i Washington</span>.
<div class="mt-2" style="color: #ff9416; font-weight: 600">Europa no apareix en cap de les dues taules.</div>
</div>
</div>
</div>

<!--
VEU:
"I la llista, i això és important, no és estàtica. Mentre parlem aquí, està en
moviment.

[Pausa]

30 d'abril, fa cinc dies. New York Post, citant el Wall Street Journal.
Anthropic va proposar ampliar Mythos de cinquanta a cent vint organitzacions.
La Casa Blanca, que té l'última paraula sobre l'accés a aquesta tecnologia,
va bloquejar l'ampliació. Per motius de seguretat, diuen.

[Pausa]

4 de maig, ahir. New York Times. L'administració Trump, que va arribar al poder
amb una política hands-off sobre la IA, considera ara una revisió governamental
dels models prèvia al llançament. Cito el mateix NYT, això és literal: 'la política no
intervencionista va començar a canviar el mes passat, després que la startup
Anthropic anunciés Mythos'. Mythos ha desencadenat el gir de 180 graus regulador del
govern nord-americà. I, una dada addicional, l'NSA, l'Agència de Seguretat
Nacional, ja fa servir Mythos per auditar vulnerabilitats en el programari del
mateix govern.

[Pausa de 2 segons]

El que això vol dir: la llista deixa de ser unilateral d'Anthropic. Ara és
bilateral, entre San Francisco i Washington. Europa no hi apareix, ni en una taula
ni en l'altra."

NOTES:
- Diapositiva d'actualització amb les dues notícies mainstream més recents.
- 30 d'abr. (NY Post) i 4 de maig (NYT). Datables, citables, premsa de l'establishment.
- L'aterratge apuja l'aposta del marc anterior: Califòrnia → Califòrnia + Washington.
- ~1,5 minuts.
- Si la data de la xerrada és posterior al 4-5 de maig, comprovar si hi ha actualitzacions posteriors.
-->

---
layout: center
class: text-center
---

<div class="max-w-4xl mx-auto px-8">
<div class="text-sm uppercase tracking-widest opacity-60 mb-8" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">I des de la premsa espanyola</div>
<blockquote class="text-3xl leading-relaxed pl-8" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416; text-align: left">
Aquestes són les regles quan el nom del teu proveïdor de
<span style="color: #ff9416; font-weight: 700">seguretat nacional</span>
és Claude Mythos Preview.
</blockquote>
<div class="mt-6 text-sm opacity-60 italic pl-8 text-left" style="font-family: 'Montserrat', sans-serif">
<span class="font-semibold not-italic">El País</span>, article d'opinió, 3 de maig de 2026<br/>
Darío García de Viedma + Paula Oliver
</div>
</div>

<!--
VEU:
"I això no ho dic només jo. El País, fa dos dies, article d'opinió signat per Darío García
de Viedma i Paula Oliver. Cito la frase de tancament, textualment:

[Lectura lenta]

'Aquestes són les regles quan el nom del teu proveïdor de seguretat nacional és
Claude Mythos Preview.'"

[Pausa de 3 segons]

NOTES:
- Cita d'El País com a validació des de l'establishment espanyol. NO de PauseAI.
- La frase és el tancament literal de l'article. Impacta.
- Pausa llarga després de la cita. La sala processa que això no és activisme.
- ~30 segons.
-->

---
layout: center
class: text-center
---

<div class="max-w-3xl mx-auto px-8">
  <div class="text-3xl leading-relaxed font-light" style="font-family: 'Roboto Slab', serif">
    Aquestes són les
    <span style="color: #ff9416; font-weight: 700">tres asimetries</span>.
  </div>
  <div class="mt-10 text-2xl leading-relaxed" style="font-family: 'Roboto Slab', serif">
    Les dues primeres
    <span class="opacity-70 text-xl">(router i banc)</span>
    ja hi eren.
    <div class="mt-2" style="color: #ff9416; font-weight: 600">Mythos les fa decisives.</div>
  </div>
  <div class="mt-8 text-2xl leading-relaxed" style="font-family: 'Roboto Slab', serif">
    La tercera
    <span class="opacity-70 text-xl">(el mercat, l'accés per llista)</span>
    no existia abans.
    <div class="mt-2" style="color: #ff9416; font-weight: 600">La va crear.</div>
  </div>
</div>

<!--
VEU:
"Aquestes són les tres asimetries.

El teu router, al primer mapa.
El teu banc, al segon.
El teu mercat, al tercer.

[Pausa]

Les dues primeres ja hi eren abans de Mythos. Quotes de mercat dels fabricants,
fragmentació reguladora, dependència de la integritat del dispositiu. Latents.
El que fa Mythos és convertir-les en decisives: ara la diferència entre
defensors amb accés a la IA frontier i defensors sense és la diferència entre
corregir abans o després que l'atacant trobi l'error.

[Pausa]

La tercera, la de l'accés per llista, aquesta és nova. Aquesta no hi era abans.
Una llista que es decideix entre San Francisco i Washington. Sense bancs europeus,
sense pimes, sense administració pública espanyola. Aquesta asimetria la va crear Mythos."

[Pausa de 2 segons. Transició al tancament.]

NOTES:
- Aterratge del Beat 5. Distinció analítica precisa entre asimetries preexistents
  amplificades i una asimetria nova creada.
- "Les fa decisives" per a 1 i 2; "la va crear" per a 3. Calibratge honest.
- Marca el final del recorregut analític. El que ve ara és el tancament.
- ~1 minut.
-->

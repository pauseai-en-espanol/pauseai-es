---
layout: section
class: text-center
---

<!--
Beat 3, El framework que va canviar (7 min). Curiositat estructural.
La sala comença a veure un patró. NO editorialitzar: citar i deixar-ho aquí.
"Jo no us dic què n'heu de pensar. Us ensenyo les dades."
-->

# Capa 2
## El framework que va canviar

<!--
VEU:
"Segona capa. Anthropic té un framework per classificar el risc dels seus models.
L'anomenen Responsible Scaling Policy, RSP. Política d'Escalat Responsable.

Us explicaré què va passar amb aquest framework just abans de Mythos."

NOTES:
- Diapositiva de capçalera. ~10 s.
- To més analític que al Beat 2. Mode investigador.
-->

---
layout: default
---

<div class="max-w-5xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-1" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Abans de continuar, què és un ASL
  </div>
  <div class="text-3xl font-bold mb-2" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    AI Safety Level
  </div>
  <div class="text-sm opacity-70 mb-4" style="font-family: 'Roboto Slab', serif; font-style: italic">
    Els cinc nivells amb què Anthropic classifica el risc dels seus models.
  </div>
  <div class="space-y-2 text-sm" style="font-family: 'Montserrat', sans-serif">
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-1</div>
      <div class="opacity-90">Sense risc mesurable. <span class="opacity-60">Sistemes anteriors a la frontera actual.</span></div>
    </div>
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-2</div>
      <div class="opacity-90">Capacitats de frontera, risc limitat. <span class="opacity-60">Models com Claude 3.5 o GPT-4: molt capaços, però sense avantatge decisiu sobre un expert humà amb bones eines.</span></div>
    </div>
    <div class="flex items-baseline gap-4 p-3 rounded-lg" style="background: rgba(255, 148, 22, 0.12); border-left: 4px solid #ff9416">
      <div class="font-bold flex-shrink-0 w-20" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-3</div>
      <div>
        <span class="font-semibold">Ajuda significativa a persones sense formació tècnica</span>
        <span class="opacity-80"> per crear armes químiques, biològiques, radiològiques o nuclears (CBRN). O per executar ciberatacs autònoms.</span>
        <div class="text-xs opacity-70 mt-1 italic">Opus 4.6 es va desplegar sota aquest nivell.</div>
      </div>
    </div>
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-4</div>
      <div class="opacity-90">Ajuda significativa a estats amb els seus programes CBRN. <span class="opacity-60">O capacitat d'automatitzar la recerca en IA: el model millorant-se a si mateix sense humans en el bucle.</span></div>
    </div>
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-5</div>
      <div class="opacity-90">Capacitats dràsticament superiors a les humanes. <span class="opacity-60">Llindar en què la pèrdua de control humà sobre el sistema deixa de ser hipotètica.</span></div>
    </div>
  </div>
  <div class="mt-3 text-xs opacity-50 text-center" style="font-family: 'Montserrat', sans-serif">
    Framework definit i autoassignat per Anthropic. No és un estàndard de cap regulador.
  </div>
</div>

<!--
VEU:
"Abans de continuar, una nota ràpida. Què és un ASL?

ASL són les sigles d'AI Safety Level, nivell de seguretat d'IA. És el framework
amb què Anthropic, fins fa molt poc, classificava el risc dels seus models.
Cinc nivells. Els llegiré ràpid; val la pena retenir especialment el tres."

[Lectura de la diapositiva, lenta perquè cali]

"Nivell u: sense risc mesurable. Sistemes anteriors a la frontera actual.

Nivell dos: capacitats de frontera, risc limitat. Aquí hi han viscut models com
Claude 3.5 o GPT-4. Molt capaços, sí, però sense avantatge decisiu sobre un expert
humà amb bones eines.

Nivell tres, el que cal retenir: ajuda significativa a persones sense formació
tècnica per crear armes químiques, biològiques, radiològiques o nuclears. CBRN.
O per executar ciberatacs autònoms. Opus 4.6, el model anterior a Mythos,
es va desplegar sota aquest nivell. Això vol dir que Anthropic admet que el seu model
en producció pot donar uplift a algú sense formació científica per fabricar
una arma de destrucció massiva.

Nivell quatre: ajuda significativa a estats amb els seus programes CBRN. O capacitat
d'automatitzar la recerca en IA. Això últim és l'escenari en què el
model es millora a si mateix sense humans en el bucle.

Nivell cinc: capacitats dràsticament superiors a les humanes. Anthropic ho
defineix com el llindar en què la pèrdua de control humà sobre el sistema deixa
de ser hipotètica."

[Pausa]

"Una cosa més, a baix de tot. Aquest framework el defineix Anthropic. L'assigna
Anthropic. No és un estàndard de cap regulador. L'empresa s'examina a si
mateixa.

Tingueu present especialment l'ASL-3, el que Anthropic va assignar a Opus 4.6.
Anem a la diapositiva següent."

NOTES:
- Diapositiva pedagògica, ~90 segons. La sala la necessita per entendre el que ve.
- Definicions simplificades per a la societat civil, però apuntant a la dada més
  alarmant: CBRN explícit a l'ASL-3, automillora del model a l'ASL-4, pèrdua
  de control a l'ASL-5.
- Ressaltar visualment l'ASL-3 perquè és la referència que apareix a les diapositives
  següents (Opus 4.6 vs Mythos).
- Frase de tancament clau: framework d'autoregulació, no estàndard regulador.
  Fa aterrar l'asimetria de poder.
- Si algú al torn de preguntes demana detall: aquestes són les definicions de la RSP v2.x.
  Amb la RSP v3.0 (que és el que ve a la diapositiva següent), Anthropic ha
  retirat la terminologia, però les distincions conceptuals continuen presents.
-->

---
layout: center
class: text-center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-12" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Mencions del terme "AI Safety Level"
  </div>
  <div class="grid grid-cols-2 gap-12 items-center">
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        System card d'Opus 4.6
      </div>
      <div class="text-xs opacity-40 mb-3" style="font-family: 'Montserrat', sans-serif">
        Febrer de 2026
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        61
      </div>
    </div>
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        System card de Mythos
      </div>
      <div class="text-xs opacity-40 mb-3" style="font-family: 'Montserrat', sans-serif">
        Abril de 2026
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        3
      </div>
    </div>
  </div>
  <div class="mt-12 text-base opacity-50 italic" style="font-family: 'Roboto Slab', serif">
    Mateixa empresa. Mateix tipus de document. Dos mesos de diferència.
  </div>
</div>

<!--
VEU:
"Si obriu el system card d'Opus 4.6, el model anterior, llançat al febrer,
i hi cerqueu el terme 'AI Safety Level', hi trobareu seixanta-una mencions.

Si obriu el system card de Mythos, n'hi trobareu tres."

[Pausa de 2 segons]

"Mateixa empresa. Mateix tipus de document. Dos mesos de diferència. Tres aparicions
en lloc de seixanta-una."

NOTES:
- Xifra quantificable i reproduïble (ho vaig verificar amb grep).
- No editorialitzar. La sala en treu la seva pròpia conclusió.
- ~1 minut.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-1">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Resum de cada system card
  </div>
  <div class="grid grid-cols-2 gap-6">
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05); border: 1px solid rgba(255, 148, 22, 0.2)">
      <div class="text-sm font-bold mb-2" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        OPUS 4.6, FEBRER DE 2026
      </div>
      <blockquote class="text-sm leading-relaxed" style="font-family: 'Roboto Slab', serif">
        A partir de les proves descrites aquí,
        hem desplegat Claude Opus 4.6 sota l'estàndard
        <span style="color: #ff9416; font-weight: 700; background: rgba(255, 148, 22, 0.15); padding: 2px 4px; border-radius: 3px">
          AI Safety Level 3 Deployment and Security Standard
        </span>.
      </blockquote>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.05); border: 1px solid rgba(148, 163, 184, 0.2)">
      <div class="text-sm font-bold mb-2" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        MYTHOS, ABRIL DE 2026
      </div>
      <blockquote class="text-sm leading-relaxed" style="font-family: 'Roboto Slab', serif">
        El gran augment de capacitats de Claude Mythos Preview
        ens ha portat a decidir no fer-lo de disponibilitat general.
        En lloc d'això, l'estem fent servir com a part d'un programa
        de ciberseguretat defensiva amb un grup limitat de partners.
      </blockquote>
      <div class="mt-2 text-xs opacity-50 italic" style="font-family: 'Montserrat', sans-serif">
        No hi ha cap frase paral·lela sobre l'AI Safety Level.
      </div>
    </div>
  </div>
  <div v-click class="mt-6">
    <div class="text-xs uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
      El mateix system card de Mythos ho explica
    </div>
    <blockquote class="text-base leading-relaxed pl-5" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
      Amb versions anteriors de la nostra RSP, havíem de determinar si cada model
      requeria les mitigacions associades a un determinat
      <span class="opacity-60 line-through">"AI Safety Level"</span>
      per a un model d'amenaça donat.
      <span class="font-semibold" style="color: #ff9416">
        Amb la RSP v3.0, ja no fem servir el terme "AI Safety Levels"
        per a aquests llindars.
      </span>
    </blockquote>
    <div class="mt-2 text-xs opacity-50 pl-5 italic" style="font-family: 'Montserrat', sans-serif">
      "We no longer use the term 'AI Safety Levels' for these thresholds." · Mythos system card §2.1.1
    </div>
  </div>
</div>

<!--
VEU (amb revelació amb clic):

[Visible des del principi: tots dos resums de costat]

"Això es veu millor als resums dels dos documents.

Al resum d'Opus 4.6, frase literal: 'hem desplegat Claude Opus 4.6 sota
l'AI Safety Level 3 Deployment and Security Standard'. Una classificació dins
del marc. ASL-3.

Al resum de Mythos, la frase paral·lela: 'el gran augment de capacitats ens ha
portat a decidir no fer-lo de disponibilitat general'. Una decisió, no una
classificació. La classificació dins del marc no hi apareix."

[Pausa de 2 segons]

"Per què desapareix?"

[CLIC, apareix la cita explicativa a sota]

"El mateix system card de Mythos ho explica. Pàgina quinze, secció dos punt u.
Cito textualment:

'Amb versions anteriors de la nostra RSP, havíem de determinar si cada model
requeria les mitigacions associades a un determinat AI Safety Level per a un
model d'amenaça donat. Amb la RSP v3.0, ja no fem servir el terme AI Safety Levels
per a aquests llindars.'"

[Pausa de 2 segons]

"Anthropic acaba de retirar, la paraula és seva, la terminologia amb què classificava
els seus models. Ho diu ella mateixa."

NOTES:
- Revelació amb clic: plantejament (els resums paral·lels) + pregunta "per què?" en veu +
  clic que dona la resposta directament del mateix system card.
- "AI Safety Level" ratllat al bloc inferior: visual de la retirada del terme.
- Visual de costat potent per als resums; cita textual per tancar.
- ~2 min en total.
-->


---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-6" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Quan va canviar el framework
  </div>
  <div class="space-y-1">
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        FEBR. 2026
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        Anthropic adopta la <span class="font-semibold">RSP v3.0</span>, el framework abandona el terme "AI Safety Levels".
      </div>
    </div>
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        FEBR. 2026
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        Llançament d'<span class="font-semibold">Opus 4.6</span>, classificat sota el marc anterior, ASL-3.
      </div>
    </div>
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(255, 148, 22, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        ABR. 2026
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        Anthropic actualitza a la <span class="font-semibold">RSP v3.1</span>.
      </div>
    </div>
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(255, 148, 22, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        ABR. 2026
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        Llançament de <span class="font-semibold">Mythos</span>, primer system card publicat sota la nova RSP.
      </div>
    </div>
  </div>
  <blockquote class="mt-8 text-lg italic pl-6" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
    "This determination involves judgment calls."
    <div class="text-sm opacity-70 mt-2 not-italic">
      Aquesta determinació implica decisions de criteri.
    </div>
  </blockquote>
</div>

<!--
VEU:
"La cronologia completa.

Febrer de 2026: Anthropic adopta la versió 3.0 de la seva Responsible Scaling Policy.
Aquell mateix mes, llancen Opus 4.6, encara classificat sota el marc anterior, com a ASL-3.

Abril de 2026: Anthropic actualitza el framework a la versió 3.1. Aquell mateix mes,
llancen Mythos, el primer system card publicat sota la nova RSP. I en aquest, l'ASL
ja no es fa servir per als llindars.

I la mateixa RSP nova diu una cosa més. La determinació del risc deixa de ser binària,
'creues el llindar o no', i passa a ser, frase textual d'Anthropic, 'una decisió
de criteri'."

[Pausa de 2 segons]

NOTES:
- Cronologia visual. La coincidència temporal està documentada.
- "Judgment calls" en anglès amb la traducció a sota: la frase clau del canvi.
- ~1,5 minuts.
-->

---
layout: center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-6" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    I la nova RSP defineix "risc catastròfic" així
  </div>
  <blockquote class="text-xl leading-relaxed pl-6 mb-6" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
    Riscos previsibles i materials de dany a gran escala provinents dels models
    més avançats, incloent-hi, però sense limitar-s'hi:
  </blockquote>
  <div class="grid grid-cols-2 gap-6 mt-6">
    <div class="text-center p-6 rounded-lg" style="background: rgba(255, 148, 22, 0.1); border: 1px solid rgba(255, 148, 22, 0.3)">
      <div style="font-size: 5rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        50+
      </div>
      <div class="text-base mt-2 opacity-90" style="font-family: 'Montserrat', sans-serif">
        morts en un únic incident
      </div>
    </div>
    <div class="text-center p-6 rounded-lg" style="background: rgba(255, 148, 22, 0.1); border: 1px solid rgba(255, 148, 22, 0.3)">
      <div style="font-size: 5rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        $1B+
      </div>
      <div class="text-base mt-2 opacity-90" style="font-family: 'Montserrat', sans-serif">
        en danys financers
      </div>
    </div>
  </div>
  <div class="mt-8 text-sm opacity-50 italic" style="font-family: 'Roboto Slab', serif">
    Per sota d'aquests llindars, no entra en la categoria "catastrophic risk".
  </div>
</div>

<!--
VEU:
"I la nova RSP defineix què és un 'risc catastròfic' així. Cito la seva definició:
'riscos previsibles i materials de dany a gran escala provinents dels models
més avançats, incloent-hi, però sense limitar-s'hi, més de cinquanta morts en un únic
incident, o mil milions de dòlars en danys financers'.

Cinquanta morts. O mil milions de dòlars.

Per sota d'aquests llindars, no entra en la categoria de risc catastròfic
en el seu nou framework."

[Pausa de 2 segons]

NOTES:
- Dada cridanera. La sala es queda processant: "un moment, 49 morts no és
  oficialment catastròfic?".
- "Incloent-hi, però sense limitar-s'hi": Anthropic deixa la porta oberta a altres
  criteris. No editorialitzar.
- ~1,5 minuts.
-->

---
layout: center
class: text-center
---

<div class="max-w-3xl mx-auto px-8">
  <div class="text-2xl leading-relaxed font-light" style="font-family: 'Roboto Slab', serif">
    Tenim
    <div class="my-3"><span style="color: #ff9416; font-weight: 700">un model qualitativament nou</span>,</div>
    <div class="my-3">una <span style="color: #ff9416; font-weight: 700">paradoxa d'alineament</span> confessada per Anthropic,</div>
    <div class="my-3">i un <span style="color: #ff9416; font-weight: 700">framework de mesura que canvia</span> just a temps.</div>
  </div>
  <div class="mt-12 text-2xl font-semibold" style="font-family: 'Montserrat', sans-serif">
    Com en gestionen el desplegament?
  </div>
</div>

<!--
VEU:
"Fem balanç.

Tenim un model qualitativament nou, capaç de descobrir i explotar
vulnerabilitats a una velocitat que les avaluacions existents ja no mesuren.

Tenim una paradoxa d'alineament confessada per la mateixa Anthropic: el model
més ben alineat i alhora el més arriscat, segons ells, a causa del ritme de les
capacitats.

I tenim un framework de mesura que canvia just a temps: la terminologia
amb què es classificava aquest tipus de riscos s'ha retirat, i els llindars
que la substitueixen ara són 'decisions de criteri'.

Tres capes. La pregunta lògica següent és:

Com gestionen el desplegament d'aquest model?"

[Transició directa al Beat 4]

NOTES:
- Recapitulació + pont al Beat 4.
- "Just a temps": formulació deliberada, planteja la sospita sense afirmar-la.
  La sala la completa.
- ~1 minut.
-->

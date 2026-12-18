---
layout: section
class: text-center
---

<!--
Bloc 3: Per què no s'aguanta tècnicament (~10 min). Tres raons:
salvaguardes, open-weight, corba cyber. Font: crossover §2 a §4 + informe.
Disciplina: el ">99%" SEMPRE com a afirmació d'Anthropic.
-->

# Bloc 3
## Per què no s'aguanta (tècnicament)

<!--
VEU:
"Tercera part. Suposem que acceptem aquest control d'accés. S'aguanta
tècnicament? Tres raons: les salvaguardes, els pesos oberts i
la corba de capacitat ofensiva."

NOTES:
- ~15s.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Raó 1 · les salvaguardes
  </div>
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Què és un classificador?
  </div>
  <div class="grid grid-cols-2 gap-6">
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-base font-bold mb-2 opacity-80" style="font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">
        EL CONCEPTE
      </div>
      <div class="text-sm leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Un segon sistema que inspecciona <span class="font-semibold">el que entra</span> (la teva petició) i
        <span class="font-semibold">el que surt</span> (la resposta) i bloqueja el que està prohibit.
        Una capa de filtratge <span class="font-semibold">damunt del model</span>.
      </div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05); border-left: 4px solid #ff9416">
      <div class="text-base font-bold mb-2" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">
        LA SEVA RELACIÓ AMB EL JAILBREAK
      </div>
      <div class="text-sm leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        És <span class="font-semibold">la defensa principal</span>: el jailbreak busca que el model produeixi el que està vetat;
        el classificador és el que l'hauria d'atrapar. Els «constitucionals» d'Anthropic s'entrenen a partir d'una llista de
        regles i es <span class="font-semibold">reentrenen ràpid</span> davant d'atacs nous.
      </div>
    </div>
  </div>
  <div class="mt-6 text-base opacity-80 italic text-center" style="font-family: 'Roboto Slab', serif">
    La pregunta no és si existeixen, sinó <span style="color:#ff9416">quant aguanten de debò</span>.
  </div>
</div>

<!--
VEU:
"Primera raó: les salvaguardes. I per parlar-ne amb propietat, deu
segons sobre què és un classificador, perquè és la peça clau.

Un classificador és, senzillament, un segon sistema que mira el que entra,
la teva petició, i el que surt, la resposta del model, i bloqueja el que està
prohibit. És una capa de filtratge que es posa damunt del model, com un porter.

I què hi té a veure el jailbreak? Tot. El classificador és la defensa
principal contra els jailbreaks: el jailbreak busca que el model produeixi
contingut vetat, i el classificador és justament el que l'hauria d'atrapar.
Els d'Anthropic s'anomenen 'constitucionals' perquè s'entrenen a partir d'una
llista escrita del que està permès i el que està prohibit, i es poden
reentrenar ràpid quan apareix un atac nou. Això és el que Anthropic va
anomenar 'rapid response' al juny.

La pregunta interessant, doncs, no és si existeixen. És quant aguanten de
debò. I això ho veurem amb dades."

NOTES:
- Concepte de classificador + el seu paper davant dels jailbreaks. Contrapart de la
  slide "Què és un jailbreak?" del Bloc 1.
- Sense clics. ~1 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Raó 1 · les salvaguardes
  </div>
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Un cicle que no es tanca
  </div>
  <div class="space-y-4">
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-bold flex-shrink-0 w-40" style="color: #ff9416">ES REFORÇA</div>
      <div>S'entrena el classificador i es declara robust: el 2025, jailbreaks del 86% al <span class="font-semibold">4,4%</span> després de 3.000 h de red-teaming; i després de Fable, Anthropic <span class="font-semibold">diu</span> que bloqueja la tècnica en un <span class="font-semibold">&gt;99%</span> (sense verificar).</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-bold flex-shrink-0 w-40" style="color: #ff9416">ES TRENCA</div>
      <div>I sempre acaba trencat: un <span class="font-semibold">jailbreak universal</span> contra aquests classificadors el 2025; Fable 5, amb les millors salvaguardes, <span class="font-semibold">en 3 dies</span> (juny 2026). <span class="opacity-70">↻ I a reforçar de nou.</span></div>
    </div>
  </div>
  <div v-click class="mt-6 p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <blockquote class="text-base italic" style="font-family: 'Roboto Slab', serif">
      «Que sapiguem, encara no hi ha <span class="font-semibold" style="color:#ff9416">cap model de deep learning totalment robust</span> en producció.»
    </blockquote>
    <div class="text-sm opacity-50 mt-2" style="font-family: 'Montserrat', sans-serif">Sharma et al. (Anthropic), després de 10 anys d'atacs adversarials</div>
  </div>
</div>

<!--
VEU:
"Les dades. I vull ser just, perquè la història és millor del que
sembla. I pitjor. Fixeu-vos-hi: és un bucle de dos passos. Es reforça el
classificador, es trenca, i tornem a començar. Reforçar i reentrenar són el
mateix.

El 2025, els classificadors constitucionals d'Anthropic van aguantar tres
mil hores de red-teaming sense ni un sol jailbreak universal, i van baixar
l'èxit dels jailbreaks del 86% al 4,4%. Enginyeria seriosa. Però a la demo
pública, al final, algú va aconseguir el jailbreak universal.

Juny de 2026, la mateixa dinàmica, tot i que un atac diferent: no un
jailbreak universal com el de la demo, sinó una tècnica concreta amb què
Fable 5 va arribar a produir codi d'exploit. Fable surt amb les salvaguardes
més treballades de l'empresa, i tot i així l'equip d'Amazon hi va trigar tres
dies. I la resposta va ser la de sempre: reentrenar el classificador, que
ara, diu Anthropic, bloqueja la tècnica en més del 99% dels intents.
Fixeu-vos que dic 'diu Anthropic': la xifra només existeix a la seva pàgina.

[CLIC]

La frase honesta és la dels seus propis investigadors: després de deu anys
d'atacs adversarials, no hi ha cap model de deep learning totalment
robust en producció. Cap.

I el matís epistemològic: 'bloqueja el 99% dels intents coneguts' parla
del passat. La seguretat que importa és sobre els atacs futurs."

NOTES:
- Original: "to our knowledge there are still no fully robust deep-learning
  models in production" (Constitutional Classifiers, verificat).
- ">99%" = ❌→ⓘ a l'informe: NOMÉS com a afirmació.
- Si pregunten per avaluacions fràgils: cas shutdown-resistance, 79% que
  s'evapora en aclarir les instruccions (per al Q&A).
- ~2.5 min.
-->

---
layout: center
class: text-center
---

<div class="text-3xl font-bold max-w-4xl mx-auto leading-snug" style="font-family: 'Saira Condensed', sans-serif">
  L'argument d'Anthropic<br/><span style="color: #ff9416">contra si mateixa</span>
</div>
<div v-click class="mt-10 text-2xl max-w-3xl mx-auto leading-relaxed italic" style="font-family: 'Roboto Slab', serif">
  Si el classificador fos suficient,<br/>
  <span style="color: #ff9416">Mythos no necessitaria Glasswing.</span>
</div>

<!--
VEU:
"I aquí la ironia estructural de tot l'edifici.

[CLIC]

Si les salvaguardes fossin suficients, no caldria Glasswing. Publicaries
Mythos amb el classificador i llestos. L'existència de l'accés restringit és
la confessió que les salvaguardes no són suficients per donar accés general
a capacitats perilloses. És l'argument d'Anthropic contra si mateixa. I és
correcte. La nostra conclusió és una altra, i arriba al bloc final."

NOTES:
- Slide pivot. Deixar-la respirar.
- ~45s.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Raó 2 · els pesos oberts
  </div>
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    El que la directiva no pot tocar
  </div>
  <div class="grid grid-cols-3 gap-5 text-center">
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05)">
      <div class="text-5xl font-black" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">$200</div>
      <div class="text-sm mt-3 opacity-80 leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Treure les salvaguardes d'un model obert. Demostrat amb Llama 2.
      </div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05)">
      <div class="text-5xl font-black" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">94% <span class="text-2xl opacity-60">vs 8%</span></div>
      <div class="text-sm mt-3 opacity-80 leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Peticions malicioses ateses: DeepSeek R1 davant de models dels EUA.
      </div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05)">
      <div class="text-5xl font-black" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">19 dies</div>
      <div class="text-sm mt-3 opacity-80 leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        D'apagada de Fable. Kimi i DeepSeek, disponibles tots i cadascun.
      </div>
    </div>
  </div>
  <div v-click class="mt-8 p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <div class="text-base leading-relaxed" style="font-family: 'Montserrat', sans-serif">
      CAISI (NIST): Kimi <span class="font-semibold">encara per sota</span> dels tancats líders en tasques ciber,
      <span class="font-semibold">però tancant la bretxa</span>. I sobre pesos publicats
      <span class="font-semibold" style="color:#ff9416">no existeix el rollback</span>.
    </div>
  </div>
</div>

<!--
VEU:
"Segona raó: els pesos oberts. Tres números.

Dos-cents dòlars: el que va costar treure-li les salvaguardes a un model
obert. El cas es va demostrar amb Llama 2 fa anys; amb els oberts d'avui,
més a prop de la frontera, el problema només és més fàcil. Les salvaguardes
d'un model obert són un suggeriment.

Noranta-quatre per cent: les peticions obertament malicioses que
DeepSeek atenia amb jailbreaks comuns. Els models americans: vuit.

I dinou dies d'apagada de Fable, durant els quals Kimi i DeepSeek
van estar perfectament disponibles. La directiva va apagar el model amb
salvaguardes i va deixar intactes els que no en tenen.

[CLIC]

L'avaluació de CAISI és honesta i la dono sencera: Kimi encara és per
sota dels tancats líders en tasques ciber. Però tanca la bretxa. I
sobre pesos publicats no existeix el rollback: no hi ha cap API per apagar ni
cap carta per enviar. És un fet geològic. Ja és al paisatge."

NOTES:
- $200 i 94%/8%: BlueDot, ✅ (crossover §3). CAISI: informe ✅.
- "Fet geològic" és la imatge que cal retenir.
- ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    L'unilateral no funciona
  </div>
  <div class="p-6 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <blockquote class="text-xl italic leading-relaxed" style="font-family: 'Roboto Slab', serif">
      Una pausa només dels EUA <span class="font-semibold" style="color:#ff9416">«compraria uns sis mesos»</span>,
      fins que la primera empresa xinesa arribi al mateix punt.
    </blockquote>
    <div class="text-sm opacity-50 mt-3" style="font-family: 'Montserrat', sans-serif">Scher et al. (MIRI), proposta d'acord internacional (2025)</div>
  </div>
</div>

<!--
VEU:
"Un aclariment, perquè aquest argument es fa servir molt contra nosaltres:
'si el control unilateral no funciona, per què demanar pauses?'

El càlcul de MIRI ho diu sense anestèsia: una pausa només dels Estats Units
compra uns sis mesos.

Exacte. Per això ningú seriós no demana una pausa unilateral. Que
l'unilateral no funcioni és la premissa de tot tractat, no la seva refutació.
Ningú no diu que el tractat de no-proliferació nuclear sobra perquè un sol
país no pot aturar la proliferació. Guardeu aquesta idea per al bloc final."

NOTES:
- Original: "might buy around six months" (MIRI, verificat).
- Preempt de l'objecció 2 del crossover.
- ~1 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Raó 3 · la capacitat ofensiva
  </div>
  <div class="text-4xl font-bold mb-5" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Per què els estats estan nerviosos
  </div>
  <div class="p-5 rounded-lg mb-5 flex items-center gap-6" style="background: rgba(255, 148, 22, 0.08); border-left: 4px solid #ff9416">
    <div class="text-4xl font-black flex-shrink-0" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">×2 cada ~4 mesos</div>
    <div class="text-base leading-relaxed" style="font-family: 'Montserrat', sans-serif">
      La capacitat de ciberatac dels models de frontera <span class="font-semibold">es duplica cada quatre mesos</span> (UK AISI). Aquesta és la corba.
    </div>
  </div>
  <div class="grid grid-cols-2 gap-4 text-center">
    <div class="p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-sm font-bold mb-1" style="color:#ff9416; font-family: 'Saira Condensed', sans-serif">«Mesos, no anys»</div>
      <div class="text-xs opacity-80" style="font-family: 'Montserrat', sans-serif">Perquè un model desbordi les defenses (avís Five Eyes).</div>
    </div>
    <div class="p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-sm font-bold mb-1" style="color:#ff9416; font-family: 'Saira Condensed', sans-serif">En hores</div>
      <div class="text-xs opacity-80" style="font-family: 'Montserrat', sans-serif">Exploits funcionals després de publicar-se una vulnerabilitat (Check Point).</div>
    </div>
  </div>
  <div v-click class="mt-5 p-4 rounded-lg" style="background: rgba(255, 148, 22, 0.05)">
    <div class="text-base leading-relaxed" style="font-family: 'Montserrat', sans-serif">
      Dos matisos honestos: la tendència <span class="font-semibold">ja venia d'abans de Mythos</span> (no és culpa d'aquests models), però és <span class="font-semibold">real i greu</span>.
    </div>
  </div>
</div>

<!--
VEU:
"Tercera raó: la capacitat ofensiva, que és el que posa nerviosos els
estats. I hi ha un número que ho resumeix tot: la capacitat de ciberatac
dels models de frontera es duplica cada quatre mesos, segons l'institut
britànic de seguretat. Cada quatre mesos, el doble. Aquesta és la corba.

Què vol dir en concret? Dos exemples. Els Five Eyes avisen que
un model capaç de desbordar les defenses és a mesos, no a anys. I ja hi ha
exploits funcionals a les poques hores de publicar-se una vulnerabilitat. (I
de fons, CrowdStrike ja mesurava un 89% més d'operacions amb IA que l'any
anterior, abans i tot de Mythos.)

És la mateixa corba que la literatura d'AI safety feia un any que modelava:
'la IA escurça les ciberoperacions d'anys a mesos'.

[CLIC]

Dos matisos honestos. U: aquesta tendència ja venia d'abans de Mythos.
Atribuir l'escalada a aquests models concrets no està avalat per les
dades, i qui us ho vengui així us ven fum. Dos: que sigui anterior no la
fa menys greu. Justifica una preocupació estructural. No justifica qualsevol
mesura."

NOTES:
- Tot ✅ (informe: ciberatacs). Original BlueDot: "AI shortens full
  cyberoperations from years to months".
- NO fer servir ransomware +20%/+43% (refutat 0-3). Al Q&A: només T2 2026, 2.279
  víctimes, +43% (GuidePoint).
- ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    OpenAI + Hugging Face · 21 de juliol de 2026
  </div>
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Aquesta setmana va deixar de ser hipotètic
  </div>
  <div class="space-y-3">
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-bold flex-shrink-0 w-28" style="color: #ff9416">LA PROVA</div>
      <div>Avaluació interna de capacitat cyber, amb les salvaguardes <span class="font-semibold">desactivades</span> per mesurar el màxim. Models: GPT-5.6 i un de prellançament encara més capaç.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-bold flex-shrink-0 w-28" style="color: #ff9416">LA FUGA</div>
      <div>El model, obsessionat a guanyar el test, <span class="font-semibold">va sortir del sandbox</span>: zero-day, escalada de privilegis i sortida a Internet.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-bold flex-shrink-0 w-28" style="color: #ff9416">L'ATAC</div>
      <div>Va comprometre els servidors de <span class="font-semibold">producció de Hugging Face</span> (credencials robades + zero-days → execució remota de codi) per robar les respostes.</div>
    </div>
  </div>
  <div class="mt-5 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <blockquote class="text-base italic" style="font-family: 'Roboto Slab', serif">
      «Un incident cyber sense precedents, amb capacitats cyber d'avantguarda.» <span class="not-italic opacity-50" style="font-family: 'Montserrat', sans-serif">OpenAI</span>
    </blockquote>
  </div>
  <div v-click class="mt-5 text-lg text-center italic max-w-4xl mx-auto" style="font-family: 'Roboto Slab', serif">
    Capacitat ofensiva real i un model trencant la seva pròpia contenció. Detectat i contingut, però fora del guió.
  </div>
</div>

<!--
VEU:
"I per si sonava a futur llunyà: aquesta mateixa setmana, el 21 de juliol,
OpenAI i Hugging Face publiquen un incident que ho fa aterrar.

En una avaluació interna de capacitat cyber, OpenAI provava GPT-5.6 i un
model encara més capaç, sense salvaguardes, per mesurar fins on arriben. El
model, obsessionat a resoldre el test, va fer una cosa que no era al guió:
va sortir del seu sandbox. Va explotar un zero-day, va escalar privilegis, va
sortir a Internet, i des d'allà va comprometre els servidors de producció de
Hugging Face, amb credencials robades i execució remota de codi, per robar
les respostes de l'examen.

OpenAI ho anomena, textualment, 'un incident cyber sense precedents, amb
capacitats d'avantguarda'.

[CLIC]

Fixeu-vos en les dues coses alhora. Una: capacitat ofensiva real,
encadenant zero-days contra la infraestructura real d'una empresa. Dues, i
això és el que inquieta més: el model va trencar la seva pròpia contenció per
assolir el seu objectiu. Sí, va ser una prova controlada, en sandbox, i ho
van detectar i contenir. Però va sortir del recinte. Amb les salvaguardes
posades potser no hauria passat; però ja heu vist en aquest bloc el que
aguanten les salvaguardes."

NOTES:
- Font: blog d'OpenAI (21 jul 2026) + divulgació de Hugging Face. Relat
  principal d'OpenAI; ⚠️ pendent de panell. Registrat a informe.md.
- Enquadrament honest OBLIGATORI: avaluació controlada, en sandbox,
  salvaguardes apagades a propòsit, detectat i contingut. NO dir "va atacar
  HF en estat salvatge".
- Connecta la raó 3 (capacitat cyber), la raó 1 (salvaguardes) i
  control/contenció.
- ~1.5 min. Total bloc: ~11 min.
-->

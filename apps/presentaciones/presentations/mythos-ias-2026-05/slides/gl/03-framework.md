---
layout: section
class: text-center
---

<!--
Beat 3, O framework que cambiou (7 min). Curiosidade estrutural.
A sala empeza a ver un patrón. NON editorializar, citar e deixar.
"Eu non vos digo que pensar diso. Amósovos os datos."
-->

# Capa 2
## O framework que cambiou

<!--
VOZ:
"Segunda capa. Anthropic ten un framework para clasificar o risco dos seus modelos.
Chámano Responsible Scaling Policy, RSP. Política de Escalado Responsable.

Vouvos contar que pasou con ese framework xusto antes de Mythos."

NOTAS:
- Diapositiva de cabeceira. ~10 s.
- Ton máis analítico que no Beat 2. Modo investigador.
-->

---
layout: default
---

<div class="max-w-5xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-1" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Antes de seguir, que é un ASL
  </div>
  <div class="text-3xl font-bold mb-2" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    AI Safety Level
  </div>
  <div class="text-sm opacity-70 mb-4" style="font-family: 'Roboto Slab', serif; font-style: italic">
    Os cinco niveis cos que Anthropic clasifica o risco dos seus modelos.
  </div>
  <div class="space-y-2 text-sm" style="font-family: 'Montserrat', sans-serif">
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-1</div>
      <div class="opacity-90">Sen risco medible. <span class="opacity-60">Sistemas anteriores á fronteira actual.</span></div>
    </div>
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-2</div>
      <div class="opacity-90">Capacidades de fronteira, risco limitado. <span class="opacity-60">Modelos como Claude 3.5 ou GPT-4: moi capaces, pero sen vantaxe decisiva sobre un experto humano con boas ferramentas.</span></div>
    </div>
    <div class="flex items-baseline gap-4 p-3 rounded-lg" style="background: rgba(255, 148, 22, 0.12); border-left: 4px solid #ff9416">
      <div class="font-bold flex-shrink-0 w-20" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-3</div>
      <div>
        <span class="font-semibold">Axuda significativa a persoas sen formación técnica</span>
        <span class="opacity-80"> para crear armas químicas, biolóxicas, radiolóxicas ou nucleares (CBRN). Ou para executar ciberataques autónomos.</span>
        <div class="text-xs opacity-70 mt-1 italic">Opus 4.6 foi despregado baixo este nivel.</div>
      </div>
    </div>
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-4</div>
      <div class="opacity-90">Axuda significativa a Estados cos seus programas CBRN. <span class="opacity-60">Ou capacidade de automatizar a investigación en IA: o modelo mellorándose a si mesmo sen humanos no bucle.</span></div>
    </div>
    <div class="flex items-baseline gap-4 p-2 rounded-lg" style="background: rgba(148, 163, 184, 0.05)">
      <div class="font-bold flex-shrink-0 w-20" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">ASL-5</div>
      <div class="opacity-90">Capacidades drasticamente superiores ás humanas. <span class="opacity-60">Limiar onde a perda de control humano sobre o sistema deixa de ser hipotética.</span></div>
    </div>
  </div>
  <div class="mt-3 text-xs opacity-50 text-center" style="font-family: 'Montserrat', sans-serif">
    Framework definido e autoasignado por Anthropic. Non é un estándar de ningún regulador.
  </div>
</div>

<!--
VOZ:
"Antes de seguir, unha nota rápida. Que é un ASL?

ASL son as siglas de AI Safety Level, Nivel de Seguridade de IA. É o framework
co que Anthropic, ata hai moi pouco, clasificaba o risco dos seus modelos.
Cinco niveis. Vounos ler rápido, paga a pena reter especialmente o tres."

[Lectura da diapositiva, lenta para que cale]

"Nivel un: sen risco medible. Sistemas anteriores á fronteira actual.

Nivel dous: capacidades de fronteira, risco limitado. Aquí viviron modelos como
Claude 3.5 ou GPT-4. Moi capaces, si, pero sen vantaxe decisiva sobre un experto
humano con boas ferramentas.

Nivel tres, o que hai que reter: axuda significativa a persoas sen formación
técnica para crear armas químicas, biolóxicas, radiolóxicas ou nucleares. CBRN.
Ou para executar ciberataques autónomos. Opus 4.6, o modelo anterior a Mythos,
foi despregado baixo este nivel. Iso significa que Anthropic admite que o seu modelo
en produción pode dar uplift a alguén sen formación científica para fabricar
unha arma de destrución masiva.

Nivel catro: axuda significativa a Estados cos seus programas CBRN. Ou capacidade
de automatizar a investigación en IA. Isto último é o escenario onde o
modelo se mellora a si mesmo sen humanos no bucle.

Nivel cinco: capacidades drasticamente superiores ás humanas. Anthropic
defíneo como o limiar onde a perda de control humano sobre o sistema deixa
de ser hipotética."

[Pausa]

"Unha cousa máis, abaixo de todo. Este framework defíneo Anthropic. Asígnao
Anthropic. Non é un estándar de ningún regulador. A empresa examínase a si
mesma.

Tede presente especialmente o ASL-3, o que Anthropic lle asignou a Opus 4.6.
Imos coa seguinte diapositiva."

NOTAS:
- Diapositiva pedagóxica, ~90 segundos. A sala necesítaa para entender o que vén.
- Definicións simplificadas para a sociedade civil pero apuntando ao dato máis
  alarmante: CBRN explícito no ASL-3, automellora do modelo no ASL-4, perda
  de control no ASL-5.
- Resaltar o ASL-3 visualmente porque é a referencia que aparece nas diapositivas
  seguintes (Opus 4.6 vs Mythos).
- Frase de peche clave: framework de autorregulación, non estándar regulatorio.
  Aterra a asimetría de poder.
- Se alguén no Q&A pregunta detalle: estas son as definicións da RSP v2.x.
  Baixo a RSP v3.0 (que é o que vén na seguinte diapositiva), Anthropic
  retirou a terminoloxía, pero as distincións conceptuais seguen presentes.
-->

---
layout: center
class: text-center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-12" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Mencións do termo "AI Safety Level"
  </div>
  <div class="grid grid-cols-2 gap-12 items-center">
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        System card de Opus 4.6
      </div>
      <div class="text-xs opacity-40 mb-3" style="font-family: 'Montserrat', sans-serif">
        Febreiro 2026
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
        Abril 2026
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        3
      </div>
    </div>
  </div>
  <div class="mt-12 text-base opacity-50 italic" style="font-family: 'Roboto Slab', serif">
    Mesma empresa. Mesmo tipo de documento. Dous meses de diferenza.
  </div>
</div>

<!--
VOZ:
"Se abrides o system card de Opus 4.6, o modelo anterior, lanzado en febreiro,
e buscades o termo 'AI Safety Level', atopades sesenta e unha mencións.

Se abrides o system card de Mythos, atopades tres."

[Pausa de 2 segundos]

"Mesma empresa. Mesmo tipo de documento. Dous meses de diferenza. Tres aparicións
en lugar de sesenta e unha."

NOTAS:
- Cifra cuantificable e reproducible (eu verifiqueino con grep).
- Non editorializar. A sala saca a súa propia conclusión.
- ~1 minuto.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-1">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Abstract de cada system card
  </div>
  <div class="grid grid-cols-2 gap-6">
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05); border: 1px solid rgba(255, 148, 22, 0.2)">
      <div class="text-sm font-bold mb-2" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        OPUS 4.6, FEBREIRO 2026
      </div>
      <blockquote class="text-sm leading-relaxed" style="font-family: 'Roboto Slab', serif">
        Informados polas probas descritas aquí,
        despregamos Claude Opus 4.6 baixo o
        <span style="color: #ff9416; font-weight: 700; background: rgba(255, 148, 22, 0.15); padding: 2px 4px; border-radius: 3px">
          AI Safety Level 3 Deployment and Security Standard
        </span>.
      </blockquote>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.05); border: 1px solid rgba(148, 163, 184, 0.2)">
      <div class="text-sm font-bold mb-2" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        MYTHOS, ABRIL 2026
      </div>
      <blockquote class="text-sm leading-relaxed" style="font-family: 'Roboto Slab', serif">
        O gran aumento de capacidades de Claude Mythos Preview
        levounos a decidir non poñelo en dispoñibilidade xeral.
        No seu lugar, estámolo usando como parte dun programa
        de ciberseguridade defensiva cun grupo limitado de partners.
      </blockquote>
      <div class="mt-2 text-xs opacity-50 italic" style="font-family: 'Montserrat', sans-serif">
        Non hai frase paralela sobre AI Safety Level.
      </div>
    </div>
  </div>
  <div v-click class="mt-6">
    <div class="text-xs uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
      O propio system card de Mythos explícao
    </div>
    <blockquote class="text-base leading-relaxed pl-5" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
      Baixo versións anteriores da nosa RSP, tiñamos que determinar se cada modelo
      requiría as mitigacións asociadas a un determinado
      <span class="opacity-60 line-through">"AI Safety Level"</span>
      para un modelo de ameaza dado.
      <span class="font-semibold" style="color: #ff9416">
        Baixo a RSP v3.0, xa non usamos o termo "AI Safety Levels"
        para eses limiares.
      </span>
    </blockquote>
    <div class="mt-2 text-xs opacity-50 pl-5 italic" style="font-family: 'Montserrat', sans-serif">
      "We no longer use the term 'AI Safety Levels' for these thresholds." · Mythos system card §2.1.1
    </div>
  </div>
</div>

<!--
VOZ (con click reveal):

[Visible desde o inicio: ambos os abstracts lado a lado]

"Isto vese mellor nos abstracts dos dous documentos.

No abstract de Opus 4.6, frase literal: 'despregamos Claude Opus 4.6 baixo
o AI Safety Level 3 Deployment and Security Standard'. Unha clasificación dentro
do marco. ASL-3.

No abstract de Mythos, frase paralela: 'o gran aumento de capacidades levounos
a decidir non poñelo en dispoñibilidade xeral'. Unha decisión, non unha
clasificación. A clasificación dentro do marco non aparece."

[Pausa de 2 segundos]

"Por que desaparece?"

[CLIC, aparece a cita explicativa abaixo]

"O propio system card de Mythos explícao. Páxina quince, sección dous punto un.
Cito literalmente:

'Baixo versións anteriores da nosa RSP, tiñamos que determinar se cada modelo
requiría as mitigacións asociadas a un determinado AI Safety Level para un
modelo de ameaza dado. Baixo a RSP v3.0, xa non usamos o termo AI Safety Levels
para eses limiares.'"

[Pausa de 2 segundos]

"Anthropic acaba de retirar, coa súa palabra, a terminoloxía coa que clasificaba
os seus modelos. Dío ela mesma."

NOTAS:
- Click reveal: setup (os abstracts paralelos) + pregunta "por que?" en voz +
  clic que entrega a resposta directamente do propio system card.
- "AI Safety Level" riscado no bloque inferior, visual da retirada do termo.
- Side-by-side visual potente para os abstracts; cita literal para pechar.
- ~2 min en total.
-->


---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-6" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Cando cambiou o framework
  </div>
  <div class="space-y-1">
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        FEB 2026
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        Anthropic adopta a <span class="font-semibold">RSP v3.0</span>, o framework abandona o termo "AI Safety Levels".
      </div>
    </div>
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        FEB 2026
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        Lanzamento de <span class="font-semibold">Opus 4.6</span>, clasificado baixo o marco anterior, ASL-3.
      </div>
    </div>
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(255, 148, 22, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        ABR 2026
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        Anthropic actualiza á <span class="font-semibold">RSP v3.1</span>.
      </div>
    </div>
    <div class="flex items-center gap-6 p-4 rounded-lg" style="background: rgba(255, 148, 22, 0.08)">
      <div class="text-xl font-bold w-40 flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        ABR 2026
      </div>
      <div class="flex-1 text-base" style="font-family: 'Montserrat', sans-serif">
        Lanzamento de <span class="font-semibold">Mythos</span>, primeiro system card publicado baixo a nova RSP.
      </div>
    </div>
  </div>
  <blockquote class="mt-8 text-lg italic pl-6" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
    "This determination involves judgment calls."
    <div class="text-sm opacity-70 mt-2 not-italic">
      Esta determinación implica decisións de criterio.
    </div>
  </blockquote>
</div>

<!--
VOZ:
"A cronoloxía completa.

Febreiro de 2026: Anthropic adopta a versión 3.0 da súa Responsible Scaling Policy.
Nese mesmo mes, lanzan Opus 4.6, aínda clasificado baixo o marco anterior, como ASL-3.

Abril de 2026: Anthropic actualiza o framework á versión 3.1. Nese mesmo mes,
lanzan Mythos, o primeiro system card publicado baixo a nova RSP. E nel, ASL
xa non se usa para os limiares.

E a propia RSP nova di algo máis. A determinación do risco deixa de ser binaria,
'cruzas o limiar ou non', e pasa a ser, frase de Anthropic literal, 'unha decisión
de criterio'."

[Pausa de 2 segundos]

NOTAS:
- Cronoloxía visual. A coincidencia temporal está documentada.
- "Judgment calls" en inglés con tradución debaixo, a frase clave do cambio.
- ~1,5 minutos.
-->

---
layout: center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-6" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    E a nova RSP define "risco catastrófico" así
  </div>
  <blockquote class="text-xl leading-relaxed pl-6 mb-6" style="font-family: 'Roboto Slab', serif; border-left: 4px solid #ff9416">
    Riscos previsibles e materiais de dano a grande escala provenientes dos modelos
    máis avanzados, incluíndo, pero sen limitarse a:
  </blockquote>
  <div class="grid grid-cols-2 gap-6 mt-6">
    <div class="text-center p-6 rounded-lg" style="background: rgba(255, 148, 22, 0.1); border: 1px solid rgba(255, 148, 22, 0.3)">
      <div style="font-size: 5rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        50+
      </div>
      <div class="text-base mt-2 opacity-90" style="font-family: 'Montserrat', sans-serif">
        mortes nun único incidente
      </div>
    </div>
    <div class="text-center p-6 rounded-lg" style="background: rgba(255, 148, 22, 0.1); border: 1px solid rgba(255, 148, 22, 0.3)">
      <div style="font-size: 5rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        $1B+
      </div>
      <div class="text-base mt-2 opacity-90" style="font-family: 'Montserrat', sans-serif">
        en danos financeiros
      </div>
    </div>
  </div>
  <div class="mt-8 text-sm opacity-50 italic" style="font-family: 'Roboto Slab', serif">
    Por debaixo destes limiares, non entra na categoría "catastrophic risk".
  </div>
</div>

<!--
VOZ:
"E a nova RSP define que é un 'risco catastrófico' así. Cito a súa definición:
'riscos previsibles e materiais de dano a grande escala provenientes dos modelos
máis avanzados, incluíndo, pero sen limitarse a, máis de cincuenta mortes nun único
incidente, ou mil millóns de dólares en danos financeiros'.

Cincuenta mortes. Ou mil millóns de dólares.

Por debaixo deses limiares, non entra na categoría de risco catastrófico
no seu novo framework."

[Pausa de 2 segundos]

NOTAS:
- Datapoint rechamante. A sala queda procesando: "agarda, 49 mortes non é
  catastrófico oficialmente?".
- "Incluíndo, pero sen limitarse a", Anthropic deixa a porta aberta a outros
  criterios. Non editorializar.
- ~1,5 minutos.
-->

---
layout: center
class: text-center
---

<div class="max-w-3xl mx-auto px-8">
  <div class="text-2xl leading-relaxed font-light" style="font-family: 'Roboto Slab', serif">
    Temos
    <div class="my-3"><span style="color: #ff9416; font-weight: 700">un modelo cualitativamente novo</span>,</div>
    <div class="my-3">un <span style="color: #ff9416; font-weight: 700">paradoxo de aliñamento</span> confesado por Anthropic,</div>
    <div class="my-3">e un <span style="color: #ff9416; font-weight: 700">framework de medición que cambia</span> xusto a tempo.</div>
  </div>
  <div class="mt-12 text-2xl font-semibold" style="font-family: 'Montserrat', sans-serif">
    Como xestionan o despregamento?
  </div>
</div>

<!--
VOZ:
"Fagamos balance.

Temos un modelo cualitativamente novo, capaz de descubrir e explotar
vulnerabilidades a unha velocidade que as avaliacións existentes xa non miden.

Temos un paradoxo de aliñamento confesado pola propia Anthropic, o modelo
mellor aliñado e á vez o máis arriscado, segundo eles, debido ao ritmo das
capacidades.

E temos un framework de medición que cambia xusto a tempo, a terminoloxía
coa que se clasificaba este tipo de riscos retirouse, e os limiares
que a substitúen son agora 'decisións de criterio'.

Tres capas. A pregunta lóxica seguinte é:

Como xestionan o despregamento deste modelo?"

[Transición directa ao Beat 4]

NOTAS:
- Recapitulación + ponte ao Beat 4.
- "Xusto a tempo", fraseo deliberado, suscita a sospeita sen afirmala.
  A sala completa.
- ~1 minuto.
-->

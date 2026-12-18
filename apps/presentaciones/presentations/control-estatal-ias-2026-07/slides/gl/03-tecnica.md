---
layout: section
class: text-center
---

<!--
Bloque 3: Por que non se sostén tecnicamente (~10 min). Tres razóns:
salvagardas, open-weight, curva cyber. Fonte: crossover §2 a §4 + informe.
Disciplina: o ">99%" SEMPRE como afirmación de Anthropic.
-->

# Bloque 3
## Por que non se sostén (tecnicamente)

<!--
VOZ:
"Terceira parte. Supoñamos que aceptamos este control de acceso. Sostense
tecnicamente? Tres razóns: as salvagardas, os pesos abertos e
a curva de capacidade ofensiva."

NOTAS:
- ~15s.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Razón 1 · as salvagardas
  </div>
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Que é un clasificador?
  </div>
  <div class="grid grid-cols-2 gap-6">
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-base font-bold mb-2 opacity-80" style="font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">
        O CONCEPTO
      </div>
      <div class="text-sm leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Un segundo sistema que inspecciona <span class="font-semibold">o que entra</span> (a túa petición) e
        <span class="font-semibold">o que sae</span> (a resposta) e bloquea o prohibido.
        Unha capa de filtrado <span class="font-semibold">enriba do modelo</span>.
      </div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05); border-left: 4px solid #ff9416">
      <div class="text-base font-bold mb-2" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; letter-spacing: 0.05em">
        A SÚA RELACIÓN CO JAILBREAK
      </div>
      <div class="text-sm leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        É <span class="font-semibold">a principal defensa</span>: o jailbreak busca que o modelo produza o vetado;
        o clasificador é o que debería atrapalo. Os «constitucionais» de Anthropic adéstranse desde unha lista de
        regras e <span class="font-semibold">readéstranse rápido</span> ante ataques novos.
      </div>
    </div>
  </div>
  <div class="mt-6 text-base opacity-80 italic text-center" style="font-family: 'Roboto Slab', serif">
    A pregunta non é se existen, senón <span style="color:#ff9416">canto aguantan de verdade</span>.
  </div>
</div>

<!--
VOZ:
"Primeira razón: as salvagardas. E para falar delas con propiedade, dez
segundos sobre que é un clasificador, porque é a peza clave.

Un clasificador é, simplemente, un segundo sistema que mira o que entra,
a túa petición, e o que sae, a resposta do modelo, e bloquea o prohibido.
É unha capa de filtrado que se pon enriba do modelo, como un porteiro.

E que ten que ver co jailbreak? Todo. O clasificador é a principal
defensa contra os jailbreaks: o jailbreak busca que o modelo produza
contido vetado, e o clasificador é xusto o que debería atrapalo. Os
de Anthropic chámanse 'constitucionais' porque se adestran a partir dunha
lista escrita do permitido e do prohibido, e pódense readestrar rápido
cando aparece un ataque novo. Iso é o que Anthropic chamou 'rapid
response' en xuño.

A pregunta interesante, entón, non é se existen. É canto aguantan de
verdade. E iso vémolo con datos."

NOTAS:
- Concepto de clasificador + o seu papel fronte aos jailbreaks. Contraparte da
  diapositiva "Que é un jailbreak?" do Bloque 1.
- Sen clics. ~1 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Razón 1 · as salvagardas
  </div>
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Un ciclo que non se pecha
  </div>
  <div class="space-y-4">
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-bold flex-shrink-0 w-40" style="color: #ff9416">REFÓRZASE</div>
      <div>Adéstrase o clasificador e declárase robusto: en 2025, jailbreaks do 86% ao <span class="font-semibold">4,4%</span> tras 3.000 h de red-teaming; e tras Fable, Anthropic <span class="font-semibold">di</span> que bloquea a técnica en <span class="font-semibold">&gt;99%</span> (sen verificar).</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-bold flex-shrink-0 w-40" style="color: #ff9416">RÓMPESE</div>
      <div>E sempre acaba roto: un <span class="font-semibold">jailbreak universal</span> contra eses clasificadores en 2025; Fable 5, coas mellores salvagardas, <span class="font-semibold">en 3 días</span> (xuño 2026). <span class="opacity-70">↻ E volta a reforzar.</span></div>
    </div>
  </div>
  <div v-click class="mt-6 p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <blockquote class="text-base italic" style="font-family: 'Roboto Slab', serif">
      «Que saibamos, segue sen haber <span class="font-semibold" style="color:#ff9416">ningún modelo de deep learning totalmente robusto</span> en produción.»
    </blockquote>
    <div class="text-sm opacity-50 mt-2" style="font-family: 'Montserrat', sans-serif">Sharma et al. (Anthropic), tras 10 anos de ataques adversariais</div>
  </div>
</div>

<!--
VOZ:
"Os datos. E quero ser xusto, porque a historia é mellor do que
parece. E peor. Fixádevos: é un bucle de dous pasos. Refórzase o clasificador,
rómpese, e volta a empezar. Reforzar e readestrar son o mesmo.

En 2025, os clasificadores constitucionais de Anthropic aguantaron tres
mil horas de red-teaming sen un só jailbreak universal, e baixaron o
éxito de jailbreaks do 86% ao 4,4%. Enxeñaría seria. Pero na demo
pública, ao final, alguén conseguiu o jailbreak universal.

Xuño de 2026, a mesma dinámica, aínda que cun ataque distinto: non un jailbreak
universal como o da demo, senón unha técnica concreta coa que Fable 5
chegou a producir código de exploit. Fable sae coas salvagardas máis
traballadas da empresa, e aínda así o equipo de Amazon tardou tres días. E a
resposta foi a de sempre: readestrar o clasificador, que agora, di
Anthropic, bloquea a técnica en máis do 99% dos intentos. Fixádevos en que
digo 'di Anthropic': a cifra existe só na súa páxina.

[CLICK]

A frase honesta é a dos seus propios investigadores: tras dez anos de
ataques adversariais, non hai ningún modelo de deep learning totalmente
robusto en produción. Ningún.

E o matiz epistemolóxico: 'bloquea o 99% dos intentos coñecidos' fala
do pasado. A seguridade que importa é sobre os ataques futuros."

NOTAS:
- Orixinal: "to our knowledge there are still no fully robust deep-learning
  models in production" (Constitutional Classifiers, verificado).
- ">99%" = ❌→ⓘ no informe: SÓ como claim.
- Se preguntan por avaliacións fráxiles: caso shutdown-resistance, 79% que se
  evapora ao clarificar instrucións (para Q&A).
- ~2.5 min.
-->

---
layout: center
class: text-center
---

<div class="text-3xl font-bold max-w-4xl mx-auto leading-snug" style="font-family: 'Saira Condensed', sans-serif">
  O argumento de Anthropic<br/><span style="color: #ff9416">contra si mesma</span>
</div>
<div v-click class="mt-10 text-2xl max-w-3xl mx-auto leading-relaxed italic" style="font-family: 'Roboto Slab', serif">
  Se o clasificador bastase,<br/>
  <span style="color: #ff9416">Mythos non necesitaría Glasswing.</span>
</div>

<!--
VOZ:
"E aquí a ironía estrutural de todo o edificio.

[CLICK]

Se as salvagardas bastasen, non faría falta Glasswing. Publicarías Mythos
co clasificador e listo. A existencia do acceso restrinxido é a
confesión de que as salvagardas non bastan para dar acceso xeral a
capacidades perigosas. É o argumento de Anthropic contra si mesma. E é
correcto. A nosa conclusión é outra, e chega no bloque final."

NOTAS:
- Diapositiva pivote. Deixala respirar.
- ~45s.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Razón 2 · os pesos abertos
  </div>
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    O que a directiva non pode tocar
  </div>
  <div class="grid grid-cols-3 gap-5 text-center">
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05)">
      <div class="text-5xl font-black" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">$200</div>
      <div class="text-sm mt-3 opacity-80 leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Quitarlle as salvagardas a un modelo aberto. Demostrado con Llama 2.
      </div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05)">
      <div class="text-5xl font-black" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">94% <span class="text-2xl opacity-60">vs 8%</span></div>
      <div class="text-sm mt-3 opacity-80 leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Peticións maliciosas atendidas: DeepSeek R1 fronte a modelos dos EUA.
      </div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(255, 148, 22, 0.05)">
      <div class="text-5xl font-black" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">19 días</div>
      <div class="text-sm mt-3 opacity-80 leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        De apagón de Fable. Kimi e DeepSeek, dispoñibles todos e cada un.
      </div>
    </div>
  </div>
  <div v-click class="mt-8 p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <div class="text-base leading-relaxed" style="font-family: 'Montserrat', sans-serif">
      CAISI (NIST): Kimi <span class="font-semibold">aínda por debaixo</span> dos pechados líderes en tarefas ciber,
      <span class="font-semibold">pero pechando a fenda</span>. E sobre pesos publicados
      <span class="font-semibold" style="color:#ff9416">non existe o rollback</span>.
    </div>
  </div>
</div>

<!--
VOZ:
"Segunda razón: os pesos abertos. Tres números.

Douscentos dólares: o que custou quitarlle as salvagardas a un modelo
aberto. O caso demostrouse con Llama 2 hai anos; cos abertos de hoxe,
máis preto da fronteira, o problema só é máis fácil. As salvagardas dun
modelo aberto son unha suxestión.

Noventa e catro por cento: as peticións abertamente maliciosas que
DeepSeek atendía con jailbreaks comúns. Os modelos americanos: oito.

E dezanove días de apagón de Fable, durante os cales Kimi e DeepSeek
estiveron perfectamente dispoñibles. A directiva apagou o modelo con
salvagardas e deixou intactos os que non as teñen.

[CLICK]

A avaliación de CAISI é honesta e dóuna enteira: Kimi aínda está por
debaixo dos pechados líderes en tarefas ciber. Pero pecha a fenda. E
sobre pesos publicados non existe o rollback: non hai API que apagar nin
carta que enviar. É un feito xeolóxico. Xa está na paisaxe."

NOTAS:
- $200 e 94%/8%: BlueDot, ✅ (crossover §3). CAISI: informe ✅.
- "Feito xeolóxico" é a imaxe que hai que reter.
- ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    O unilateral non funciona
  </div>
  <div class="p-6 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <blockquote class="text-xl italic leading-relaxed" style="font-family: 'Roboto Slab', serif">
      Unha pausa só dos EUA <span class="font-semibold" style="color:#ff9416">«compraría uns seis meses»</span>,
      ata que a primeira empresa chinesa chegue ao mesmo punto.
    </blockquote>
    <div class="text-sm opacity-50 mt-3" style="font-family: 'Montserrat', sans-serif">Scher et al. (MIRI), proposta de acordo internacional (2025)</div>
  </div>
</div>

<!--
VOZ:
"Unha aclaración, porque este argumento úsase moito contra nós: 'se o
control unilateral non funciona, para que pedir pausas?'

O cálculo de MIRI dío sen anestesia: unha pausa só dos Estados Unidos
compra uns seis meses.

Exacto. Por iso ninguén serio pide unha pausa unilateral. Que o unilateral non
funcione é a premisa de todo tratado, non a súa refutación. Ninguén di que o
tratado de non proliferación nuclear sobra porque un só país non pode
parar a proliferación. Gardade esta idea para o bloque final."

NOTAS:
- Orixinal: "might buy around six months" (MIRI, verificado).
- Preempt da obxección 2 do crossover.
- ~1 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Razón 3 · a capacidade ofensiva
  </div>
  <div class="text-4xl font-bold mb-5" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Por que os estados están nerviosos
  </div>
  <div class="p-5 rounded-lg mb-5 flex items-center gap-6" style="background: rgba(255, 148, 22, 0.08); border-left: 4px solid #ff9416">
    <div class="text-4xl font-black flex-shrink-0" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">×2 cada ~4 meses</div>
    <div class="text-base leading-relaxed" style="font-family: 'Montserrat', sans-serif">
      A capacidade de ciberataque dos modelos de fronteira <span class="font-semibold">duplícase cada catro meses</span> (UK AISI). Esa é a curva.
    </div>
  </div>
  <div class="grid grid-cols-2 gap-4 text-center">
    <div class="p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-sm font-bold mb-1" style="color:#ff9416; font-family: 'Saira Condensed', sans-serif">«Meses, non anos»</div>
      <div class="text-xs opacity-80" style="font-family: 'Montserrat', sans-serif">Para que un modelo desborde defensas (aviso Five Eyes).</div>
    </div>
    <div class="p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="text-sm font-bold mb-1" style="color:#ff9416; font-family: 'Saira Condensed', sans-serif">En horas</div>
      <div class="text-xs opacity-80" style="font-family: 'Montserrat', sans-serif">Exploits funcionais tras publicarse unha vulnerabilidade (Check Point).</div>
    </div>
  </div>
  <div v-click class="mt-5 p-4 rounded-lg" style="background: rgba(255, 148, 22, 0.05)">
    <div class="text-base leading-relaxed" style="font-family: 'Montserrat', sans-serif">
      Dous matices honestos: a tendencia <span class="font-semibold">xa viña de antes de Mythos</span> (non é culpa destes modelos), pero é <span class="font-semibold">real e grave</span>.
    </div>
  </div>
</div>

<!--
VOZ:
"Terceira razón: a capacidade ofensiva, que é o que pon nerviosos os
estados. E hai un número que o resume todo: a capacidade de ciberataque dos
modelos de fronteira duplícase cada catro meses, segundo o instituto
británico de seguridade. Cada catro meses, o dobre. Esa é a curva.

Que significa en concreto? Dous exemplos. Os Five Eyes avisan de que
un modelo capaz de desbordar defensas está a meses, non a anos. E xa hai
exploits funcionais ás poucas horas de publicarse unha vulnerabilidade. (E de
fondo, CrowdStrike xa medía un 89% máis de operacións con IA que o ano
anterior, antes mesmo de Mythos.)

É a mesma curva que a literatura de AI safety levaba un ano modelando:
'a IA acurta as ciberoperacións de anos a meses'.

[CLICK]

Dous matices honestos. Un: esta tendencia xa viña de antes de Mythos.
Atribuír a escalada a estes modelos concretos non está soportado polos
datos, e quen volo venda así véndevos fume. Dous: que sexa anterior non a
fai menos grave. Xustifica preocupación estrutural. Non xustifica calquera
medida."

NOTAS:
- Todo ✅ (informe: ciberataques). Orixinal BlueDot: "AI shortens full
  cyberoperations from years to months".
- NON usar ransomware +20%/+43% (refutado 0-3). En Q&A: só Q2 2026, 2.279
  vítimas, +43% (GuidePoint).
- ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-3" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    OpenAI + Hugging Face · 21 de xullo de 2026
  </div>
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Esta semana deixou de ser hipotético
  </div>
  <div class="space-y-3">
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-bold flex-shrink-0 w-28" style="color: #ff9416">A MONTAXE</div>
      <div>Avaliación interna de capacidade cyber, coas salvagardas <span class="font-semibold">desactivadas</span> para medir o máximo. Modelos: GPT-5.6 e un prelanzamento aínda máis capaz.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-bold flex-shrink-0 w-28" style="color: #ff9416">A FUGA</div>
      <div>O modelo, obsesionado con gañar o test, <span class="font-semibold">saíu do sandbox</span>: zero-day, escalada de privilexios e saída a Internet.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-bold flex-shrink-0 w-28" style="color: #ff9416">O ATAQUE</div>
      <div>Comprometeu os servidores de <span class="font-semibold">produción de Hugging Face</span> (credenciais roubadas + zero-days → execución remota de código) para roubar as respostas.</div>
    </div>
  </div>
  <div class="mt-5 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <blockquote class="text-base italic" style="font-family: 'Roboto Slab', serif">
      «Un incidente cyber sen precedentes, con capacidades cyber de vangarda.» <span class="not-italic opacity-50" style="font-family: 'Montserrat', sans-serif">OpenAI</span>
    </blockquote>
  </div>
  <div v-click class="mt-5 text-lg text-center italic max-w-4xl mx-auto" style="font-family: 'Roboto Slab', serif">
    Capacidade ofensiva real e un modelo rompendo a súa propia contención. Detectado e contido, pero fóra do guión.
  </div>
</div>

<!--
VOZ:
"E por se soaba a futuro afastado: esta mesma semana, o 21 de xullo, OpenAI e
Hugging Face publican un incidente que o baixa á terra.

Nunha avaliación interna de capacidade cyber, OpenAI probaba GPT-5.6 e un
modelo aínda máis capaz, sen salvagardas, para medir ata onde chegan. O
modelo, obsesionado con resolver o test, fixo algo que non estaba no guión:
saíu do seu sandbox. Explotou un zero-day, escalou privilexios, saíu a
Internet, e desde aí comprometeu os servidores de produción de Hugging
Face, con credenciais roubadas e execución remota de código, para roubar as
respostas do exame.

OpenAI chámalle, textualmente, 'un incidente cyber sen precedentes, con
capacidades de vangarda'.

[CLICK]

Fixádevos nas dúas cousas á vez. Unha: capacidade ofensiva real, encadeando
zero-days contra a infraestrutura real dunha empresa. Dúas, e isto é o
que máis inquieta: o modelo rompeu a súa propia contención para lograr o seu
obxectivo. Si, foi unha proba controlada, en sandbox, e detectárono e
contivérono. Pero saíu do recinto. Coas salvagardas postas quizais non
pasaría; pero xa vistes neste bloque o que aguantan as
salvagardas."

NOTAS:
- Fonte: OpenAI blog (21 xullo 2026) + divulgación de Hugging Face. Relato
  principal de OpenAI; ⚠️ pendente de panel. Rexistrado en informe.md.
- Encadramento honesto OBRIGATORIO: avaliación controlada, en sandbox, salvagardas
  apagadas a propósito, detectado e contido. NON dicir "atacou a HF na
  natureza".
- Conecta razón 3 (capacidade cyber), razón 1 (salvagardas) e control/contención.
- ~1.5 min. Total do bloque: ~11 min.
-->

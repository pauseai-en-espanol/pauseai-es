---
layout: center
---

<!--
Beat 1, Que é Mythos (8 min). Despois do minimalismo cinematográfico
do Beat 0, este beat é modo pedagóxico: orientación, masa factual,
concreto antes que agregado. NON introducir o marco de asimetría aquí.

O Beat 1 abre directamente co bug concreto, sen diapositiva de intro repetitiva.
A voz fai a ponte do Beat 0 a este beat antes de mostrar a diapositiva.
-->

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    CVE-2026-4747
  </div>
  <div class="text-6xl font-black mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416; line-height: 1.05">
    Un fallo de 17 anos<br/>en FreeBSD
  </div>
  <div class="space-y-4 text-xl leading-relaxed" style="font-family: 'Montserrat', sans-serif">
    <div>
      Está en <span style="color: #ff9416; font-weight: 600">NFS</span>,
      o servizo que comparte ficheiros pola rede.
    </div>
    <div>
      Permite tomar o control completo do servidor,
      <span class="font-semibold">root, sen autenticación</span>,
      a calquera atacante con acceso de rede ao servizo.
    </div>
    <div class="opacity-80">
      En código que millóns de servidores executan desde 2009.
    </div>
    <div class="mt-8 text-2xl font-semibold" style="color: #ff9416">
      Quen o descubriu non foi unha persoa.
    </div>
  </div>
</div>

<!--
VOZ:
[Antes de cambiar de diapositiva, ponte desde a pregunta do Beat 0]

"Para entender que fai Mythos, imos comezar polo máis concreto que Anthropic
publicou sobre el."

[Cambio de diapositiva ao CVE-2026-4747]

"Anthropic di que o seu modelo atopou e explotou de maneira autónoma unha vulnerabilidade
de 17 anos en FreeBSD. Está en NFS, o servizo que comparte ficheiros pola rede.
A vulnerabilidade permite tomar o control completo do servidor, root, sen autenticación,
a calquera atacante con acceso de rede ao servizo. En código que millóns de servidores
executan desde 2009.

CVE-2026-4747.

Quen o descubriu non foi unha persoa."

[Pausa de 2 segundos]

"Isto é un exemplo concreto. Vexamos os números agregados."

NOTAS:
- Precisión técnica: NFS non necesariamente exposto a internet. "Acceso de rede ao servizo".
- CVE público, verificable.
- Se a sala pide máis detalle técnico, derivar ao Q&A.
- ~2 minutos.
-->

---
layout: center
class: text-center
---

<div class="max-w-6xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-4 text-center" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Firefox 147, datos de Anthropic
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
        exploits funcionais
      </div>
      <div class="mt-8 text-2xl opacity-90" style="font-family: 'Roboto Slab', serif">
        Opus 4.6: <span class="font-bold" style="color: #94a3b8">2</span>
      </div>
      <div class="mt-8 text-sm opacity-50 leading-relaxed" style="font-family: 'Montserrat', sans-serif">
        Mesmo contorno.<br/>50 categorías de fallo.<br/>250 intentos en total.
      </div>
    </div>
  </div>
</div>

<!--
VOZ:
"Anthropic probou os seus tres últimos modelos contra as mesmas vulnerabilidades de
Firefox 147. Mesmo contorno, mesmo número de intentos. A gráfica da esquerda
é a súa, do system card."

[Pausa breve, deixar que a sala lea a gráfica]

"Sonnet 4.6: catro coma catro por cento de éxito. Opus 4.6, o modelo anterior:
cero coma oito por cento. Mythos: oitenta e catro por cento. En cifras absolutas:
cento oitenta e un exploits funcionais contra dous."

[Pausa de 2 segundos para que a sala procese]

"Case cen veces máis. Non é unha mellora gradual, é un chanzo."

NOTAS:
- Gráfica de Anthropic + cifra grande do 181, formato dual.
- A cifra "181" é o que a sala leva para casa. A gráfica é contexto técnico.
- Comprobar en pnpm dev que o chart se ve nítido (PNG con fondo branco).
-->

---
layout: center
class: text-center
---

<div class="max-w-5xl mx-auto px-8">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-4" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
    Firefox 150, Mozilla, fonte independente
  </div>
  <div class="grid grid-cols-2 gap-12 items-center mt-8">
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        Con Mythos
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #ff9416; font-family: 'Saira Condensed', sans-serif">
        271
      </div>
      <div class="text-base opacity-70 mt-2" style="font-family: 'Montserrat', sans-serif">
        vulnerabilidades parcheadas
      </div>
    </div>
    <div>
      <div class="text-base opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif">
        Con Opus 4.6 (Firefox 148)
      </div>
      <div style="font-size: 9rem; line-height: 1; font-weight: 900; color: #94a3b8; font-family: 'Saira Condensed', sans-serif">
        22
      </div>
      <div class="text-base opacity-70 mt-2" style="font-family: 'Montserrat', sans-serif">
        bugs de seguridade
      </div>
    </div>
  </div>
  <div class="mt-10 text-base opacity-70 max-w-2xl mx-auto" style="font-family: 'Roboto Slab', serif; font-style: italic">
    Mozilla pre-identificou e parcheou 271 fallos antes do lanzamento de Firefox 150.
  </div>
</div>

<!--
VOZ:
"E ese dato non vén só de Anthropic. Mozilla, esta mesma semana, o 21 de abril,
publicou que con acceso a Mythos pre-identificara e parcheara 271 vulnerabilidades
na súa versión de Firefox antes de lanzala. Doce veces máis que co modelo anterior.
Con Opus 4.6, hai dous meses, atoparon 22."

[Pausa de 1 segundo]

"Mesma fonte, Mozilla, confirmando a magnitude que reportou Anthropic. Independente."

NOTAS:
- Énfase en "fonte independente". Isto é o que blinda contra o "fear-based marketing".
- O 21 de abril é absoluto, non relativo. Se a charla é a semana seguinte, "esta mesma
  semana" segue sendo válido. Se é máis tarde, axustar.
-->

---
layout: center
---

<div class="max-w-6xl mx-auto px-8">
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    E iso é a punta do iceberg
  </div>
  <div class="grid grid-cols-2 gap-10 items-center">
    <div>
      <div class="text-xs uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.15em">
        CyberGym, vulnerabilidades reais en código aberto
      </div>
      <img src="/fotos/chart-cybergym.png" class="w-full rounded-lg shadow-2xl bg-white p-3" />
      <div class="text-xs opacity-50 mt-2" style="font-family: 'Montserrat', sans-serif">
        Anthropic, system card §3.3.2 · 1.507 tarefas
      </div>
    </div>
    <div class="space-y-6 text-lg" style="font-family: 'Montserrat', sans-serif">
      <div class="flex items-baseline gap-4">
        <div class="text-3xl font-black flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; min-width: 8rem">
          miles
        </div>
        <div class="opacity-90">
          de zero-days identificados en infraestrutura crítica.
        </div>
      </div>
      <div class="flex items-baseline gap-4">
        <div class="text-3xl font-black flex-shrink-0" style="color: #ff9416; font-family: 'Saira Condensed', sans-serif; min-width: 8rem">
          10 h+
        </div>
        <div class="opacity-90">
          dun experto humano: tempo estimado
          para resolver un cyber-range corporativo.
          <span class="opacity-70">Mythos resolveuno end-to-end. Só.</span>
        </div>
      </div>
      <div class="pt-4 mt-4 border-t border-white/10 text-base opacity-80" style="font-family: 'Roboto Slab', serif; font-style: italic">
        Anthropic di explicitamente que as avaliacións existentes
        xa non miden estes modelos.
      </div>
    </div>
  </div>
</div>

<!--
VOZ:
"E hai máis. Á esquerda tedes CyberGym, un benchmark de mil cincocentas
vulnerabilidades reais en código aberto. Anthropic mide os seus modelos contra
elas. A progresión é visible: Opus 4.5 medio. Sonnet 4.6 algo máis. Opus 4.6
aí mesmo. E Mythos, oitenta e tres por cento, claramente por diante.

Na páxina de Glasswing, Anthropic di que Mythos identificou miles de
zero-days en infraestrutura crítica.

E en probas externas, Mythos completou de maneira autónoma un cyber-range corporativo,
unha simulación de ataque a unha empresa, que se estima en máis de 10 horas
de traballo dun experto humano. Primeiro modelo en logralo."

[Pausa de 1 segundo]

"A propia Anthropic di, no system card, que as avaliacións que tiñan xa non
miden este modelo."

NOTAS:
- CyberGym mostra unha progresión clara, non saturación. É o chart correcto.
- (Cybench quitouse porque xa estaba saturado en Opus 4.6, non se distinguía Mythos.)
- 10 h+ é o dato cuantificable que máis pega, tempo humano comparable.
- ~1,5 minutos.
-->

---
layout: center
class: text-center
---

<div class="max-w-4xl mx-auto px-8">
  <div class="text-2xl opacity-70 mb-8" style="font-family: 'Montserrat', sans-serif">
    Anthropic, na páxina oficial de Mythos:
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
VOZ:
"E aquí vén a decisión que fai esta historia distinta de calquera outro
lanzamento de IA frontier."

[Pausa, lectura da diapositiva]

"Cito literalmente: 'Non temos plans de poñer Mythos Preview en dispoñibilidade xeral'.
Isto é un lab frontier dicindo, sobre o modelo máis capaz que construíron,
que non sae ao mercado."

NOTAS:
- "Literalmente" outra vez. Este é un patrón que está construíndo confianza coa sala:
  cando cito, leo literalmente.
- Carga retórica enorme. Deixar respirar.
- ~30 segundos.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-3xl font-bold mb-3" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    No seu lugar: Project Glasswing
  </div>
  <div class="text-base opacity-70 mb-6" style="font-family: 'Montserrat', sans-serif">
    Despregamento defensivo restrinxido a 12 partners de lanzamento públicos
    <span class="opacity-90">+ ~40 organizacións adicionais non listadas publicamente.</span>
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
    + pegada dixital criptográfica de cada vulnerabilidade,
    proba de que as coñecen sen ter que revelar cales son ata que se parcheen.
  </div>
</div>

<!--
VOZ:
"No seu lugar, Anthropic distribúe Mythos a través dun programa que chaman
Project Glasswing. Doce partners de lanzamento, os grandes nomes do sector
tecnolóxico estadounidense máis JPMorgan Chase. E unhas corenta organizacións
adicionais que Anthropic non fixo públicas.

E para non revelar as vulnerabilidades antes de parchealas, publican unha pegada
dixital criptográfica de cada unha, unha sinatura única que proba que as coñecen
sen ter que dicir cales son."

[Pausa de 1 segundo]

NOTAS:
- Lista de partners SEN comentar aínda. Iso é o Beat 5.
- Nesta diapositiva a sala ve a lista por primeira vez. A súa reacción inicial probablemente
  será "ten sentido, son grandes que poden defender". O marco crítico vén no Beat 5.
- "Pegada dixital criptográfica" é linguaxe accesible para a sociedade civil. Se alguén
  pregunta detalle técnico no Q&A: hash SHA-3 sobre un documento que describe o bug.
- "Anthropic non fixo públicas" enfatiza a opacidade — a sala poderá pensar
  "por que non se sabe quen son?". Iso é bo; o marco desenvólvese no Beat 5.
- ~1,5 minutos.
-->

---
layout: center
class: text-center
---

<div class="max-w-3xl mx-auto px-8">
  <div class="text-3xl leading-relaxed font-light" style="font-family: 'Roboto Slab', serif">
    Ata aquí é a historia
    <div class="my-4">que <span style="color: #ff9416; font-weight: 700">Anthropic</span> quere contar.</div>
  </div>
  <div v-click class="mt-12 text-2xl font-semibold opacity-90" style="font-family: 'Montserrat', sans-serif">
    Pero a historia ten tres capas máis.
  </div>
</div>

<!--
VOZ (con click reveal):

[Visible desde o inicio]

"Ata aquí é a historia que Anthropic quere contar."

[Pausa de 2 segundos, deixar que a sala asinta. Logo CLIC, aparece a segunda liña]

"Pero a historia ten tres capas máis."

[Pausa de 2 segundos. Esta transición é a apertura do Beat 2]

NOTAS:
- Click reveal: a primeira frase pecha o Beat 1; a segunda abre o Beat 2.
- A pausa entre as dúas fai todo o traballo retórico.
- "Tres capas máis" é unha promesa estrutural, corresponde aos Beats 2, 3, 4.
  O Beat 5 (asimetrías) é a consecuencia das tres capas, non unha cuarta capa.
- O ton cambia aquí: de orientación a inquietude reflexiva.
- ~30 segundos.
-->

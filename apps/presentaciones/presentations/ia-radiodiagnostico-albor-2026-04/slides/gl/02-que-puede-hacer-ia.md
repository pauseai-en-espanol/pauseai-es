---
layout: center
class: text-center
---

# Que pode facer a IA hoxe?

<div class="text-lg opacity-60 mt-2">Primeiro: o que os expertos non acertaron</div>

<!--
- "Para entender o que pode facer a IA, primeiro mirade o que predixo a xente que máis sabe de IA. E equivocouse."
- Dúas predicións fallidas. En direccións opostas.
- Non imos repasar o que sabe a IA — imos mirar canto se equivoca a xente ao predicilo.
-->

---
layout: center
class: text-center
---

# Predición 1

<div class="max-w-3xl mx-auto">
  <div class="text-xs opacity-60 mt-4 font-mono">Toronto, 2016</div>

  <blockquote class="text-xl leading-relaxed italic border-l-4 border-orange-500 pl-6 text-left mt-4">
    "Deberiamos deixar de formar radiólogos xa. En cinco anos o deep learning vai facelo mellor ca eles."
  </blockquote>

  <div class="opacity-80 mt-3 text-sm text-center">
    <span class="font-bold">Geoffrey Hinton</span> · "Padriño" do deep learning · Premio Turing · Nobel de Física 2024
  </div>

  <div v-click class="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200 text-left">
    <span class="opacity-60">10 anos despois:</span>
    <span class="font-bold">os radiólogos seguen aí. E vós, os técnicos de imaxe, tamén.</span>
  </div>

  <div v-click class="mt-4 text-base font-bold text-orange-500">
    Quedou curto. A IA non chegou en 5 anos como prometía.
  </div>
</div>

<!--
- Hinton non é calquera: sentou as bases do deep learning moderno. Nobel de Física 2024.
- En 2016, nunha conferencia en Toronto, dixo isto literalmente. Non foi broma.
- Clic 1: reality check. Dez anos e os radiólogos seguen. Os técnicos de imaxe tamén.
- Clic 2: "quedou curto". A predición era agresiva, de máis. Punto clave: mesmo os que mellor saben de IA se equivocan á alza.
- TODO source: vídeo/audio do Machine Learning and the Market for Intelligence, 2016
-->

---
layout: default
---

# Predición 2

<div class="text-xs opacity-60 mb-4 font-mono text-center">Grace et al. — enquisa a 2.778 investigadores de IA, 2022</div>

<div class="grid grid-cols-2 gap-8 mt-6">
  <div class="text-center">
    <div class="text-6xl font-black text-orange-500">2047</div>
    <div class="text-base mt-2">Ano no que predixeron<br/>IA de nivel humano</div>
  </div>
  <div v-click class="text-center">
    <div class="text-6xl font-black text-red-500">2023</div>
    <div class="text-base mt-2">Ano no que a IA<br/>aprobou SAT, exame de Dereito,<br/>USMLE e 30+ exames profesionais</div>
  </div>
</div>

<div v-click class="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
  Pasáronse de longo. A IA chegou <span class="font-bold">24 anos antes</span> do previsto.
</div>

<!--
- Grace et al. 2022: enquisa a ~2.800 investigadores de IA. Mediana: HLMI en 2047.
- GPT-4 (marzo de 2023): aprobou o SAT (percentil 89-93), o bar exam, o USMLE e máis de 30 exames profesionais.
- Clic 1: 2023, non 2047.
- Clic 2: pasáronse de longo. 24 anos de erro.
- Punto clave: a xente que constrúe isto non sabe cando chegará. Equivócase á alza E á baixa.
-->

---
layout: center
class: text-center
---

<div class="max-w-2xl mx-auto">
  <div class="text-3xl font-bold leading-tight">
    Dúas predicións, dous erros opostos.
  </div>

  <div v-click class="mt-8 text-xl opacity-80 leading-relaxed">
    Os expertos non saben cando chegará algo.<br/>
    Só que chega <span class="text-orange-500 font-bold">antes ou despois</span> do que cren.
  </div>

  <div v-click class="mt-10 text-base opacity-60 italic">
    A IA non pregunta se estamos preparados.
  </div>
</div>

<!--
- Marco do bloque: non somos capaces de predicir a IA.
- Hinton quedou curto (predixo 5 anos, non pasou). Grace pasouse de longo (predixo 24 anos, chegou nun).
- Clic 1: os expertos non saben cando chegará. Só que chega mal calculado.
- Clic 2: implicación — non podemos agardar a estar "preparados". Temos que aprender a convivir coa incerteza.
- Transición á seguinte diapositiva: "e mentres tanto, que fai hoxe?"
-->

---
layout: default
---

# De ferramenta a axente

<div class="mt-6 space-y-4">
  <div class="flex items-start gap-4">
    <div class="text-3xl">🔧</div>
    <div>
      <div class="font-bold text-lg">Antes: ferramenta</div>
      <div class="opacity-70">Pregúntaslle, respóndeche. Ti decides que facer.</div>
    </div>
  </div>

  <div v-click class="flex items-start gap-4">
    <div class="text-3xl">🤖</div>
    <div>
      <div class="font-bold text-lg text-orange-500">Agora: axente</div>
      <div class="opacity-70">Dáslle un obxectivo e actúa soa. Navega por internet, escribe código, envía correos, toma decisións.</div>
    </div>
  </div>
</div>

<!--
- Ferramenta: ChatGPT cando lle preguntas algo e ti decides
- Axente: dislle "organiza a miña viaxe" e reserva voos, hoteis, manda correos
- "E que pasa cando algo que toma decisións soa... se equivoca?"
-->

---
layout: center
---

# A velocidade á que mellora

<div class="mt-4">
  <img src="/screenshots/metr-time-horizons.png" class="max-h-80 mx-auto rounded-lg shadow-lg border border-gray-200" />
  <div class="text-xs opacity-50 mt-2 text-center">Fonte: METR, Time horizon of software tasks</div>
</div>

<div v-click class="mt-6 text-center text-lg opacity-80">
  En 2023 resolvía tarefas de <span class="font-bold">minutos</span>. En 2026, tarefas de <span class="font-bold">semanas</span>.<br/>
  Duplícase cada 4-6 meses.
</div>

<!--
- Sinalar a curva: "Fixádevos na forma. Isto non é un crecemento normal. É exponencial."
- Dato de METR: en 2023 resolvía tarefas de minutos, en 2026 tarefas de semanas
- Duplícase cada 4-6 meses
- "E que pasa cando algo que toma decisións soa... se equivoca?"
- Transición ao seguinte bloque
-->

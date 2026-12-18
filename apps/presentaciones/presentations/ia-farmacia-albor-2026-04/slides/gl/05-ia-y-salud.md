---
layout: section
---

# IA e saúde: o que vos toca

<div class="text-xl opacity-70 mt-2">Ides traballar con estas ferramentas. Necesitades saber isto.</div>

<!--
- "Todo o anterior afecta a todo o mundo. Pero o que vén agora afectavos especialmente a vós."
- "Ides traballar en farmacias e parafarmacias. A IA xa está aí."
- Este bloque conecta directamente coa súa futura profesión
-->

---
layout: default
---

# A IA adéstrase con datos. Que datos?

<div class="mt-4 grid grid-cols-2 gap-6">
  <div>
    <div class="space-y-3">
      <div class="p-3 bg-red-50 rounded-lg border border-red-200">
        <div class="text-3xl font-bold text-red-600">78%</div>
        <div class="text-sm">dos estudos xenómicos (GWAS)<br/>fixéronse con <span class="font-bold">poboación europea</span></div>
      </div>
      <div v-click class="p-3 bg-red-50 rounded-lg border border-red-200">
        <div class="text-3xl font-bold text-red-600">80%</div>
        <div class="text-sm">das imaxes en dermatoloxía<br/>son de <span class="font-bold">pel clara</span> (Fitzpatrick I-III)</div>
      </div>
      <div v-click class="p-3 bg-red-50 rounded-lg border border-red-200">
        <div class="text-3xl font-bold text-red-600">40%</div>
        <div class="text-sm">participación feminina<br/>en <span class="font-bold">ensaios de cardioloxía</span></div>
      </div>
    </div>
  </div>

  <div v-click class="flex items-center">
    <div class="p-4 bg-orange-50 rounded-lg border border-orange-300">
      <div class="font-bold text-orange-600 mb-2">Que significa isto?</div>
      <div class="text-sm">Se unha IA de diagnóstico se adestra con datos de homes brancos europeos, <span class="font-bold">funciona peor con calquera outra persoa</span>. Non é neutral. Reflicte os nesgos dos seus datos.</div>
      <div class="text-sm mt-2">En farmacia: a dosificación, os efectos secundarios e as interaccións poden variar segundo o sexo, a etnia e a xenética. <span class="font-bold">A IA non ten en conta o que non ten nos datos.</span></div>
    </div>
  </div>
</div>

<!--
- 78% dos GWAS con europeos: os modelos xenéticos son peores para o 85% da poboación mundial
- 80% de pel clara en dermatoloxía: unha IA de detección de melanoma falla máis en pel escura
- 40% de mulleres en cardioloxía: o infarto ten síntomas diferentes nas mulleres, pero a IA non o aprende ben
- "Na farmacia ides atender TODO tipo de persoas. A IA non foi adestrada para todas."
- Dato clave para eles: a farmacoxenómica varía segundo a etnia. Unha IA adestrada con datos nesgados dá recomendacións nesgadas.
-->

---
layout: default
---

# Caso real: UnitedHealth / nH Predict (2023)

<div class="p-5 bg-gray-50 rounded-lg border-l-4 border-red-500 mt-4">

UnitedHealth, a maior aseguradora dos EUA, usou un algoritmo chamado **nH Predict** para decidir cantos días de rehabilitación ou residencia recibían os pacientes maiores.

Dos pacientes que recorreron as decisións do algoritmo, o **90% gañou o seu recurso**. O algoritmo equivocábase constantemente.

<div v-click>

Pero UnitedHealth ordenoulles aos seus empregados **seguir o algoritmo de todos os xeitos**. Pacientes anciáns expulsados da rehabilitación antes de poder camiñar.

</div>
</div>

<div v-click class="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-300 text-sm">

**Demanda colectiva** (novembro de 2023), investigación do Congreso dos EUA (2024). A mesma empresa xa fora pillada en 2019 con outro algoritmo que discriminaba pacientes negros.

</div>

<!--
- UnitedHealth / NaviHealth: algoritmo nH Predict
- Decidía cantos días de post-acute care (rehab, nursing home) recibías
- 90% dos recursos gañados polos pacientes - só ~0,2% recorrían (Stat News, caso xudicial nov. 2023)
- Pero a empresa instruíu os empregados para seguir o algoritmo igualmente
- Pacientes anciáns botados de centros de rehabilitación prematuramente
- Demanda colectiva novembro de 2023, investigación do Congreso 2024
- Patrón: mesma empresa, 2019 discriminación racial, 2023 denegación de coidados
- "Imaxinade que un sistema así decide se o voso paciente recibe o seu tratamento. E vós na farmacia, executando esa decisión."
- VERIFICAR: buscar a fonte exacta (investigación de Stat News, caso xudicial)
-->

---
layout: default
---

# MegaSyn: de curar a matar en 6 horas

<div class="grid grid-cols-2 gap-6 mt-4">
  <div class="p-5 bg-green-50 rounded-lg border border-green-300">

**💊 Deseñado para**

Descubrir novos fármacos seguros. Un modelo de IA que predí a toxicidade molecular para **evitar compostos perigosos**.

<span class="text-xs opacity-60">Collaborations Pharmaceuticals, 2022</span>

  </div>
  <div v-click class="p-5 bg-red-50 rounded-lg border border-red-300">

**☠️ Invertido para**

En lugar de "busca moléculas seguras", dixéronlle "busca moléculas **o máis tóxicas posible**".

**6 horas → 40.000 moléculas potencialmente letais**

<span class="text-xs opacity-60">Incluídas variantes de axentes nerviosos como o VX</span>

  </div>
</div>

<div v-click class="mt-4 p-3 bg-orange-50 rounded-lg border border-orange-300 text-center text-sm">

A mesma ferramenta que pode descubrir o próximo antibiótico **pode deseñar a próxima arma bioquímica**. Isto chámase "uso dual".

</div>

<!--
- MegaSyn: caso real, publicado en Nature Machine Intelligence
- A empresa facía drug discovery - buscaba fármacos seguros
- Os investigadores preguntáronse: "e se invertemos a función obxectivo?"
- 6 horas. 40.000 moléculas especialmente tóxicas. Algunhas semellantes ao VX (axente nervioso prohibido).
- "A IA que pode descubrir o voso próximo medicamento pode deseñar o próximo veleno."
- Uso dual: a mesma ferramenta, dúas direccións opostas
- Relevancia directa para a farmacia: a IA farmacéutica non é inherentemente boa nin mala
-->

---
layout: default
---

# O emprego: falemos claro

<div class="mt-4 space-y-4">
  <div class="p-4 bg-gray-50 rounded-lg border border-gray-200">
    <div class="text-sm opacity-50">Dario Amodei, CEO de Anthropic (creadores de Claude):</div>
    <blockquote class="mt-2 text-lg">
      "A IA eliminará o 50% dos postos de traballo junior de oficina en 1 a 5 anos."
    </blockquote>
  </div>

  <div v-click class="grid grid-cols-2 gap-4">
    <div class="p-3 bg-red-50 rounded-lg text-center">
      <div class="text-2xl font-bold text-red-600">92 millóns</div>
      <div class="text-xs opacity-70">empregos desprazados<br/>para 2030 (Foro Económico Mundial)</div>
    </div>
    <div class="p-3 bg-red-50 rounded-lg text-center">
      <div class="text-2xl font-bold text-red-600">-14%</div>
      <div class="text-xs opacity-70">contratación de mozos de 22-25<br/>en sectores expostos á IA (Anthropic)</div>
    </div>
  </div>

  <div v-click class="p-4 bg-green-50 rounded-lg border border-green-300 text-sm">

**Pero a farmacia ten unha vantaxe.** O trato humano, a presenza física, o xuízo clínico e a responsabilidade legal non se automatizan facilmente. **A vosa profesión é das máis resistentes, se vos formades ben.**

  </div>
</div>

<!--
- Amodei é o CEO da empresa que fai Claude. Non é un pesimista - é o que constrúe a IA.
- 92 millóns de empregos (WEF): unha cifra brutal
- -14% na contratación de mozos: o dato de Anthropic sobre "labor exposure" - afectalles directamente
- PERO: a farmacia é especial. Trato humano, presenza física, responsabilidade legal.
- "Unha IA pode suxerir unha dose. Non pode mirar o paciente aos ollos e decidir se está ben."
- Mensaxe: non é "non haberá traballo", é "o traballo será diferente"
-->

---
layout: center
---

# O último filtro es ti

<div class="mt-6 space-y-4 text-left max-w-2xl mx-auto">

- 🏥 Xa hai **dispensadores automáticos**, sistemas de verificación de interaccións por IA e chatbots de saúde nas farmacias.

- ⚠️ A IA non sabe que non sabe. **Non ten dúbidas. Non pide unha segunda opinión.** Non coñece o paciente que tedes diante.

- 🧑‍⚕️ **Vós si.** Un técnico de farmacia que sabe o que vistes hoxe é a diferenza entre un sistema que funciona e un que dana.

</div>


<!--
- "Ides ser técnicos de farmacia. Entre un algoritmo e un paciente, ides estar VÓS."
- A IA na farmacia xa existe: dispensadores automáticos, alertas de interaccións, chatbots
- Pero a IA non dubida, non pregunta, non coñece o paciente
- VÓS si podedes facer iso
- Mensaxe empoderadora: non vos están a substituír. Estades a ser MÁIS necesarios.
- "Non vos van substituír por unha IA. Pero si por alguén que saiba usala E cuestionala."
-->

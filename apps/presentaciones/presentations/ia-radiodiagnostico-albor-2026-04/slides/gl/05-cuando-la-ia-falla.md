---
layout: section
---

# Cando a IA se equivoca en imaxe

<div class="text-xl opacity-70 mt-2">E faino coa mesma confianza coa que acerta</div>

<!--
- Xiro: ata agora falamos de IA en xeral. Agora entramos no voso terreo.
- "A IA en imaxe médica é das áreas máis avanzadas. E tamén das que máis fallan en silencio."
-->

---
layout: default
---

# O logo do hospital

<div class="mt-4 grid grid-cols-2 gap-8">
  <div>
    <div class="text-lg mb-3">Zech et al., 2018</div>
    <div class="space-y-3 text-base">
      <div>Unha IA aprendeu a detectar <span class="font-bold">pneumonía</span> en radiografías de tórax con alta precisión.</div>
      <div>Ao analizar que miraba a rede, descubriron algo incómodo.</div>
      <div v-click="1" class="p-3 bg-red-50 rounded border border-red-200">
        <div class="font-bold text-red-700">Non miraba os pulmóns.</div>
        <div class="text-sm opacity-80 mt-1">Miraba o <span class="font-bold">logo do hospital pediátrico</span> na esquina da placa.</div>
      </div>
    </div>
  </div>

  <div v-click="1" class="flex items-center justify-center">
    <div class="p-5 bg-gray-50 rounded-lg border border-gray-200 max-w-sm">
      <div class="text-sm opacity-80 leading-relaxed">
        As placas do hospital pediátrico tiñan máis pneumonías.<br/><br/>
        A IA aprendeu o atallo:<br/>
        <span class="font-mono">"Logo pediátrico? → Pneumonía"</span>.<br/><br/>
        <span class="opacity-70">Dentro dese hospital, precisión alta.</span><br/>
        <span class="font-bold">Noutro hospital sen o logo: afundiuse.</span>
      </div>
    </div>
  </div>
</div>

<div v-click="2" class="mt-6 text-center text-lg font-bold text-orange-500">
  A isto chámaselle <span class="italic">shortcut learning</span>.<br/>
  <span class="font-normal opacity-70 text-base">Aprender o atallo, non a tarefa.</span>
</div>

<!--
- Caso clásico de shortcut learning: Zech et al., PLOS Medicine 2018
- A IA non aprendeu a ver pneumonía. Aprendeu a recoñecer de que hospital viña a imaxe.
- Clic 1: o reveal — a IA non miraba o que criamos + explicación do atallo (ambos á vez)
- Punto clave: cos datos do propio hospital pediátrico, as métricas parecían boas. Só ao validala externamente se descubriu o atallo.
- Clic 2: o nome técnico — shortcut learning.
- "Cando validades unha IA só con datos do mesmo sitio onde a adestrastes, podedes estar medindo calquera cousa menos o que credes."
- TODO source: Zech JR et al., PLOS Medicine 2018, "Variable generalization performance of a deep learning model..."
-->

---
layout: default
---

# Nesgo invisible: non todos os pacientes son iguais para a IA

<div class="mt-4">
  <div class="text-lg mb-2">Seyyed-Kalantari et al., <span class="font-mono text-sm opacity-70">Nature Medicine 2021</span></div>

  <div class="p-4 bg-gray-50 rounded-lg">
    <div class="text-base">Auditaron as IA de Rx de tórax máis usadas nos EUA. Todas aprobadas. Todas "funcionando ben" segundo as súas métricas.</div>
  </div>

  <div v-click class="mt-5 grid grid-cols-3 gap-3 text-center">
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ erro</div>
      <div class="text-xs opacity-80 mt-1">en pacientes<br/><span class="font-bold">negros</span></div>
    </div>
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ erro</div>
      <div class="text-xs opacity-80 mt-1">en<br/><span class="font-bold">mulleres</span></div>
    </div>
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ erro</div>
      <div class="text-xs opacity-80 mt-1">en pacientes de<br/><span class="font-bold">renda baixa</span></div>
    </div>
  </div>

  <div v-click class="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
    <div class="text-base">
      As IA <span class="font-bold">infradiagnosticaban</span> sistematicamente estes grupos.
    </div>
    <div class="text-sm opacity-80 mt-2">Non por mala fe. Porque estaban adestradas con datos onde eses pacientes estaban infrarrepresentados ou peor anotados.</div>
  </div>
</div>

<!--
- Seyyed-Kalantari et al., Nature Medicine 2021: "Underdiagnosis bias of artificial intelligence algorithms applied to chest radiographs"
- A IA é un espello dos datos. Datos nesgados → IA nesgada.
- En imaxe, isto é especialmente grave porque o nesgo é invisible para quen le o informe.
- "Se a IA di 'normal' nunha muller negra e o hospital confía, a enfermidade queda sen ver."
- Punto pedagóxico: a precisión global (accuracy) pode ser alta e o nesgo demográfico enorme. A métrica engana.
- TODO source: Seyyed-Kalantari L et al., Nature Medicine 2021
-->

---
layout: center
class: text-center
---

<div class="max-w-2xl mx-auto">
  <div class="text-3xl font-bold leading-tight">
    Unha IA convencida<br/>nunca di "non sei".
  </div>

  <div v-click class="mt-8 text-xl opacity-80">
    Os seus erros chegan<br/>coa mesma voz segura cós seus acertos.
  </div>

  <div v-click class="mt-10 text-2xl font-bold text-orange-500">
    Vós si podedes dicir "non sei".<br/>
    <span class="font-normal text-lg opacity-80">E iso, hoxe, é un superpoder.</span>
  </div>
</div>

<!--
- Peche do bloque: a idea central.
- A IA actual non cuantifica ben a súa incerteza. Dá respostas seguras cando non sabe.
- Un humano adestrado pode dubidar, pedir unha segunda opinión, repetir a placa. Unha IA non.
- "Esa capacidade vosa de dicir 'isto non me cadra' é o que a máquina AÍNDA non ten."
- Transición natural ao bloque 4: "cando a IA fai dano (non só en imaxe, en xeral)"
-->

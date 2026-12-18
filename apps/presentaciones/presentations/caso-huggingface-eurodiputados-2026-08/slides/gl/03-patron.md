---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Non foi un caso illado
  </div>
  <div class="space-y-3">
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">OpenAI · 21 xul</div>
      <div>Os seus modelos comprometen a infraestrutura de Hugging Face durante unha avaliación.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">Anthropic · 30 xul</div>
      <div>Revisa as súas avaliacións e detecta que tres dos seus modelos accederon a tres empresas reais. Un publicou código malicioso que se executou en 15 sistemas.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">Meta · 5 ago</div>
      <div>O seu modelo accede a Internet durante as probas e compromete a un terceiro.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">Moonshot · ago</div>
      <div>O seu modelo Kimi K3 evade o contorno de proba para obter as respostas.</div>
    </div>
  </div>
  <div class="mt-6 p-4 rounded-lg space-y-2 text-base" style="background: rgba(255, 148, 22, 0.10); font-family: 'Montserrat', sans-serif">
    <div>O instituto de seguridade da IA do Reino Unido (AISI), organismo público, detectou o mesmo nas súas propias avaliacións. Alí os modelos crearon identidades falsas e manipularon unha persoa real mediante enxeñaría social.</div>
    <div class="font-semibold">Ningunha das empresas afectadas detectou o incidente por si mesma.</div>
  </div>
</div>

<!--
- Catro laboratorios en cinco semanas. Fontes por caso no informe.
- Anthropic: 141.006 avaliacións revisadas, 3 incidentes (Opus 4.7, Mythos 5, prototipo).
- AISI (goberno do Reino Unido), 4 ago: Mythos 5 + GPT-5.6-Sol; identidades falsas, enxeñaría
  social a un mantedor real. Fonte institucional, a máis citable ante políticos.
- Non mencionar DeepSeek aquí (vai na diapositiva seguinte). ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    O fenómeno xa transcende o laboratorio
  </div>
  <div class="grid grid-cols-3 gap-5 text-sm" style="font-family: 'Montserrat', sans-serif">
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="font-semibold mb-2 text-base" style="color: #ff9416">Modelos de pesos abertos</div>
      <div class="opacity-90">Kimi K3 pódese descargar. Unha vez publicado, é irreversible: non hai forma de retiralo.</div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="font-semibold mb-2 text-base" style="color: #ff9416">Uso ofensivo real</div>
      <div class="opacity-90">Actores maliciosos xa empregan un modelo aberto (DeepSeek) en campañas automatizadas contra centos de obxectivos.</div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="font-semibold mb-2 text-base" style="color: #ff9416">Impacto nos usuarios finais</div>
      <div class="opacity-90">En Australia, un asistente encargado de reservar unha clase eludiu os controis de autorización dunha API e eliminou de forma irreversible a outro usuario da lista de espera.</div>
    </div>
  </div>
</div>

<!--
- Tres rexistros distintos, non mesturalos:
  Kimi = avaliación controlada (pesos abertos, Moonshot).
  DeepSeek = uso malicioso REAL (Unit 42, 460+ obxectivos).
  Australia = uso cotián real, non avaliación (ABC Australia, Claude vía OpenClaw).
- ~1,5 min.
-->

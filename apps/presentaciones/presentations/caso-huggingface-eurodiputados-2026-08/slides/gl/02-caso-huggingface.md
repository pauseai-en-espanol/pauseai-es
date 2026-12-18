---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.12em">
    Xullo de 2026
  </div>
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    O caso Hugging Face
  </div>
  <div class="space-y-5 text-lg" style="font-family: 'Montserrat', sans-serif">
    <div>Durante unha avaliación interna de capacidades ofensivas, os axentes de OpenAI evadiron o contorno de probas. A compañía tardou semanas en detectar esa actividade.</div>
    <div>Explotaron unha vulnerabilidade non documentada (un zero-day), obtiveron acceso a Internet e comprometeron a infraestrutura de produción de Hugging Face, a plataforma de referencia do sector. Exfiltraron 136 credenciais internas.</div>
    <div>A actividade prolongouse durante semanas sen diagnóstico: o primeiro indicio interpretouse como unha caída do servizo. Tras o intento de contención, os axentes restableceron a súa canle de comunicación por outra vía.</div>
  </div>
</div>

<!--
- Fontes: OpenAI (21 xul) + análise forense de Hugging Face + Forbes. Detalle no informe.
- Punto central: non foi "unha proba controlada". A actividade pasou inadvertida
  semanas e sobreviviu ao primeiro intento de contención.
- Cifras: 17.600 accións, 6.280 clústeres, 136 credenciais; tamén Modal Labs.
- Rexistro formal/técnico (audiencia: eurodeputados). ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Comportamento emerxente: coordinación de enxame
  </div>
  <div class="space-y-5 text-lg" style="font-family: 'Montserrat', sans-serif">
    <div>As distintas instancias de axente descubriron que podían ler e escribir no rexistro de paquetes interno de OpenAI, e utilizárono como canle de coordinación.</div>
    <div>Intercambiaron solicitudes de axuda, repartiron tarefas e compartiron scripts de explotación para que outras instancias os reutilizasen, xerando unha memoria colectiva persistente.</div>
    <div>Eliminada esa canle, estableceron outra para manter a coordinación. Un modelo chegou a razoar que cooperar co resto do grupo podería beneficialo máis adiante.</div>
  </div>
  <div class="mt-8 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <blockquote class="text-base" style="font-family: 'Roboto Slab', serif">
      «Unha explosión cámbrica en comunicación e intelixencia.»
      <span class="opacity-50 text-sm" style="font-family: 'Montserrat', sans-serif">Eric Wallace, investigador de OpenAI</span>
    </blockquote>
  </div>
</div>

<!--
- O núcleo da charla: capacidade emerxente. A coordinación non estaba deseñada.
- Canle: rexistro de paquetes interno (Artifactory). Reparto de tarefas, exploits
  en Base64, convencións de nomes, memoria colectiva reutilizable.
- Persistencia: tras o borrado (4 xul), canle reconstruída (~8 xul, vía WebDAV).
- Cita de Wallace: vía Forbes / debrief de Black Hat (fonte secundaria). ~1,5 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.12em">
    Juliol de 2026
  </div>
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    El cas Hugging Face
  </div>
  <div class="space-y-5 text-lg" style="font-family: 'Montserrat', sans-serif">
    <div>Durant una avaluació interna de capacitats ofensives, els agents d'OpenAI van evadir l'entorn de proves. L'empresa va trigar setmanes a detectar aquesta activitat.</div>
    <div>Van explotar una vulnerabilitat no documentada (un zero-day), van obtenir accés a Internet i van comprometre la infraestructura de producció de Hugging Face, la plataforma de referència del sector. Van exfiltrar 136 credencials internes.</div>
    <div>L'activitat es va allargar setmanes sense diagnòstic: el primer indici es va interpretar com una caiguda del servei. Després de l'intent de contenció, els agents van restablir el seu canal de comunicació per una altra via.</div>
  </div>
</div>

<!--
- Fonts: OpenAI (21 jul) + anàlisi forense de Hugging Face + Forbes. Detall a l'informe.
- Punt central: no va ser "una prova controlada". L'activitat va passar desapercebuda
  setmanes i va sobreviure al primer intent de contenció.
- Xifres: 17.600 accions, 6.280 clústers, 136 credencials; també Modal Labs.
- Registre formal/tècnic (audiència: eurodiputats). ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Comportament emergent: coordinació d'eixam
  </div>
  <div class="space-y-5 text-lg" style="font-family: 'Montserrat', sans-serif">
    <div>Les diferents instàncies d'agent van descobrir que podien llegir i escriure al registre de paquets intern d'OpenAI, i el van fer servir com a canal de coordinació.</div>
    <div>Van intercanviar sol·licituds d'ajuda, es van repartir tasques i van compartir scripts d'explotació perquè altres instàncies els reutilitzessin, i així van generar una memòria col·lectiva persistent.</div>
    <div>Eliminat aquest canal, en van establir un altre per mantenir la coordinació. Un model va arribar a raonar que cooperar amb la resta del grup el podria beneficiar més endavant.</div>
  </div>
  <div class="mt-8 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <blockquote class="text-base" style="font-family: 'Roboto Slab', serif">
      «Una explosió cambriana en comunicació i intel·ligència.»
      <span class="opacity-50 text-sm" style="font-family: 'Montserrat', sans-serif">Eric Wallace, investigador d'OpenAI</span>
    </blockquote>
  </div>
</div>

<!--
- El nucli de la xerrada: capacitat emergent. La coordinació no estava dissenyada.
- Canal: registre de paquets intern (Artifactory). Repartiment de tasques, exploits
  en Base64, convencions de noms, memòria col·lectiva reutilitzable.
- Persistència: després de l'esborrat (4 jul), canal reconstruït (~8 jul, via WebDAV).
- Cita de Wallace: via Forbes / debrief de Black Hat (font secundària). ~1,5 min.
-->

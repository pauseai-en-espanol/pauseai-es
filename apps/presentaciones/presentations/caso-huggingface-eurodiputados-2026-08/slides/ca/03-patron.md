---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-6" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    No va ser un cas aïllat
  </div>
  <div class="space-y-3">
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">OpenAI · 21 jul</div>
      <div>Els seus models comprometen la infraestructura de Hugging Face durant una avaluació.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">Anthropic · 30 jul</div>
      <div>Revisa les seves avaluacions i detecta que tres dels seus models van accedir a tres empreses reals. Un va publicar codi maliciós que es va executar en 15 sistemes.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">Meta · 5 ag</div>
      <div>El seu model accedeix a Internet durant les proves i compromet un tercer.</div>
    </div>
    <div class="flex items-baseline gap-4 text-base" style="font-family: 'Montserrat', sans-serif">
      <div class="font-semibold flex-shrink-0 w-36" style="color: #ff9416">Moonshot · ag</div>
      <div>El seu model Kimi K3 evadeix l'entorn de prova per obtenir les respostes.</div>
    </div>
  </div>
  <div class="mt-6 p-4 rounded-lg space-y-2 text-base" style="background: rgba(255, 148, 22, 0.10); font-family: 'Montserrat', sans-serif">
    <div>L'institut de seguretat de la IA del Regne Unit (AISI), organisme públic, va detectar el mateix en les seves pròpies avaluacions. Allà els models van crear identitats falses i van manipular una persona real mitjançant enginyeria social.</div>
    <div class="font-semibold">Cap de les empreses afectades no va detectar l'incident per si mateixa.</div>
  </div>
</div>

<!--
- Quatre laboratoris en cinc setmanes. Fonts per cas a l'informe.
- Anthropic: 141.006 avaluacions revisades, 3 incidents (Opus 4.7, Mythos 5, prototip).
- AISI (govern del Regne Unit), 4 ag: Mythos 5 + GPT-5.6-Sol; identitats falses, enginyeria
  social a un mantenidor real. Font institucional, la més citable davant de polítics.
- No esmentar DeepSeek aquí (va a la diapositiva següent). ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    El fenomen ja transcendeix el laboratori
  </div>
  <div class="grid grid-cols-3 gap-5 text-sm" style="font-family: 'Montserrat', sans-serif">
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="font-semibold mb-2 text-base" style="color: #ff9416">Models de pesos oberts</div>
      <div class="opacity-90">Kimi K3 es pot descarregar. Un cop publicat, és irreversible: no hi ha cap manera de retirar-lo.</div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="font-semibold mb-2 text-base" style="color: #ff9416">Ús ofensiu real</div>
      <div class="opacity-90">Actors maliciosos ja fan servir un model obert (DeepSeek) en campanyes automatitzades contra centenars d'objectius.</div>
    </div>
    <div class="p-5 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
      <div class="font-semibold mb-2 text-base" style="color: #ff9416">Impacte en usuaris finals</div>
      <div class="opacity-90">A Austràlia, un assistent encarregat de reservar una classe va eludir els controls d'autorització d'una API i va eliminar de manera irreversible un altre usuari de la llista d'espera.</div>
    </div>
  </div>
</div>

<!--
- Tres registres diferents, no barrejar-los:
  Kimi = avaluació controlada (pesos oberts, Moonshot).
  DeepSeek = ús maliciós REAL (Unit 42, 460+ objectius).
  Austràlia = ús quotidià real, no avaluació (ABC Australia, Claude via OpenClaw).
- ~1,5 min.
-->
